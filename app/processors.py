"""Image background removal processors for Mode A (local rembg) and Mode B (OpenRouter API)."""

from __future__ import annotations

import base64
import io
import os
import re
import threading
from typing import Any

import httpx
from dotenv import load_dotenv
from PIL import Image, ImageColor, ImageOps
from rembg import new_session, remove

LOCAL_MODELS = [
    {
        "id": "birefnet-general",
        "label": "birefnet-general (Nejvyšší přesnost)",
    },
    {
        "id": "isnet-general-use",
        "label": "isnet-general-use (Rychlý univerzální)",
    },
    {
        "id": "u2net",
        "label": "u2net (Klasický lehký)",
    },
]

OPENROUTER_MODELS = [
    {
        "id": "google/gemini-nano-banana-3",
        "label": "google/gemini-nano-banana-3",
    },
    {
        "id": "bytedance-seed/seedream-5.5",
        "label": "bytedance-seed/seedream-5.5",
    },
    {
        "id": "google/gemini-3.1-flash-image",
        "label": "google/gemini-3.1-flash-image",
    },
    {
        "id": "bytedance-seed/seedream-4.5",
        "label": "bytedance-seed/seedream-4.5",
    },
]

DEFAULT_OPENROUTER_PROMPT = (
    "Remove the background completely from this image, keeping the main subject "
    "intact with crisp edges on a clean pure solid white background, preserving "
    "the exact framing, proportions, and position of the subject."
)

_SESSION_LOCK = threading.Lock()
_SESSIONS: dict[str, Any] = {}


def get_rembg_session(model_name: str) -> Any:
    """Return a cached rembg ONNX session for the given model name."""
    allowed = {m["id"] for m in LOCAL_MODELS}
    if model_name not in allowed:
        raise ValueError(f"Nepodporovaný lokální model: {model_name}")

    with _SESSION_LOCK:
        if model_name not in _SESSIONS:
            _SESSIONS[model_name] = new_session(model_name)
        return _SESSIONS[model_name]


def has_openrouter_api_key() -> bool:
    """Check whether OPENROUTER_API_KEY is configured in .env or environment."""
    load_dotenv(override=True)
    return bool(os.getenv("OPENROUTER_API_KEY", "").strip())


def _open_oriented_image(image_bytes: bytes) -> Image.Image:
    """Open image bytes and apply EXIF orientation."""
    img = Image.open(io.BytesIO(image_bytes))
    return ImageOps.exif_transpose(img)


def _encode_png(img: Image.Image) -> bytes:
    """Encode a PIL image as lossless PNG bytes."""
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def remove_background_local(
    image_bytes: bytes,
    model_name: str = "birefnet-general",
) -> tuple[bytes, int, int]:
    """Remove background locally using rembg while preserving 100% of original object pixels.

    Uses ``only_mask=True`` and attaches the resulting alpha mask directly to
    the original RGBA image so foreground RGB values are never altered.
    """
    original = _open_oriented_image(image_bytes)
    width, height = original.size

    rgb_for_inference = original.convert("RGB")
    session = get_rembg_session(model_name)

    mask = remove(rgb_for_inference, session=session, only_mask=True)
    if mask.size != (width, height):
        mask = mask.resize((width, height), Image.Resampling.LANCZOS)
    mask_l = mask.convert("L")

    result_rgba = original.convert("RGBA")
    result_rgba.putalpha(mask_l)
    return _encode_png(result_rgba), width, height


def composite_background(png_bytes: bytes, bg_color: str | None) -> bytes:
    """Composite a transparent RGBA PNG over a solid background color if requested."""
    if not bg_color or bg_color.strip().lower() in ("transparent", "none", ""):
        return png_bytes

    rgb = ImageColor.getrgb(bg_color.strip())
    fg = Image.open(io.BytesIO(png_bytes)).convert("RGBA")
    bg = Image.new("RGBA", fg.size, (*rgb[:3], 255))
    composited = Image.alpha_composite(bg, fg).convert("RGB")
    return _encode_png(composited)


