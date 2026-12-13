"""API tests for Picture Background Remover."""

from __future__ import annotations

import io
import zipfile

from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.main import app

client = TestClient(app)


def _make_test_image() -> bytes:
    """Create a simple synthetic RGB PNG with a bright red square on a blue background."""
    img = Image.new("RGB", (160, 120), (30, 120, 220))
    draw = ImageDraw.Draw(img)
    draw.rectangle([45, 25, 115, 95], fill=(220, 40, 40))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_and_config() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

    cfg = client.get("/api/config")
    assert cfg.status_code == 200
    data = cfg.json()
    local_ids = [m["id"] for m in data["local_models"]]
    assert "birefnet-general" in local_ids
    assert "isnet-general-use" in local_ids


def test_local_remove_bg_and_zip() -> None:
    raw = _make_test_image()
    res = client.post(
        "/api/remove-bg",
        files={"file": ("sample.png", raw, "image/png")},
        data={"mode": "local", "model": "isnet-general-use"},
    )
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert res.headers["X-Width"] == "160"
    assert res.headers["X-Height"] == "120"
    result_id = res.headers["X-Result-Id"]
    assert result_id

    out_img = Image.open(io.BytesIO(res.content))
    assert out_img.mode == "RGBA"
    assert out_img.size == (160, 120)
    assert out_img.getpixel((0, 0))[3] < 20  # Roh pozadí musí být průhledný

    # Test ZIP export with white background
    zip_res = client.post(
        "/api/zip",
        json={"items": [{"id": result_id, "filename": "sample-bez-pozadi.png"}], "bg_color": "#ffffff"},
    )
    assert zip_res.status_code == 200
    assert zip_res.headers["content-type"] == "application/zip"
    with zipfile.ZipFile(io.BytesIO(zip_res.content), "r") as zf:
        assert "sample-bez-pozadi.png" in zf.namelist()
        composited = Image.open(io.BytesIO(zf.read("sample-bez-pozadi.png")))
        assert composited.size == (160, 120)


def test_openrouter_missing_key_returns_400(monkeypatch) -> None:
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    raw = _make_test_image()
    res = client.post(
        "/api/remove-bg",
        files={"file": ("sample.png", raw, "image/png")},
        data={"mode": "openrouter", "model": "google/gemini-nano-banana-3"},
    )
    assert res.status_code == 400
    assert "OPENROUTER_API_KEY" in res.json()["detail"]
