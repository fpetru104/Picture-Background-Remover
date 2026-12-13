"""FastAPI backend for Picture Background Remover."""

from __future__ import annotations

import io
import time
import uuid
import zipfile
from collections import OrderedDict
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.processors import (
    LOCAL_MODELS,
    OPENROUTER_MODELS,
    composite_background,
    has_openrouter_api_key,
    remove_background_local,
    remove_background_openrouter,
)

STATIC_DIR = Path(__file__).resolve().parent / "static"
MAX_CACHE_ITEMS = 100

app = FastAPI(title="Picture Background Remover", version="0.1.0")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

_RESULT_CACHE: OrderedDict[str, dict[str, object]] = OrderedDict()


def _cache_result(result_id: str, filename: str, png_bytes: bytes) -> None:
    """Store processed transparent PNG in a bounded in-memory LRU cache."""
    _RESULT_CACHE[result_id] = {"filename": filename, "png_bytes": png_bytes}
    _RESULT_CACHE.move_to_end(result_id)
    while len(_RESULT_CACHE) > MAX_CACHE_ITEMS:
        _RESULT_CACHE.popitem(last=False)


class ZipItem(BaseModel):
    id: str
    filename: str | None = None


class ZipRequest(BaseModel):
    items: list[ZipItem]
    bg_color: str | None = None


@app.get("/")
async def index() -> FileResponse:
    """Serve the main single-page frontend."""
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/health")
async def health() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "ok"}


@app.get("/api/config")
async def config() -> dict[str, object]:
    """Return available models and OpenRouter key status."""
    return {
        "local_models": LOCAL_MODELS,
        "openrouter_models": OPENROUTER_MODELS,
        "has_openrouter_key": has_openrouter_api_key(),
    }


@app.post("/api/remove-bg")
async def api_remove_bg(
    file: UploadFile = File(...),
    mode: str = Form("local"),
    model: str = Form("birefnet-general"),
    prompt: str | None = Form(None),
    bg_color: str | None = Form(None),
    api_key: str | None = Form(None),
    auto_transparent: bool = Form(True),
) -> Response:
    """Remove or edit image background using local rembg (Mode A) or OpenRouter (Mode B)."""
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Nahraný soubor je prázdný.")

    start = time.perf_counter()
    try:
        if mode == "local":
            png_bytes, width, height = await run_in_threadpool(
                remove_background_local, raw_bytes, model
            )
        elif mode == "openrouter":
            png_bytes, width, height = await remove_background_openrouter(
                raw_bytes,
                model_name=model,
                prompt=prompt,
                api_key_override=api_key,
                auto_transparent=auto_transparent,
            )
        else:
            raise HTTPException(status_code=400, detail=f"Neznámý režim: {mode}")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    duration_ms = int((time.perf_counter() - start) * 1000)
    stem = Path(file.filename or "obrazek").stem
    out_filename = f"{stem}-bez-pozadi.png"

    result_id = str(uuid.uuid4())
    _cache_result(result_id, out_filename, png_bytes)

    final_bytes = (
        await run_in_threadpool(composite_background, png_bytes, bg_color)
        if bg_color
        else png_bytes
    )

    return Response(
        content=final_bytes,
        media_type="image/png",
        headers={
            "X-Result-Id": result_id,
            "X-Width": str(width),
            "X-Height": str(height),
            "X-Duration-Ms": str(duration_ms),
            "X-Output-Filename": out_filename,
        },
    )


@app.post("/api/zip")
async def api_zip(payload: ZipRequest) -> Response:
    """Bundle cached processed PNGs into a single ZIP archive (with optional background fill)."""
    if not payload.items:
        raise HTTPException(status_code=400, detail="Nejsou vybrány žádné výsledky.")

    buf = io.BytesIO()
    used_names: set[str] = set()
    added = 0

    with zipfile.ZipFile(buf, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
        for item in payload.items:
            cached = _RESULT_CACHE.get(item.id)
            if not cached:
                continue
            raw_png = cached["png_bytes"]
            assert isinstance(raw_png, bytes)
            out_png = (
                await run_in_threadpool(composite_background, raw_png, payload.bg_color)
                if payload.bg_color
                else raw_png
            )
            base_name = item.filename or str(cached["filename"])
            name = base_name
            counter = 1
            while name in used_names:
                stem = Path(base_name).stem
                name = f"{stem}_{counter}.png"
                counter += 1
            used_names.add(name)
            zf.writestr(name, out_png)
            added += 1

    if added == 0:
        raise HTTPException(
            status_code=404,
            detail="Výsledky už nejsou v mezipaměti. Zpracujte prosím obrázky znovu.",
        )

    return Response(
        content=buf.getvalue(),
        media_type="application/zip",
        headers={
            "Content-Disposition": 'attachment; filename="vysledky-bez-pozadi.zip"'
        },
    )
