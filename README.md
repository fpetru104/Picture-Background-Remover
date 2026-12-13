# Picture Background Remover

A serverless web application for removing or replacing image backgrounds directly in your browser—with an **EN / CZ** language switcher, interactive **Before / After** slider, and **Smart Snap** mask brush editor.

🌐 **Live Web App (GitHub Pages):** https://fpetru104.github.io/Picture-Background-Remover/

You can use it directly in your browser without installing anything.

## Features

- **100% Client-Side & Private (Mode A – Local / Free):** Runs [`@imgly/background-removal`](https://www.npmjs.com/package/@imgly/background-removal) (`isnet_quint8`, `isnet_fp16`, `isnet`) via WebAssembly / WebGPU directly in your browser. Your images never leave your device.
- **OpenRouter AI Mode (Mode B):** Call image-editing models on [OpenRouter](https://openrouter.ai/) (e.g. `google/gemini-nano-banana-3`, `bytedance-seed/seedream-5.5`, `google/gemini-3.1-flash-image`, or any custom model) with an optional text prompt and automatic alpha-channel background removal. Your API key is stored only in your browser's `localStorage`.
- **Batch Processing & Export:** Drag & drop one or multiple images, inspect each item in the queue, and download full-resolution PNGs individually or bundled in a `.zip` archive via `JSZip`.
- **Interactive Before / After Slider:** Compare original vs. cutout on a checkerboard background and fill transparent areas with white, black, or any custom color in one click.
- **Bilingual UI (EN / CZ):** Built-in language switcher in the top bar (defaults to English).

## GitHub Pages Deployment

The root files (`index.html`, `styles.css`, `app.js`) are completely static and require no backend:

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.

## Optional Local Python Backend

The `app/` directory also contains an optional Python + FastAPI + `rembg` backend for local desktop execution (`uvicorn app.main:app --host 127.0.0.1 --port 8000`).

---

## Česky (Czech)

Statická webová aplikace pro odstranění pozadí z obrázků přímo v prohlížeči s přepínačem jazyka **EN / CZ** v horní liště.

🌐 **Spustit online (GitHub Pages):** https://fpetru104.github.io/Picture-Background-Remover/

- **Režim A (Lokální / Zdarma):** Běží čistě v prohlížeči přes `@imgly/background-removal` (WASM/WebGPU), obrázky se nikam neodesílají.
- **Režim B (OpenRouter API):** Zadání vlastního API klíče přímo na stránce (ukládá se pouze do `localStorage`), volitelný prompt a automatické zprůhlednění pozadí.
- **Export:** Plné rozlišení PNG nebo hromadný ZIP archiv.