def _extract_image_from_chat_response(data: dict[str, Any]) -> bytes | None:
    """Extract base64 image bytes from an OpenRouter chat/completions response."""
    choices = data.get("choices") or []
    if not choices:
        return None
    message = choices[0].get("message") or {}

    # OpenRouter multimodal image response format
    images = message.get("images") or []
    for item in images:
        url = ""
        if isinstance(item, dict):
            url = (item.get("image_url") or {}).get("url", "") or item.get("url", "")
        if url.startswith("data:image/"):
            _, b64 = url.split(",", 1)
            return base64.b64decode(b64)

    content = message.get("content")
    if isinstance(content, str):
        match = re.search(r"data:image/[^;]+;base64,([A-Za-z0-9+/=]+)", content)
        if match:
            return base64.b64decode(match.group(1))
    elif isinstance(content, list):
        for part in content:
            if isinstance(part, dict) and part.get("type") == "image_url":
                url = (part.get("image_url") or {}).get("url", "")
                if url.startswith("data:image/"):
                    _, b64 = url.split(",", 1)
                    return base64.b64decode(b64)
    return None


async def remove_background_openrouter(
    image_bytes: bytes,
    model_name: str = "google/gemini-nano-banana-3",
    prompt: str | None = None,
    api_key_override: str | None = None,
    auto_transparent: bool = True,
) -> tuple[bytes, int, int]:
    """Process an image via OpenRouter API using key from UI or OPENROUTER_API_KEY from .env."""
    load_dotenv(override=True)
    api_key = (api_key_override or "").strip() or os.getenv("OPENROUTER_API_KEY", "").strip()
    if not api_key:
        raise ValueError(
            "Chybí OPENROUTER_API_KEY. Zadejte jej přímo na stránce v Režimu B, "
            "nebo jej uložte do souboru .env."
        )

    img = _open_oriented_image(image_bytes)
    png_input = _encode_png(img.convert("RGBA"))
    b64_input = base64.b64encode(png_input).decode("ascii")
    data_uri = f"data:image/png;base64,{b64_input}"
    effective_prompt = (prompt or "").strip() or DEFAULT_OPENROUTER_PROMPT

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:8000",
        "X-Title": "Picture Background Remover",
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        # 1. Try OpenRouter dedicated Images API (/api/v1/images)
        images_payload = {
            "model": model_name,
            "prompt": effective_prompt,
            "input_references": [
                {
                    "type": "image_url",
                    "image_url": {"url": data_uri},
                }
            ],
            "response_format": "b64_json",
        }
        resp = await client.post(
            "https://openrouter.ai/api/v1/images",
            headers=headers,
            json=images_payload,
        )

        out_bytes: bytes | None = None
        if resp.status_code == 200:
            body = resp.json()
            data_list = body.get("data") or []
            if data_list:
                first = data_list[0]
                if first.get("b64_json"):
                    out_bytes = base64.b64decode(first["b64_json"])
                elif first.get("url"):
                    dl = await client.get(first["url"])
                    dl.raise_for_status()
                    out_bytes = dl.content

        # 2. Fallback to Chat Completions with image modality if /images failed or returned no image
        if out_bytes is None:
            chat_payload = {
                "model": model_name,
                "modalities": ["image", "text"],
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": effective_prompt},
                            {"type": "image_url", "image_url": {"url": data_uri}},
                        ],
                    }
                ],
            }
            chat_resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers=headers,
                json=chat_payload,
            )
            if chat_resp.status_code != 200:
                detail = chat_resp.text[:500]
                raise RuntimeError(
                    f"OpenRouter API chyba ({chat_resp.status_code}): {detail}"
                )
            out_bytes = _extract_image_from_chat_response(chat_resp.json())

        if not out_bytes:
            raise RuntimeError(
                "OpenRouter API nevrátilo žádný obrázek. Zkontrolujte vybraný model a prompt."
            )

    out_img = Image.open(io.BytesIO(out_bytes)).convert("RGBA")
    w, h = out_img.size
    png_out = _encode_png(out_img)
    if auto_transparent:
        masked_bytes, _, _ = remove_background_local(png_out, model_name="isnet-general-use")
        # Transfer alpha mask back onto the original full-resolution image
        orig_rgba = img.convert("RGBA")
        orig_w, orig_h = orig_rgba.size
        mask_img = Image.open(io.BytesIO(masked_bytes)).convert("RGBA").getchannel("A")
        if mask_img.size != (orig_w, orig_h):
            mask_img = mask_img.resize((orig_w, orig_h), Image.Resampling.LANCZOS)
        orig_rgba.putalpha(mask_img)
        return _encode_png(orig_rgba), orig_w, orig_h
    return png_out, w, h
