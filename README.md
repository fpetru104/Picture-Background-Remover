# Picture Background Remover

Webová aplikace pro odstranění pozadí z obrázků (batch zpracování, porovnávací posuvník Před/Po na šachovnici, podložení bílou nebo vlastní barvou, export do PNG nebo ZIP).

## GitHub Pages (čistě prohlížečová verze)
Kořenové soubory (`index.html`, `styles.css`, `app.js`) běží **100% v prohlížeči bez backendu**:
- **Režim A (Lokální / Zdarma):** `@imgly/background-removal` (ISNet přes WebAssembly/WebGPU přímo v prohlížeči).
- **Režim B (OpenRouter API):** Přímé volání OpenRouter API z prohlížeče s vaším API klíčem (uloženým jen v `localStorage`) a volitelným automatickým zprůhledněním pozadí.
- **Export:** Plné rozlišení PNG a dávkový ZIP přes `JSZip`.

## Volitelný lokální Python backend
Ve složce `app/` je i původní FastAPI + `rembg` verze pro lokální spuštění (`uvicorn app.main:app`).
