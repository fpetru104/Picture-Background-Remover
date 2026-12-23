let _removeBackgroundFn = null;
let _JSZipClass = null;

function importWithTimeout(url, ms = 15000) {
  return Promise.race([
    import(url),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout loading ${url}`)), ms)
    ),
  ]);
}

async function getRemoveBackgroundFn() {
  if (_removeBackgroundFn) return _removeBackgroundFn;
  const urls = [
    "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm",
    "https://esm.sh/@imgly/background-removal@1.7.0",
  ];
  let lastErr = null;
  for (const url of urls) {
    try {
      const mod = await importWithTimeout(url, 15000);
      if (mod && typeof mod.removeBackground === "function") {
        _removeBackgroundFn = mod.removeBackground;
        return _removeBackgroundFn;
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(
    `Failed to load local AI library from CDN (${lastErr?.message || "network error"}).`
  );
}

async function getJSZip() {
  if (_JSZipClass) return _JSZipClass;
  const urls = [
    "https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm",
    "https://esm.sh/jszip@3.10.1",
  ];
  for (const url of urls) {
    try {
      const mod = await importWithTimeout(url, 15000);
      _JSZipClass = mod.default || mod;
      if (_JSZipClass) return _JSZipClass;
    } catch {}
  }
  throw new Error("Failed to load JSZip from CDN.");
}

const DEFAULT_OPENROUTER_PROMPT =
  "Remove the background completely from this image, keeping the main subject intact with crisp edges on a clean pure solid white background, preserving the exact framing, proportions, and position of the subject.";

const I18N = {
  en: {
    pageTitle: "Background Remover | Browser App + OpenRouter",
    appTitle: "Background Remover",
    appSubtitle: "100% in browser (serverless) • Batch processing • Full resolution",
    statusReady: "Ready (runs in browser)",
    statusReadyOpenRouter: "Browser + OpenRouter API ready",
    step1Title: "1. Processing Mode",
    modeLocalTitle: "Mode A: Local / Free",
    modeLocalDesc: "ISNet WASM/WebGPU in browser",
    modeOpenRouterTitle: "Mode B: OpenRouter API",
    modeOpenRouterDesc: "AI edit & custom prompt",
    modeColorKeyTitle: "Mode C: Color Key",
    modeColorKeyDesc: "Eyedropper & smooth edges",
    colorKeyPickLabel: "Target background color",
    eyedropperBtn: "🧪 Pick from image",
    eyedropperPicking: "Click on image...",
    colorToleranceLabel: "Tolerance:",
    colorFeatherLabel: "Edge smoothing:",
    colorKeyHint:
      'Upload an image, click "Pick from image", click on the background color in the preview, and run Remove Background.',
    localModelLabel: "Model (runs locally in your browser)",
    modelQuint8: "isnet_quint8 (Fastest • ~40 MB)",
    modelFp16: "isnet_fp16 (Balanced • half precision)",
    modelFull: "isnet (Full precision • largest)",
    localHint:
      "Your images never leave your device – the AI model runs directly in your browser (cached after first download).",
    sharpOnlyLabel: "🎯 Keep only sharp (in-focus) subjects",
    sharpThresholdLabel: "Sharpness threshold:",
    filteringSharp: "Filtering sharp subjects...",
    keyBannerOk: "✓ OpenRouter API key is ready (stored locally in your browser)",
    keyBannerMissing:
      "⚠ Enter your OpenRouter API key below (stored only locally in your browser).",
    apiKeyLabel: "OpenRouter API Key",
    toggleKeyTitle: "Show / hide key",
    openrouterModelLabel: "OpenRouter Model",
    customModelOption: "Custom model name...",
    customModelPlaceholder: "e.g. google/gemini-nano-banana-3",
    promptLabel: "Optional text prompt",
    promptPlaceholder:
      "e.g. Remove the background and keep only the main subject on a clean white studio background.",
    chipRemoveOnly: "Remove background only",
    chipStudio: "Studio interior",
    chipNature: "Nature bokeh",
    autoTransparentLabel: "Make output background transparent (alpha channel)",
    step2Title: "2. Upload Images (Batch)",
    dropTitle: "Drag & drop images here",
    dropSub: "or click to browse (PNG, JPG, WebP • multiple files)",
    processBtn: "Remove Background",
    clearBtn: "Clear",
    queueTitle: "Queue",
    downloadZipBtn: "Download All (ZIP)",
    queueEmpty: "No images uploaded yet.",
    bgFillLabel: "Background fill:",
    bgTransparent: "Transparent",
    bgTransparentTitle: "Transparent (checkerboard)",
    bgWhite: "White",
    bgWhiteTitle: "Fill with white",
    bgBlack: "Black",
    bgBlackTitle: "Fill with black",
    bgCustom: "Custom",
    bgCustomTitle: "Pick custom color",
    downloadPngBtn: "Download PNG",
    emptyTitle: "Before / After Preview",
    emptyDesc: "Upload one or more images and click Remove Background.",
    tagBefore: "Before",
    tagAfter: "After",
    statusPending: "Waiting",
    statusProcessing: "Processing...",
    statusDone: "Done • {w}×{h} ({s} s)",
    statusError: "Error: {err}",
    metaOriginal: "Original preview",
    processingItem: "Processing ({idx}/{total}): {name}",
    loadingModel: "Loading model ({pct}%)",
    makingTransparent: "Making background transparent...",
    errMissingKey: "Please enter your OpenRouter API key in Mode B settings.",
    errNoImageReturned: "OpenRouter API did not return an image.",
    errOpenRouter: "OpenRouter API error ({status}): {detail}",
    outSuffix: "-no-bg.png",
    zipFilename: "results-no-bg.zip",
    preSelectBtn: "🎯 Pre-select Area",
    preSelectTitle: "Circle objects before running AI to isolate only what you want",
    clearPreSelectBtn: "✕ Clear Area",
    brushToggleBtn: "🖌️ Edit Mask",
    brushKeepBtn: "+ Keep (Restore)",
    brushEraseBtn: "− Erase (Remove)",
    brushLassoBtn: "⭕+ Lasso (AI Add)",
    brushLassoTitle: "Circle a missing object and let AI detect its edges",
    brushLassoRemoveBtn: "⭕− Lasso (AI Remove)",
    brushLassoRemoveTitle: "Circle an unwanted object and let AI remove it cleanly",
    applyLassoBtn: "✓ Apply Lasso",
    clearLassoBtn: "✕ Clear Lasso",
    lassoProcessing: "AI is detecting edges of circled object...",
    brushSizeLabel: "Size:",
    brushSizeTitle: "Brush size (shortcuts: [ and ])",
    smartBrushLabel: "✨ Smart Snap",
    smartBrushTitle: "Automatically snaps to similar colors/edges so imprecise strokes stay clean",
    smartToleranceLabel: "Sensitivity:",
    smartToleranceTitle: "Smart Snap color tolerance (higher = covers more shades)",
    zoomOutTitle: "Zoom out",
    zoomResetTitle: "Reset zoom (100%)",
    zoomInTitle: "Zoom in",
    panModeTitle: "Pan image (or right-click drag / Space+drag)",
    brushUndoBtn: "↶ Undo",
    brushUndoTitle: "Undo last stroke (Ctrl+Z)",
    brushDoneBtn: "✓ Done",
    invertBtn: "🌓 Invert",
    invertTitle: "Invert colors (negative, e.g. white logo to black)",
    noGhostLabel: "🧱 Solid Mask",
    noGhostTitle: "Eliminates semi-transparent ghosting on solid objects across all models",
    grayscaleBtn: "⚫ Grayscale",
    grayscaleTitle: "Convert to grayscale",
    flipHBtn: "↔️ Flip",
    flipHTitle: "Flip horizontally",
    rotate90Btn: "↻ 90°",
    rotate90Title: "Rotate 90° clockwise",
  },
  cs: {
    pageTitle: "Odstraňovač pozadí | Prohlížečová verze + OpenRouter",
    appTitle: "Odstraňovač pozadí",
    appSubtitle: "100% v prohlížeči (bez serveru) • Batch zpracování • Plné rozlišení",
    statusReady: "Připraveno (čistě v prohlížeči)",
    statusReadyOpenRouter: "Prohlížeč + OpenRouter API připraveno",
    step1Title: "1. Režim zpracování",
    modeLocalTitle: "Režim A: Lokální / Zdarma",
    modeLocalDesc: "ISNet WASM/WebGPU v prohlížeči",
    modeOpenRouterTitle: "Režim B: OpenRouter API",
    modeOpenRouterDesc: "AI úprava & vlastní prompt",
    modeColorKeyTitle: "Režim C: Podle barvy",
    modeColorKeyDesc: "Kapátko & uhlazení okrajů",
    colorKeyPickLabel: "Barva pozadí k odebrání",
    eyedropperBtn: "🧪 Nabrat z obrázku",
    eyedropperPicking: "Klikněte do obrázku...",
    colorToleranceLabel: "Tolerance:",
    colorFeatherLabel: "Uhlazení okrajů:",
    colorKeyHint:
      'Nahrajte obrázek, klikněte na „Nabrat z obrázku“, klikněte v náhledu na barvu pozadí a spusťte Odstranit pozadí.',
    localModelLabel: "Model (běží lokálně ve vašem prohlížeči)",
    modelQuint8: "isnet_quint8 (Nejrychlejší • ~40 MB)",
    modelFp16: "isnet_fp16 (Vyvážený • poloviční přesnost)",
    modelFull: "isnet (Plná přesnost • největší)",
    localHint:
      "Obrázky nikam neodesíláte – AI model běží přímo ve vašem prohlížeči (při prvním spuštění se stáhne do mezipaměti).",
    sharpOnlyLabel: "🎯 Ponechat jen zaostřené objekty",
    sharpThresholdLabel: "Práh ostrosti:",
    filteringSharp: "Filtruji zaostřené objekty...",
    keyBannerOk: "✓ OpenRouter API klíč je připraven (uložen lokálně v prohlížeči)",
    keyBannerMissing:
      "⚠ Zadejte svůj OpenRouter API klíč níže (uloží se jen lokálně v prohlížeči).",
    apiKeyLabel: "OpenRouter API klíč",
    toggleKeyTitle: "Zobrazit / skrýt klíč",
    openrouterModelLabel: "Model na OpenRouter",
    customModelOption: "Vlastní název modelu...",
    customModelPlaceholder: "např. google/gemini-nano-banana-3",
    promptLabel: "Volitelný textový prompt",
    promptPlaceholder:
      "Např.: Odstraň pozadí a ponech pouze hlavní objekt na čistě bílém studiovém pozadí.",
    chipRemoveOnly: "Pouze odstranit pozadí",
    chipStudio: "Studiový interiér",
    chipNature: "Příroda bokeh",
    autoTransparentLabel: "Zprůhlednit pozadí výsledku (alfa kanál)",
    step2Title: "2. Nahrání obrázků (Batch)",
    dropTitle: "Přetáhněte obrázky sem",
    dropSub: "nebo klikněte pro výběr (PNG, JPG, WebP • více souborů najednou)",
    processBtn: "Odstranit pozadí",
    clearBtn: "Vymazat",
    queueTitle: "Fronta",
    downloadZipBtn: "Stáhnout vše (ZIP)",
    queueEmpty: "Zatím nejsou nahrané žádné obrázky.",
    bgFillLabel: "Podložit výřez:",
    bgTransparent: "Průhledné",
    bgTransparentTitle: "Průhledné (šachovnice)",
    bgWhite: "Bílá",
    bgWhiteTitle: "Podložit bílou barvou",
    bgBlack: "Černá",
    bgBlackTitle: "Podložit černou barvou",
    bgCustom: "Vlastní",
    bgCustomTitle: "Vybrat vlastní barvu",
    downloadPngBtn: "Stáhnout PNG",
    emptyTitle: "Náhled Před / Po",
    emptyDesc: "Nahrajte jeden nebo více obrázků a spusťte odstranění pozadí.",
    tagBefore: "Před",
    tagAfter: "Po",
    statusPending: "Čeká na zpracování",
    statusProcessing: "Zpracovává se...",
    statusDone: "Hotovo • {w}×{h} ({s} s)",
    statusError: "Chyba: {err}",
    metaOriginal: "Náhled originálu",
    processingItem: "Zpracovávám ({idx}/{total}): {name}",
    loadingModel: "Načítání modelu ({pct} %)",
    makingTransparent: "Zprůhledňuji pozadí...",
    errMissingKey: "Zadejte OpenRouter API klíč v nastavení Režimu B.",
    errNoImageReturned: "OpenRouter API nevrátilo žádný obrázek.",
    errOpenRouter: "OpenRouter API chyba ({status}): {detail}",
    outSuffix: "-bez-pozadi.png",
    zipFilename: "vysledky-bez-pozadi.zip",
    preSelectBtn: "🎯 Předvybrat oblast",
    preSelectTitle: "Před spuštěním AI obkroužejte oblasti/osoby, které chcete odseparovat",
    clearPreSelectBtn: "✕ Zrušit výběr",
    brushToggleBtn: "🖌️ Upravit štětcem",
    brushKeepBtn: "+ Přidat (Obnovit)",
    brushEraseBtn: "− Odebrat (Smazat)",
    brushLassoBtn: "⭕+ Obkroužit (AI přidat)",
    brushLassoTitle: "Obkroužejte chybějící objekt a AI sama rozpozná jeho hrany",
    brushLassoRemoveBtn: "⭕− Obkroužit (AI odebrat)",
    brushLassoRemoveTitle: "Obkroužejte nechtěný objekt a AI ho čistě odstraní",
    applyLassoBtn: "✓ Aplikovat laso",
    clearLassoBtn: "✕ Zrušit laso",
    lassoProcessing: "AI rozpoznává hrany obkrouženého objektu...",
    brushSizeLabel: "Velikost:",
    brushSizeTitle: "Velikost štětce (zkratky: [ a ] nebo klávesy vedle P)",
    smartBrushLabel: "✨ Chytrý štětec",
    smartBrushTitle: "Automaticky se přichytává k podobným barvám a hranám, i když nemáte přesnou ruku",
    smartToleranceLabel: "Citlivost:",
    smartToleranceTitle: "Tolerance barev pro Chytrý štětec (vyšší = zabere více odstínů)",
    zoomOutTitle: "Oddálit",
    zoomResetTitle: "Obnovit zoom (100 %)",
    zoomInTitle: "Přiblížit",
    panModeTitle: "Posunout obrázek (nebo tažení pravým tlačítkem / Mezerník)",
    brushUndoBtn: "↶ Zpět",
    brushUndoTitle: "Vrátit poslední tah (Ctrl+Z)",
    brushDoneBtn: "✓ Hotovo",
    invertBtn: "🌓 Negativ",
    invertTitle: "Invertovat barvy (např. z bílého loga černé)",
    noGhostLabel: "🧱 Pevná maska",
    noGhostTitle: "Zakáže poloprůhledné duchy na okrajích a objektech napříč všemi modely",
    grayscaleBtn: "⚫ Černobíle",
    grayscaleTitle: "Převést na stupně šedi",
    flipHBtn: "↔️ Zrcadlit",
    flipHTitle: "Převrátit vodorovně",
    rotate90Btn: "↻ 90°",
    rotate90Title: "Otočit o 90° doprava",
  },
};

const state = {
  lang: localStorage.getItem("app_lang") === "cs" ? "cs" : "en",
  mode: "local",
  bgColor: null,
  sliderPct: 50,
  zoom: 1,
  panX: 0,
  panY: 0,
  panMode: false,
  eyedropperActive: false,
  preSelectActive: false,
  brushActive: false,
  brushMode: "keep", // "keep" | "erase"
  brushSize: 35,
  items: [],
  activeIndex: -1,
  isProcessing: false,
};

function t(key, vars = {}) {
  const dict = I18N[state.lang] || I18N.en;
  let str = dict[key] || I18N.en[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replace(`{${k}}`, String(v));
  }
  return str;
}

// DOM elements
const apiStatusPill = document.getElementById("apiStatusPill");
const modeLocalBtn = document.getElementById("modeLocalBtn");
const modeOpenRouterBtn = document.getElementById("modeOpenRouterBtn");
const modeColorKeyBtn = document.getElementById("modeColorKeyBtn");
const localSettings = document.getElementById("localSettings");
const openrouterSettings = document.getElementById("openrouterSettings");
const colorKeySettings = document.getElementById("colorKeySettings");
const colorKeyPicker = document.getElementById("colorKeyPicker");
const colorKeyHex = document.getElementById("colorKeyHex");
const eyedropperBtn = document.getElementById("eyedropperBtn");
const colorToleranceRange = document.getElementById("colorToleranceRange");
const colorToleranceVal = document.getElementById("colorToleranceVal");
const colorFeatherRange = document.getElementById("colorFeatherRange");
const colorFeatherVal = document.getElementById("colorFeatherVal");
const localModelSelect = document.getElementById("localModelSelect");
const sharpOnlyCheck = document.getElementById("sharpOnlyCheck");
const sharpThresholdRow = document.getElementById("sharpThresholdRow");
const sharpThresholdRange = document.getElementById("sharpThresholdRange");
const sharpThresholdVal = document.getElementById("sharpThresholdVal");
const openrouterModelSelect = document.getElementById("openrouterModelSelect");
const customModelInput = document.getElementById("customModelInput");
const openrouterKeyBanner = document.getElementById("openrouterKeyBanner");
const openrouterApiKeyInput = document.getElementById("openrouterApiKeyInput");
const toggleKeyVisibilityBtn = document.getElementById("toggleKeyVisibilityBtn");
const promptInput = document.getElementById("promptInput");
const autoTransparentCheck = document.getElementById("autoTransparentCheck");

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const processAllBtn = document.getElementById("processAllBtn");
const clearQueueBtn = document.getElementById("clearQueueBtn");
const downloadZipBtn = document.getElementById("downloadZipBtn");
const downloadSingleBtn = document.getElementById("downloadSingleBtn");
const queueCount = document.getElementById("queueCount");
const queueList = document.getElementById("queueList");

const emptyState = document.getElementById("emptyState");
const compareContainer = document.getElementById("compareContainer");
const afterLayer = document.getElementById("afterLayer");
const afterImage = document.getElementById("afterImage");
const beforeLayer = document.getElementById("beforeLayer");
const beforeImage = document.getElementById("beforeImage");
const compareDivider = document.getElementById("compareDivider");
const processingOverlay = document.getElementById("processingOverlay");
const processingText = document.getElementById("processingText");
const activeMeta = document.getElementById("activeMeta");

const bgTransparentBtn = document.getElementById("bgTransparentBtn");
const bgWhiteBtn = document.getElementById("bgWhiteBtn");
const bgBlackBtn = document.getElementById("bgBlackBtn");
const customColorPicker = document.getElementById("customColorPicker");
const customColorHex = document.getElementById("customColorHex");

const toggleBrushBtn = document.getElementById("toggleBrushBtn");
const preSelectBtn = document.getElementById("preSelectBtn");
const clearPreSelectBtn = document.getElementById("clearPreSelectBtn");
const preSelectCanvas = document.getElementById("preSelectCanvas");
const brushToolbar = document.getElementById("brushToolbar");
const brushKeepBtn = document.getElementById("brushKeepBtn");
const brushEraseBtn = document.getElementById("brushEraseBtn");
const brushLassoBtn = document.getElementById("brushLassoBtn");
const brushLassoRemoveBtn = document.getElementById("brushLassoRemoveBtn");
const applyLassoBtn = document.getElementById("applyLassoBtn");
const clearLassoBtn = document.getElementById("clearLassoBtn");
const brushSizeRange = document.getElementById("brushSizeRange");
const brushSizeVal = document.getElementById("brushSizeVal");
const smartBrushCheck = document.getElementById("smartBrushCheck");
const smartToleranceRange = document.getElementById("smartToleranceRange");
const smartToleranceVal = document.getElementById("smartToleranceVal");
const brushUndoBtn = document.getElementById("brushUndoBtn");
const brushDoneBtn = document.getElementById("brushDoneBtn");
const brushCanvas = document.getElementById("brushCanvas");
const brushCursor = document.getElementById("brushCursor");
const ghostOriginal = document.getElementById("ghostOriginal");
const compareTags = document.querySelectorAll(".compare-tag");
const viewerStage = document.getElementById("viewerStage");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const zoomResetBtn = document.getElementById("zoomResetBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const panModeBtn = document.getElementById("panModeBtn");
const noGhostCheck = document.getElementById("noGhostCheck");
const invertColorsBtn = document.getElementById("invertColorsBtn");
const grayscaleBtn = document.getElementById("grayscaleBtn");
const flipHBtn = document.getElementById("flipHBtn");
const rotate90Btn = document.getElementById("rotate90Btn");

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });

  updateKeyBanner();
  renderQueue();
  renderPreview();
}

document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.lang = btn.dataset.lang === "cs" ? "cs" : "en";
    localStorage.setItem("app_lang", state.lang);
    applyLanguage();
  });
});

function updateKeyBanner() {
  const uiKey = openrouterApiKeyInput.value.trim();
  if (uiKey) {
    openrouterKeyBanner.textContent = t("keyBannerOk");
    openrouterKeyBanner.className = "key-banner ok";
    apiStatusPill.textContent = t("statusReadyOpenRouter");
  } else {
    openrouterKeyBanner.textContent = t("keyBannerMissing");
    openrouterKeyBanner.className = "key-banner missing";
    apiStatusPill.textContent = t("statusReady");
  }
}

const savedKey = localStorage.getItem("openrouter_api_key");
if (savedKey) {
  openrouterApiKeyInput.value = savedKey;
}

openrouterApiKeyInput.addEventListener("input", () => {
  const val = openrouterApiKeyInput.value.trim();
  if (val) {
    localStorage.setItem("openrouter_api_key", val);
  } else {
    localStorage.removeItem("openrouter_api_key");
  }
  updateKeyBanner();
});

toggleKeyVisibilityBtn.addEventListener("click", () => {
  openrouterApiKeyInput.type =
    openrouterApiKeyInput.type === "password" ? "text" : "password";
});

function setMode(mode) {
  state.mode = mode;
  if (mode !== "colorkey" && state.eyedropperActive) {
    state.eyedropperActive = false;
    eyedropperBtn.classList.remove("active");
    applyTransform();
  }
  const isLocal = mode === "local";
  const isOpenRouter = mode === "openrouter";
  const isColorKey = mode === "colorkey";
  modeLocalBtn.classList.toggle("active", isLocal);
  modeLocalBtn.setAttribute("aria-selected", String(isLocal));
  modeOpenRouterBtn.classList.toggle("active", isOpenRouter);
  modeOpenRouterBtn.setAttribute("aria-selected", String(isOpenRouter));
  modeColorKeyBtn.classList.toggle("active", isColorKey);
  modeColorKeyBtn.setAttribute("aria-selected", String(isColorKey));
  localSettings.classList.toggle("hidden", !isLocal);
  openrouterSettings.classList.toggle("hidden", !isOpenRouter);
  colorKeySettings.classList.toggle("hidden", !isColorKey);
}

modeLocalBtn.addEventListener("click", () => setMode("local"));
modeOpenRouterBtn.addEventListener("click", () => setMode("openrouter"));
modeColorKeyBtn.addEventListener("click", () => setMode("colorkey"));

sharpOnlyCheck.addEventListener("change", () => {
  sharpThresholdRow.classList.toggle("hidden", !sharpOnlyCheck.checked);
});
sharpThresholdRange.addEventListener("input", () => {
  sharpThresholdVal.textContent = sharpThresholdRange.value;
});

colorKeyPicker.addEventListener("input", () => {
  colorKeyHex.textContent = colorKeyPicker.value;
});
colorToleranceRange.addEventListener("input", () => {
  colorToleranceVal.textContent = colorToleranceRange.value;
});
colorFeatherRange.addEventListener("input", () => {
  colorFeatherVal.textContent = colorFeatherRange.value;
});

eyedropperBtn.addEventListener("click", () => {
  if (state.items.length === 0) return;
  if (state.brushActive) exitBrushMode();
  state.eyedropperActive = !state.eyedropperActive;
  eyedropperBtn.classList.toggle("active", state.eyedropperActive);
  eyedropperBtn.textContent = state.eyedropperActive
    ? t("eyedropperPicking")
    : t("eyedropperBtn");
  applyTransform();
});

openrouterModelSelect.addEventListener("change", () => {
  const isCustom = openrouterModelSelect.value === "custom";
  customModelInput.classList.toggle("hidden", !isCustom);
});

document.querySelectorAll(".chip[data-prompt]").forEach((chip) => {
  chip.addEventListener("click", () => {
    promptInput.value = chip.dataset.prompt || "";
    if (chip.dataset.transparent !== undefined) {
      autoTransparentCheck.checked = chip.dataset.transparent === "true";
    }
  });
});

function getSelectedModel() {
  if (state.mode === "local") {
    return localModelSelect.value;
  }
  if (openrouterModelSelect.value === "custom") {
    return customModelInput.value.trim() || "google/gemini-nano-banana-3";
  }
  return openrouterModelSelect.value;
}

function getOutputFilename(originalName) {
  const dot = originalName.lastIndexOf(".");
  const stem = dot > 0 ? originalName.slice(0, dot) : originalName;
  return `${stem}${t("outSuffix")}`;
}

function addFiles(fileList) {
  const valid = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
  if (!valid.length) return;

  for (const file of valid) {
    const originalUrl = URL.createObjectURL(file);
    state.items.push({
      id: crypto.randomUUID(),
      file,
      name: file.name,
      originalUrl,
      resultUrl: null,
      resultBlob: null,
      width: null,
      height: null,
      durationMs: null,
      outputFilename: getOutputFilename(file.name),
      status: "pending",
      error: null,
    });
  }

  if (state.activeIndex === -1 && state.items.length > 0) {
    state.activeIndex = 0;
  }
  renderQueue();
  renderPreview();
  updateButtons();
}

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", () => {
  if (fileInput.files?.length) {
    addFiles(fileInput.files);
    fileInput.value = "";
  }
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  if (e.dataTransfer?.files?.length) {
    addFiles(e.dataTransfer.files);
  }
});

viewerStage.addEventListener("dragover", (e) => {
  e.preventDefault();
  viewerStage.classList.add("dragover");
});
viewerStage.addEventListener("dragleave", (e) => {
  if (!viewerStage.contains(e.relatedTarget)) {
    viewerStage.classList.remove("dragover");
  }
});
viewerStage.addEventListener("drop", (e) => {
  e.preventDefault();
  viewerStage.classList.remove("dragover");
  if (e.dataTransfer?.files?.length) {
    addFiles(e.dataTransfer.files);
  }
});

function updateButtons() {
  const hasItems = state.items.length > 0;
  const doneItems = state.items.filter((i) => i.status === "done");
  const active = state.items[state.activeIndex];
  const hasActive = Boolean(active && !state.isProcessing);
  const canEdit = Boolean(active && active.status === "done" && !state.isProcessing);

  processAllBtn.disabled = !hasItems || state.isProcessing;
  clearQueueBtn.disabled = !hasItems || state.isProcessing;
  downloadZipBtn.disabled = doneItems.length === 0 || state.isProcessing;
  downloadSingleBtn.disabled = !canEdit;
  toggleBrushBtn.disabled = !canEdit;
  preSelectBtn.disabled = !hasActive;
  preSelectBtn.classList.toggle("active", state.preSelectActive);
  clearPreSelectBtn.classList.toggle("hidden", !(active && active.preSelectPolygons?.length > 0));
  const hasPendingLasso = pendingLassoStrokes.length > 0;
  applyLassoBtn.classList.toggle("hidden", !hasPendingLasso);
  clearLassoBtn.classList.toggle("hidden", !hasPendingLasso);
  applyLassoBtn.disabled = state.isProcessing;
  clearLassoBtn.disabled = state.isProcessing;
  invertColorsBtn.disabled = !hasActive;
  grayscaleBtn.disabled = !hasActive;
  flipHBtn.disabled = !hasActive;
  rotate90Btn.disabled = !hasActive;
  brushUndoBtn.disabled = !(active && active.undoStack && active.undoStack.length > 0);
}

function renderQueue() {
  queueCount.textContent = String(state.items.length);
  if (state.items.length === 0) {
    queueList.innerHTML = `<li class="queue-empty">${t("queueEmpty")}</li>`;
    return;
  }

  queueList.innerHTML = "";
  state.items.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "queue-item" + (idx === state.activeIndex ? " active" : "");

    const img = document.createElement("img");
    img.className = "queue-thumb";
    img.src = item.resultUrl || item.originalUrl;
    img.alt = item.name;

    const info = document.createElement("div");
    info.className = "queue-info";

    const name = document.createElement("div");
    name.className = "queue-name";
    name.textContent = item.name;

    const status = document.createElement("div");
    status.className = "queue-status " + item.status;
    if (item.status === "pending") status.textContent = t("statusPending");
    else if (item.status === "processing") status.textContent = t("statusProcessing");
    else if (item.status === "done") {
      status.textContent = t("statusDone", {
        w: item.width,
        h: item.height,
        s: (item.durationMs / 1000).toFixed(1),
      });
    } else if (item.status === "error") {
      status.textContent = t("statusError", { err: item.error });
    }

    info.appendChild(name);
    info.appendChild(status);
    li.appendChild(img);
    li.appendChild(info);

    li.addEventListener("click", () => {
      if (state.brushActive) exitBrushMode();
      if (state.preSelectActive) exitPreSelectMode();
      state.activeIndex = idx;
      renderQueue();
      renderPreview();
      updateButtons();
    });

    queueList.appendChild(li);
  });
}

function applySlider(pct) {
  state.sliderPct = Math.max(0, Math.min(100, pct));
  beforeLayer.style.clipPath = `inset(0 ${100 - state.sliderPct}% 0 0)`;
  compareDivider.style.left = `${state.sliderPct}%`;
}

function applyBackgroundPreview() {
  afterLayer.style.backgroundColor = state.bgColor || "transparent";
}

function renderPreview() {
  const active = state.items[state.activeIndex];
  if (!active) {
    emptyState.classList.remove("hidden");
    compareContainer.classList.add("hidden");
    activeMeta.textContent = "";
    return;
  }

  emptyState.classList.add("hidden");
  compareContainer.classList.remove("hidden");
  beforeImage.src = active.originalUrl;
  afterImage.src = active.resultUrl || active.originalUrl;
  applyBackgroundPreview();
  applySlider(state.sliderPct);

  if (active.status === "done") {
    activeMeta.textContent = `${active.width} × ${active.height} px`;
  } else {
    activeMeta.textContent = t("metaOriginal");
  }
}

let draggingSlider = false;
function updateSliderFromEvent(clientX) {
  const rect = compareContainer.getBoundingClientRect();
  if (!rect.width) return;
  const pct = ((clientX - rect.left) / rect.width) * 100;
  applySlider(pct);
}

function applyTransform() {
  if (state.zoom <= 1) {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
  }
  compareContainer.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;
  panModeBtn.classList.toggle("active", state.panMode);
  if (state.panMode) {
    compareContainer.style.cursor = "grab";
    brushCanvas.style.cursor = "grab";
  } else if (state.eyedropperActive || state.preSelectActive) {
    compareContainer.style.cursor = "crosshair";
    preSelectCanvas.style.cursor = "crosshair";
  } else if (state.brushActive) {
    compareContainer.style.cursor = "crosshair";
    brushCanvas.style.cursor = "crosshair";
  } else {
    compareContainer.style.cursor = "ew-resize";
  }
}

function setZoom(nextZoom) {
  state.zoom = Math.max(1, Math.min(6, Number(nextZoom.toFixed(2))));
  applyTransform();
}

zoomInBtn.addEventListener("click", () => setZoom(state.zoom + 0.5));
zoomOutBtn.addEventListener("click", () => setZoom(state.zoom - 0.5));
zoomResetBtn.addEventListener("click", () => {
  state.panMode = false;
  state.panX = 0;
  state.panY = 0;
  setZoom(1);
});
panModeBtn.addEventListener("click", () => {
  state.panMode = !state.panMode;
  applyTransform();
});

viewerStage.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    if (compareContainer.classList.contains("hidden")) return;
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom(state.zoom + delta);
  },
  { passive: false }
);

let isPanning = false;
let panStartX = 0;
let panStartY = 0;
let spaceHeld = false;

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "TEXTAREA" || tag === "INPUT") return;

  if (state.brushActive) {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
      e.preventDefault();
      undoBrushStroke();
      return;
    }
    if (e.code === "BracketLeft" || e.key === "[") {
      e.preventDefault();
      setBrushSize(state.brushSize - 5);
      return;
    }
    if (e.code === "BracketRight" || e.key === "]") {
      e.preventDefault();
      setBrushSize(state.brushSize + 5);
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      spaceHeld = true;
      brushCanvas.style.cursor = "grab";
    }
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    spaceHeld = false;
    applyTransform();
  }
});

viewerStage.addEventListener("contextmenu", (e) => {
  if (state.zoom > 1 || state.brushActive) e.preventDefault();
});

viewerStage.addEventListener("auxclick", (e) => {
  if (e.button === 1) e.preventDefault();
});

viewerStage.addEventListener("mousedown", (e) => {
  if (compareContainer.classList.contains("hidden")) return;
  if (e.button === 1 || e.button === 2 || state.panMode || spaceHeld) {
    e.preventDefault();
    isPanning = true;
    panStartX = e.clientX - state.panX;
    panStartY = e.clientY - state.panY;
    viewerStage.style.cursor = "grabbing";
    brushCanvas.style.cursor = "grabbing";
    return;
  }
});

compareContainer.addEventListener("mousedown", async (e) => {
  if (state.eyedropperActive && e.button === 0) {
    e.preventDefault();
    const active = state.items[state.activeIndex];
    if (active) {
      const rect = compareContainer.getBoundingClientRect();
      const bmp = await createImageBitmap(active.file);
      const px = Math.min(bmp.width - 1, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * bmp.width)));
      const py = Math.min(bmp.height - 1, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * bmp.height)));
      const c = document.createElement("canvas");
      c.width = bmp.width;
      c.height = bmp.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(bmp, 0, 0);
      bmp.close();
      const [r, g, b] = ctx.getImageData(px, py, 1, 1).data;
      const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
      colorKeyPicker.value = hex;
      colorKeyHex.textContent = hex;
    }
    state.eyedropperActive = false;
    eyedropperBtn.classList.remove("active");
    eyedropperBtn.textContent = t("eyedropperBtn");
    applyTransform();
    return;
  }
  if (e.button !== 0 || state.panMode || spaceHeld || state.brushActive || state.preSelectActive) return;
  draggingSlider = true;
  updateSliderFromEvent(e.clientX);
});
window.addEventListener("mousemove", (e) => {
  if (isPanning) {
    state.panX = e.clientX - panStartX;
    state.panY = e.clientY - panStartY;
    applyTransform();
    return;
  }
  if (draggingSlider && !state.brushActive) updateSliderFromEvent(e.clientX);
});
window.addEventListener("mouseup", () => {
  if (isPanning) {
    isPanning = false;
    viewerStage.style.cursor = "";
    applyTransform();
  }
  draggingSlider = false;
});

compareContainer.addEventListener("touchstart", (e) => {
  if (state.panMode) {
    isPanning = true;
    if (e.touches[0]) {
      panStartX = e.touches[0].clientX - state.panX;
      panStartY = e.touches[0].clientY - state.panY;
    }
    return;
  }
  if (state.brushActive) return;
  draggingSlider = true;
  if (e.touches[0]) updateSliderFromEvent(e.touches[0].clientX);
});
window.addEventListener("touchmove", (e) => {
  if (isPanning && e.touches[0]) {
    state.panX = e.touches[0].clientX - panStartX;
    state.panY = e.touches[0].clientY - panStartY;
    applyTransform();
    return;
  }
  if (draggingSlider && !state.brushActive && e.touches[0]) {
    updateSliderFromEvent(e.touches[0].clientX);
  }
});
window.addEventListener("touchend", () => {
  isPanning = false;
  draggingSlider = false;
});

// Interactive Brush Mask Editor
let brushOriginalCanvas = null;
let isDrawingBrush = false;
let lastBrushPt = null;
let lassoPoints = [];
let lassoSnapshot = null;
let pendingLassoStrokes = [];

async function enterBrushMode() {
  const active = state.items[state.activeIndex];
  if (!active || active.status !== "done" || !active.resultBlob) return;
  if (state.preSelectActive) exitPreSelectMode();

  state.brushActive = true;
  brushToolbar.classList.remove("hidden");
  brushCanvas.classList.remove("hidden");
  beforeLayer.classList.add("hidden");
  compareDivider.classList.add("hidden");
  compareTags.forEach((tag) => tag.classList.add("hidden"));
  compareContainer.style.cursor = "crosshair";

  // Load original image into offscreen canvas at full resolution
  const origBmp = await createImageBitmap(active.file);
  brushOriginalCanvas = document.createElement("canvas");
  brushOriginalCanvas.width = origBmp.width;
  brushOriginalCanvas.height = origBmp.height;
  brushOriginalCanvas.getContext("2d").drawImage(origBmp, 0, 0);
  origBmp.close();

  // Load current result into brushCanvas at full resolution
  const resBmp = await createImageBitmap(active.resultBlob);
  brushCanvas.width = resBmp.width;
  brushCanvas.height = resBmp.height;
  const ctx = brushCanvas.getContext("2d");
  ctx.clearRect(0, 0, brushCanvas.width, brushCanvas.height);
  ctx.drawImage(resBmp, 0, 0);
  resBmp.close();

  if (!active.undoStack) active.undoStack = [];
  ghostOriginal.src = active.originalUrl;
  ghostOriginal.classList.toggle("hidden", state.brushMode === "erase");
  afterImage.style.opacity = "0";
  updateButtons();
}

function exitBrushMode() {
  if (lassoSnapshot && pendingLassoStrokes.length > 0) {
    brushCanvas.getContext("2d").putImageData(lassoSnapshot, 0, 0);
  }
  pendingLassoStrokes = [];
  lassoSnapshot = null;
  lassoPoints = [];
  state.brushActive = false;
  isDrawingBrush = false;
  lastBrushPt = null;
  brushToolbar.classList.add("hidden");
  brushCanvas.classList.add("hidden");
  brushCursor.classList.add("hidden");
  ghostOriginal.classList.add("hidden");
  beforeLayer.classList.remove("hidden");
  compareDivider.classList.remove("hidden");
  compareTags.forEach((tag) => tag.classList.remove("hidden"));
  compareContainer.style.cursor = "ew-resize";
  afterImage.style.opacity = "1";
  updateButtons();
}

function getCanvasPoint(clientX, clientY) {
  const rect = brushCanvas.getBoundingClientRect();
  const scaleX = brushCanvas.width / rect.width;
  const scaleY = brushCanvas.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
    scale: Math.max(scaleX, scaleY),
  };
}

function paintSmartBrushCircle(cx, cy, radius) {
  if (!brushOriginalCanvas) return;
  const ctx = brushCanvas.getContext("2d");
  const origCtx = brushOriginalCanvas.getContext("2d");

  const x0 = Math.max(0, Math.floor(cx - radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const x1 = Math.min(brushCanvas.width, Math.ceil(cx + radius));
  const y1 = Math.min(brushCanvas.height, Math.ceil(cy + radius));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return;

  const origData = origCtx.getImageData(x0, y0, w, h);
  const dstData = ctx.getImageData(x0, y0, w, h);

  // Sample target color at brush center (3x3 average)
  const scx = Math.min(w - 1, Math.max(0, Math.round(cx - x0)));
  const scy = Math.min(h - 1, Math.max(0, Math.round(cy - y0)));
  let r0 = 0, g0 = 0, b0 = 0, cnt = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const sx = scx + dx;
      const sy = scy + dy;
      if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
        const idx = (sy * w + sx) * 4;
        r0 += origData.data[idx];
        g0 += origData.data[idx + 1];
        b0 += origData.data[idx + 2];
        cnt++;
      }
    }
  }
  r0 /= cnt;
  g0 /= cnt;
  b0 /= cnt;

  // Connected edge-stopping BFS from brush center within radius
  const r2 = radius * radius;
  const colorThreshold = Number(smartToleranceRange.value);
  const edgeThreshold = Math.max(20, Math.round(colorThreshold * 0.55));
  const isKeep = state.brushMode === "keep";

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const startPos = scy * w + scx;
  visited[startPos] = 1;
  queue[tail++] = startPos;

  const dirs = [-1, 1, -w, w];

  while (head < tail) {
    const pos = queue[head++];
    const px = pos % w;
    const py = (pos - px) / w;
    const idx = pos * 4;

    const pr = origData.data[idx];
    const pg = origData.data[idx + 1];
    const pb = origData.data[idx + 2];

    const distStart = Math.abs(pr - r0) + Math.abs(pg - g0) + Math.abs(pb - b0);
    // Soft feathering near color threshold or circle boundary
    const dxCenter = x0 + px - cx;
    const dyCenter = y0 + py - cy;
    const distNorm = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter) / Math.max(1, radius);
    const colorFactor = Math.max(0, Math.min(1, (colorThreshold - distStart) / (colorThreshold * 0.3)));
    const radialFactor = Math.max(0, Math.min(1, (1 - distNorm) / 0.15));
    const weight = Math.min(colorFactor, radialFactor);

    if (weight > 0) {
      if (isKeep) {
        const targetAlpha = Math.round(255 * weight);
        if (targetAlpha > dstData.data[idx + 3]) {
          dstData.data[idx] = pr;
          dstData.data[idx + 1] = pg;
          dstData.data[idx + 2] = pb;
          dstData.data[idx + 3] = targetAlpha;
        }
      } else {
        const eraseAlpha = Math.round(255 * (1 - weight));
        if (eraseAlpha < dstData.data[idx + 3]) {
          dstData.data[idx + 3] = eraseAlpha;
        }
      }
    }

    for (let d = 0; d < 4; d++) {
      const npos = pos + dirs[d];
      if (npos < 0 || npos >= w * h || visited[npos]) continue;
      const nx = npos % w;
      if (Math.abs(nx - px) > 1) continue; // prevent row wrap

      const ny = (npos - nx) / w;
      const ndx = x0 + nx - cx;
      const ndy = y0 + ny - cy;
      if (ndx * ndx + ndy * ndy > r2) continue;

      const nidx = npos * 4;
      const nr = origData.data[nidx];
      const ng = origData.data[nidx + 1];
      const nb = origData.data[nidx + 2];

      const nDistStart = Math.abs(nr - r0) + Math.abs(ng - g0) + Math.abs(nb - b0);
      const nDistStep = Math.abs(nr - pr) + Math.abs(ng - pg) + Math.abs(nb - pb);

      if (nDistStart <= colorThreshold && nDistStep <= edgeThreshold) {
        visited[npos] = 1;
        queue[tail++] = npos;
      }
    }
  }

  ctx.putImageData(dstData, x0, y0);
}

function paintBrushSegment(p1, p2) {
  const ctx = brushCanvas.getContext("2d");
  const radius = (state.brushSize * p2.scale) / 2;
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const steps = Math.max(1, Math.ceil(dist / Math.max(2, radius * 0.25)));

  if (smartBrushCheck.checked) {
    for (let s = 0; s <= steps; s++) {
      const tNorm = s / steps;
      const cx = p1.x + (p2.x - p1.x) * tNorm;
      const cy = p1.y + (p2.y - p1.y) * tNorm;
      paintSmartBrushCircle(cx, cy, radius);
    }
    return;
  }

  if (state.brushMode === "keep" && brushOriginalCanvas) {
    ctx.save();
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = p1.x + (p2.x - p1.x) * t;
      const cy = p1.y + (p2.y - p1.y) * t;
      ctx.moveTo(cx + radius, cy);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
    ctx.clip();
    ctx.drawImage(brushOriginalCanvas, 0, 0, brushCanvas.width, brushCanvas.height);
    ctx.restore();
  } else {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = p1.x + (p2.x - p1.x) * t;
      const cy = p1.y + (p2.y - p1.y) * t;
      ctx.moveTo(cx + radius, cy);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }
}

async function commitBrushChanges() {
  const active = state.items[state.activeIndex];
  if (!active) return;
  const newBlob = await new Promise((resolve) =>
    brushCanvas.toBlob(resolve, "image/png")
  );
  if (!newBlob) return;
  if (active.resultUrl) URL.revokeObjectURL(active.resultUrl);
  active.resultBlob = newBlob;
  active.resultUrl = URL.createObjectURL(newBlob);
  afterImage.src = active.resultUrl;
  renderQueue();
  updateButtons();
}

function redrawPendingLassoOverlay(livePts = null, liveIsRemove = false) {
  if (!lassoSnapshot) return;
  const ctx = brushCanvas.getContext("2d");
  ctx.putImageData(lassoSnapshot, 0, 0);

  const scale = brushCanvas.width / Math.max(1, brushCanvas.getBoundingClientRect().width);
  const strokes = [...pendingLassoStrokes];
  if (livePts && livePts.length > 1) {
    strokes.push({ points: livePts, isRemove: liveIsRemove });
  }

  for (const s of strokes) {
    if (s.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = s.isRemove ? "#f97316" : "#3b82f6";
    ctx.fillStyle = s.isRemove ? "rgba(249, 115, 22, 0.22)" : "rgba(59, 130, 246, 0.22)";
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    if (s !== strokes[strokes.length - 1] || !livePts) {
      ctx.closePath();
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
  }
}

function startBrushStroke(clientX, clientY) {
  if (state.panMode || spaceHeld || isPanning || state.isProcessing) return;
  const active = state.items[state.activeIndex];
  if (!active || !state.brushActive) return;
  const ctx = brushCanvas.getContext("2d");
  if (!active.undoStack) active.undoStack = [];

  isDrawingBrush = true;
  const pt = getCanvasPoint(clientX, clientY);
  lastBrushPt = pt;

  if (state.brushMode === "lasso" || state.brushMode === "lasso-remove") {
    if (!lassoSnapshot) {
      lassoSnapshot = ctx.getImageData(0, 0, brushCanvas.width, brushCanvas.height);
    }
    lassoPoints = [pt];
    return;
  }

  // If switching back to normal brush while pending lasso strokes exist, clear overlay first
  if (pendingLassoStrokes.length > 0 && lassoSnapshot) {
    ctx.putImageData(lassoSnapshot, 0, 0);
    pendingLassoStrokes = [];
    lassoSnapshot = null;
    updateButtons();
  }

  const snap = ctx.getImageData(0, 0, brushCanvas.width, brushCanvas.height);
  active.undoStack.push(snap);
  if (active.undoStack.length > 20) active.undoStack.shift();

  paintBrushSegment(pt, pt);
}

function moveBrushStroke(clientX, clientY) {
  if (!isDrawingBrush || !state.brushActive || !lastBrushPt) return;
  const pt = getCanvasPoint(clientX, clientY);

  if (state.brushMode === "lasso" || state.brushMode === "lasso-remove") {
    lassoPoints.push(pt);
    redrawPendingLassoOverlay(lassoPoints, state.brushMode === "lasso-remove");
    lastBrushPt = pt;
    return;
  }

  paintBrushSegment(lastBrushPt, pt);
  lastBrushPt = pt;
}

async function applyAiLassoSelection(points, isRemove = false) {
  const active = state.items[state.activeIndex];
  if (!active || !brushOriginalCanvas || points.length < 3) return;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  const rawW = maxX - minX;
  const rawH = maxY - minY;
  if (rawW < 15 || rawH < 15) {
    if (active.undoStack?.length) active.undoStack.pop();
    updateButtons();
    return;
  }

  // Add ~35% context padding around the stroke/lasso so AI sees full object & background
  const padX = Math.max(48, Math.round(rawW * 0.35));
  const padY = Math.max(48, Math.round(rawH * 0.35));
  const bx = Math.max(0, Math.floor(minX - padX));
  const by = Math.max(0, Math.floor(minY - padY));
  const bx2 = Math.min(brushCanvas.width, Math.ceil(maxX + padX));
  const by2 = Math.min(brushCanvas.height, Math.ceil(maxY + padY));
  const bw = bx2 - bx;
  const bh = by2 - by;

  state.isProcessing = true;
  updateButtons();
  processingText.textContent = t("lassoProcessing");
  processingOverlay.classList.remove("hidden");

  try {
    const cropCanvas = document.createElement("canvas");
    cropCanvas.width = bw;
    cropCanvas.height = bh;
    cropCanvas.getContext("2d").drawImage(
      brushOriginalCanvas,
      bx, by, bw, bh,
      0, 0, bw, bh
    );
    const cropBlob = await new Promise((res) => cropCanvas.toBlob(res, "image/png"));

    const removeBackground = await getRemoveBackgroundFn();
    const aiBlob = await removeBackground(cropBlob, {
      publicPath: "https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/",
      model: localModelSelect.value || "isnet_quint8",
      device: "cpu",
      proxyToWorker: false,
      output: { format: "image/png" },
    });

    const aiBmp = await createImageBitmap(aiBlob);
    const aiCanvas = document.createElement("canvas");
    aiCanvas.width = bw;
    aiCanvas.height = bh;
    aiCanvas.getContext("2d").drawImage(aiBmp, 0, 0, bw, bh);
    aiBmp.close();

    const aiData = aiCanvas.getContext("2d").getImageData(0, 0, bw, bh).data;
    const origData = brushOriginalCanvas.getContext("2d").getImageData(bx, by, bw, bh).data;
    const bCtx = brushCanvas.getContext("2d");
    const dstImg = bCtx.getImageData(bx, by, bw, bh);
    const dstData = dstImg.data;

    // Rasterize both the user's stroke (seeds) and filled polygon (for closed circles)
    const seedCanvas = document.createElement("canvas");
    seedCanvas.width = bw;
    seedCanvas.height = bh;
    const sCtx = seedCanvas.getContext("2d");
    sCtx.strokeStyle = "#fff";
    sCtx.lineWidth = Math.max(8, Math.round(Math.min(bw, bh) * 0.03));
    sCtx.lineCap = "round";
    sCtx.lineJoin = "round";
    sCtx.beginPath();
    sCtx.moveTo(points[0].x - bx, points[0].y - by);
    for (let i = 1; i < points.length; i++) {
      sCtx.lineTo(points[i].x - bx, points[i].y - by);
    }
    sCtx.stroke();
    const seedData = sCtx.getImageData(0, 0, bw, bh).data;

    const polyCanvas = document.createElement("canvas");
    polyCanvas.width = bw;
    polyCanvas.height = bh;
    const pCtx = polyCanvas.getContext("2d");
    pCtx.fillStyle = "#fff";
    pCtx.beginPath();
    pCtx.moveTo(points[0].x - bx, points[0].y - by);
    for (let i = 1; i < points.length; i++) {
      pCtx.lineTo(points[i].x - bx, points[i].y - by);
    }
    pCtx.closePath();
    pCtx.fill();
    const polyData = pCtx.getImageData(0, 0, bw, bh).data;

    const diag = Math.hypot(rawW, rawH);
    const endDist = Math.hypot(
      points[0].x - points[points.length - 1].x,
      points[0].y - points[points.length - 1].y
    );
    const isClosedLoop = endDist < diag * 0.45 && rawW > 20 && rawH > 20;

    // Check AI coverage both under the stroke and inside the circled polygon
    let seedPixels = 0, aiCoveredSeeds = 0;
    let polyPixels = 0, aiInsidePoly = 0;
    const totalPx = bw * bh;
    for (let i = 0; i < totalPx; i++) {
      const aiA = aiData[i * 4 + 3];
      if (seedData[i * 4 + 3] > 0) {
        seedPixels++;
        if (aiA >= 50) aiCoveredSeeds++;
      }
      if (polyData[i * 4 + 3] > 0) {
        polyPixels++;
        if (aiA >= 50) aiInsidePoly++;
      }
    }

    const maskOut = new Uint8Array(totalPx);
    const useAiFromPoly = isClosedLoop && polyPixels > 0 && aiInsidePoly / polyPixels >= 0.08;
    const useAiFromStroke = seedPixels > 0 && aiCoveredSeeds / seedPixels >= 0.2;

    if (useAiFromPoly || useAiFromStroke) {
      // Keep whole connected AI components touched by the stroke or inside the circled loop
      const visited = new Uint8Array(totalPx);
      const q = new Int32Array(totalPx);
      let head = 0, tail = 0;
      for (let i = 0; i < totalPx; i++) {
        const isHit = useAiFromPoly ? polyData[i * 4 + 3] > 0 : seedData[i * 4 + 3] > 0;
        if (isHit && aiData[i * 4 + 3] >= 25) {
          visited[i] = 1;
          q[tail++] = i;
        }
      }
      const dirs = [-1, 1, -bw, bw];
      while (head < tail) {
        const p = q[head++];
        maskOut[p] = aiData[p * 4 + 3];
        const px = p % bw;
        for (let d = 0; d < 4; d++) {
          const np = p + dirs[d];
          if (np < 0 || np >= totalPx || visited[np]) continue;
          if (Math.abs((np % bw) - px) > 1) continue;
          if (aiData[np * 4 + 3] >= 25) {
            visited[np] = 1;
            q[tail++] = np;
          }
        }
      }
    } else if (isClosedLoop && polyPixels > 0) {
      // Closed loop where AI didn't detect anything: restore inside the circled area directly
      for (let i = 0; i < totalPx; i++) {
        if (polyData[i * 4 + 3] > 0) {
          maskOut[i] = 255;
        }
      }
    } else {
      // Open scribble fallback: Seeded edge-aware region grow from stroke colors
      const tol = Math.max(75, Number(smartToleranceRange?.value || 90));
      const edgeTol = Math.round(tol * 0.55);
      const visited = new Uint8Array(totalPx);
      const q = new Int32Array(totalPx);
      const seedR = new Uint8Array(totalPx);
      const seedG = new Uint8Array(totalPx);
      const seedB = new Uint8Array(totalPx);
      let head = 0, tail = 0;

      for (let i = 0; i < totalPx; i++) {
        if (seedData[i * 4 + 3] > 0) {
          const idx = i * 4;
          visited[i] = 1;
          maskOut[i] = 255;
          seedR[i] = origData[idx];
          seedG[i] = origData[idx + 1];
          seedB[i] = origData[idx + 2];
          q[tail++] = i;
        }
      }
      const dirs = [-1, 1, -bw, bw];
      while (head < tail) {
        const p = q[head++];
        const pidx = p * 4;
        const pr = origData[pidx], pg = origData[pidx + 1], pb = origData[pidx + 2];
        const sr = seedR[p], sg = seedG[p], sb = seedB[p];
        const px = p % bw;

        for (let d = 0; d < 4; d++) {
          const np = p + dirs[d];
          if (np < 0 || np >= totalPx || visited[np]) continue;
          if (Math.abs((np % bw) - px) > 1) continue;
          const nidx = np * 4;
          const nr = origData[nidx], ng = origData[nidx + 1], nb = origData[nidx + 2];
          const dSeed = Math.abs(nr - sr) + Math.abs(ng - sg) + Math.abs(nb - sb);
          const dStep = Math.abs(nr - pr) + Math.abs(ng - pg) + Math.abs(nb - pb);
          if (dSeed <= tol && dStep <= edgeTol) {
            visited[np] = 1;
            maskOut[np] = 255;
            seedR[np] = sr;
            seedG[np] = sg;
            seedB[np] = sb;
            q[tail++] = np;
          }
        }
      }
    }

    for (let i = 0; i < totalPx; i++) {
      const a = maskOut[i];
      if (a === 0) continue;
      const idx = i * 4;
      if (isRemove) {
        dstData[idx + 3] = Math.max(0, dstData[idx + 3] - a);
      } else {
        const finalA = noGhostCheck?.checked ? (a >= 65 ? 255 : a <= 20 ? 0 : Math.round(((a - 20) / 45) * 255)) : a;
        if (finalA > dstData[idx + 3]) {
          dstData[idx] = origData[idx];
          dstData[idx + 1] = origData[idx + 1];
          dstData[idx + 2] = origData[idx + 2];
          dstData[idx + 3] = finalA;
        }
      }
    }

    bCtx.putImageData(dstImg, bx, by);
    await commitBrushChanges();
  } catch (err) {
    alert(err instanceof Error ? err.message : String(err));
  } finally {
    processingOverlay.classList.add("hidden");
    state.isProcessing = false;
    updateButtons();
  }
}

function endBrushStroke() {
  if (!isDrawingBrush) return;
  isDrawingBrush = false;
  lastBrushPt = null;

  if (state.brushMode === "lasso" || state.brushMode === "lasso-remove") {
    const isRemove = state.brushMode === "lasso-remove";
    const pts = lassoPoints;
    lassoPoints = [];

    if (pts.length >= 3) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      if (maxX - minX >= 15 && maxY - minY >= 15) {
        pendingLassoStrokes.push({ points: pts, isRemove });
      }
    }
    redrawPendingLassoOverlay();
    if (pendingLassoStrokes.length === 0) {
      lassoSnapshot = null;
    }
    updateButtons();
    return;
  }

  commitBrushChanges();
}

clearLassoBtn.addEventListener("click", () => {
  if (lassoSnapshot) {
    brushCanvas.getContext("2d").putImageData(lassoSnapshot, 0, 0);
  }
  pendingLassoStrokes = [];
  lassoSnapshot = null;
  lassoPoints = [];
  updateButtons();
});

applyLassoBtn.addEventListener("click", async () => {
  const active = state.items[state.activeIndex];
  if (!active || pendingLassoStrokes.length === 0 || state.isProcessing) return;

  const strokesToApply = pendingLassoStrokes;
  pendingLassoStrokes = [];

  if (lassoSnapshot) {
    brushCanvas.getContext("2d").putImageData(lassoSnapshot, 0, 0);
    if (!active.undoStack) active.undoStack = [];
    active.undoStack.push(lassoSnapshot);
    if (active.undoStack.length > 20) active.undoStack.shift();
    lassoSnapshot = null;
  }
  updateButtons();

  for (const stroke of strokesToApply) {
    await applyAiLassoSelection(stroke.points, stroke.isRemove);
  }
});

function updateBrushCursor(clientX, clientY) {
  if (
    !state.brushActive ||
    state.panMode ||
    spaceHeld ||
    isPanning ||
    state.brushMode === "lasso" ||
    state.brushMode === "lasso-remove"
  ) {
    brushCursor.classList.add("hidden");
    return;
  }
  brushCursor.classList.remove("hidden");
  brushCursor.classList.toggle("erase", state.brushMode === "erase");
  brushCursor.style.left = `${clientX}px`;
  brushCursor.style.top = `${clientY}px`;
  brushCursor.style.width = `${state.brushSize}px`;
  brushCursor.style.height = `${state.brushSize}px`;
}

brushCanvas.addEventListener("mousemove", (e) => {
  updateBrushCursor(e.clientX, e.clientY);
});
brushCanvas.addEventListener("mouseleave", () => {
  brushCursor.classList.add("hidden");
});

brushCanvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0 || state.panMode || spaceHeld) return;
  startBrushStroke(e.clientX, e.clientY);
});
window.addEventListener("mousemove", (e) => {
  if (isDrawingBrush) updateBrushCursor(e.clientX, e.clientY);
  moveBrushStroke(e.clientX, e.clientY);
});
window.addEventListener("mouseup", endBrushStroke);

brushCanvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  if (e.touches[0]) startBrushStroke(e.touches[0].clientX, e.touches[0].clientY);
});
window.addEventListener("touchmove", (e) => {
  if (isDrawingBrush && e.touches[0]) {
    moveBrushStroke(e.touches[0].clientX, e.touches[0].clientY);
  }
});
window.addEventListener("touchend", endBrushStroke);

toggleBrushBtn.addEventListener("click", () => {
  if (state.brushActive) exitBrushMode();
  else enterBrushMode();
});
brushDoneBtn.addEventListener("click", exitBrushMode);

brushKeepBtn.addEventListener("click", () => {
  state.brushMode = "keep";
  brushKeepBtn.classList.add("active");
  brushEraseBtn.classList.remove("active");
  brushLassoBtn.classList.remove("active");
  brushLassoRemoveBtn.classList.remove("active");
  if (state.brushActive) ghostOriginal.classList.remove("hidden");
});

brushEraseBtn.addEventListener("click", () => {
  state.brushMode = "erase";
  brushEraseBtn.classList.add("active");
  brushKeepBtn.classList.remove("active");
  brushLassoBtn.classList.remove("active");
  brushLassoRemoveBtn.classList.remove("active");
  ghostOriginal.classList.add("hidden");
});

brushLassoBtn.addEventListener("click", () => {
  state.brushMode = "lasso";
  brushLassoBtn.classList.add("active");
  brushKeepBtn.classList.remove("active");
  brushEraseBtn.classList.remove("active");
  brushLassoRemoveBtn.classList.remove("active");
  brushCursor.classList.add("hidden");
  if (state.brushActive) ghostOriginal.classList.remove("hidden");
});

brushLassoRemoveBtn.addEventListener("click", () => {
  state.brushMode = "lasso-remove";
  brushLassoRemoveBtn.classList.add("active");
  brushKeepBtn.classList.remove("active");
  brushEraseBtn.classList.remove("active");
  brushLassoBtn.classList.remove("active");
  brushCursor.classList.add("hidden");
  ghostOriginal.classList.add("hidden");
});

// Pre-Selection Lasso (before running AI)
let isPreSelecting = false;
let currentPreSelectPts = [];

function drawPreSelectPolygons() {
  const active = state.items[state.activeIndex];
  const ctx = preSelectCanvas.getContext("2d");
  ctx.clearRect(0, 0, preSelectCanvas.width, preSelectCanvas.height);
  if (!active || !active.preSelectPolygons?.length) return;

  const scale = preSelectCanvas.width / Math.max(1, preSelectCanvas.getBoundingClientRect().width);
  ctx.save();
  ctx.fillStyle = "rgba(59, 130, 246, 0.22)";
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = Math.max(2, 3 * scale);
  ctx.lineJoin = "round";
  for (const poly of active.preSelectPolygons) {
    if (poly.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

async function enterPreSelectMode() {
  const active = state.items[state.activeIndex];
  if (!active) return;
  if (state.brushActive) exitBrushMode();

  state.preSelectActive = true;
  const bmp = await createImageBitmap(active.file);
  preSelectCanvas.width = bmp.width;
  preSelectCanvas.height = bmp.height;
  bmp.close();

  preSelectCanvas.classList.remove("hidden");
  drawPreSelectPolygons();
  applyTransform();
  updateButtons();
}

function exitPreSelectMode() {
  state.preSelectActive = false;
  isPreSelecting = false;
  currentPreSelectPts = [];
  preSelectCanvas.classList.add("hidden");
  applyTransform();
  updateButtons();
}

preSelectBtn.addEventListener("click", () => {
  if (state.preSelectActive) exitPreSelectMode();
  else enterPreSelectMode();
});

clearPreSelectBtn.addEventListener("click", () => {
  const active = state.items[state.activeIndex];
  if (!active) return;
  active.preSelectPolygons = [];
  drawPreSelectPolygons();
  updateButtons();
});

function getPreSelectPoint(clientX, clientY) {
  const rect = preSelectCanvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * preSelectCanvas.width,
    y: ((clientY - rect.top) / rect.height) * preSelectCanvas.height,
  };
}

preSelectCanvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0 || state.panMode || spaceHeld || !state.preSelectActive) return;
  isPreSelecting = true;
  currentPreSelectPts = [getPreSelectPoint(e.clientX, e.clientY)];
});

window.addEventListener("mousemove", (e) => {
  if (!isPreSelecting || !state.preSelectActive) return;
  const pt = getPreSelectPoint(e.clientX, e.clientY);
  currentPreSelectPts.push(pt);
  drawPreSelectPolygons();
  const ctx = preSelectCanvas.getContext("2d");
  const scale = preSelectCanvas.width / Math.max(1, preSelectCanvas.getBoundingClientRect().width);
  ctx.save();
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = Math.max(2, 3 * scale);
  ctx.beginPath();
  ctx.moveTo(currentPreSelectPts[0].x, currentPreSelectPts[0].y);
  for (let i = 1; i < currentPreSelectPts.length; i++) {
    ctx.lineTo(currentPreSelectPts[i].x, currentPreSelectPts[i].y);
  }
  ctx.stroke();
  ctx.restore();
});

window.addEventListener("mouseup", () => {
  if (!isPreSelecting) return;
  isPreSelecting = false;
  const active = state.items[state.activeIndex];
  if (active && currentPreSelectPts.length >= 3) {
    if (!active.preSelectPolygons) active.preSelectPolygons = [];
    active.preSelectPolygons.push(currentPreSelectPts);
    // Reset status to pending so user can re-run AI on the new selection
    if (active.status === "done") active.status = "pending";
  }
  currentPreSelectPts = [];
  drawPreSelectPolygons();
  renderQueue();
  updateButtons();
});

function setBrushSize(nextSize) {
  state.brushSize = Math.max(5, Math.min(150, Number(nextSize)));
  brushSizeRange.value = String(state.brushSize);
  brushSizeVal.textContent = `${state.brushSize}px`;
  if (!brushCursor.classList.contains("hidden")) {
    brushCursor.style.width = `${state.brushSize}px`;
    brushCursor.style.height = `${state.brushSize}px`;
  }
}

function undoBrushStroke() {
  const active = state.items[state.activeIndex];
  if (!active || !active.undoStack || !active.undoStack.length) return;
  const imgData = active.undoStack.pop();
  brushCanvas.getContext("2d").putImageData(imgData, 0, 0);
  commitBrushChanges();
}

brushSizeRange.addEventListener("input", () => setBrushSize(brushSizeRange.value));

smartToleranceRange.addEventListener("input", () => {
  smartToleranceVal.textContent = smartToleranceRange.value;
});

smartBrushCheck.addEventListener("change", () => {
  smartToleranceRange.disabled = !smartBrushCheck.checked;
});

brushUndoBtn.addEventListener("click", undoBrushStroke);

async function transformActiveImage(mode) {
  const active = state.items[state.activeIndex];
  if (!active || state.isProcessing) return;

  const isProcessed = active.status === "done" && active.resultBlob;
  const sourceBlob = isProcessed ? active.resultBlob : active.file;
  const bmp = await createImageBitmap(sourceBlob);

  const canvas = document.createElement("canvas");
  if (mode === "rotate90") {
    canvas.width = bmp.height;
    canvas.height = bmp.width;
  } else {
    canvas.width = bmp.width;
    canvas.height = bmp.height;
  }

  const ctx = canvas.getContext("2d");
  if (mode === "flipH") {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(bmp, 0, 0);
  } else if (mode === "rotate90") {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  } else {
    ctx.drawImage(bmp, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    if (mode === "invert") {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
    } else if (mode === "grayscale") {
      for (let i = 0; i < d.length; i += 4) {
        const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        d[i] = lum;
        d[i + 1] = lum;
        d[i + 2] = lum;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
  bmp.close();

  const newBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!newBlob) return;

  if (isProcessed) {
    if (active.resultUrl) URL.revokeObjectURL(active.resultUrl);
    active.resultBlob = newBlob;
    active.resultUrl = URL.createObjectURL(newBlob);
    active.width = canvas.width;
    active.height = canvas.height;
    if (state.brushActive) {
      const bCtx = brushCanvas.getContext("2d");
      brushCanvas.width = canvas.width;
      brushCanvas.height = canvas.height;
      bCtx.drawImage(canvas, 0, 0);
    }
  } else {
    URL.revokeObjectURL(active.originalUrl);
    active.file = new File([newBlob], active.name, { type: "image/png" });
    active.originalUrl = URL.createObjectURL(newBlob);
  }

  renderQueue();
  renderPreview();
  updateButtons();
}

noGhostCheck.addEventListener("change", async () => {
  if (!noGhostCheck.checked) return;
  const active = state.items[state.activeIndex];
  if (!active || active.status !== "done" || !active.resultBlob || state.isProcessing) return;

  const hardened = await hardenAlphaMask(active.resultBlob);
  if (active.resultUrl) URL.revokeObjectURL(active.resultUrl);
  active.resultBlob = hardened;
  active.resultUrl = URL.createObjectURL(hardened);
  if (state.brushActive) {
    const bmp = await createImageBitmap(hardened);
    const ctx = brushCanvas.getContext("2d");
    if (!active.undoStack) active.undoStack = [];
    active.undoStack.push(ctx.getImageData(0, 0, brushCanvas.width, brushCanvas.height));
    ctx.clearRect(0, 0, brushCanvas.width, brushCanvas.height);
    ctx.drawImage(bmp, 0, 0);
    bmp.close();
  }
  renderQueue();
  renderPreview();
  updateButtons();
});

invertColorsBtn.addEventListener("click", () => transformActiveImage("invert"));
grayscaleBtn.addEventListener("click", () => transformActiveImage("grayscale"));
flipHBtn.addEventListener("click", () => transformActiveImage("flipH"));
rotate90Btn.addEventListener("click", () => transformActiveImage("rotate90"));

function selectBgButton(activeBtn, colorOrNull) {
  [bgTransparentBtn, bgWhiteBtn, bgBlackBtn].forEach((b) =>
    b.classList.remove("active")
  );
  document.querySelector(".custom-color-label").classList.remove("active");
  if (activeBtn) activeBtn.classList.add("active");
  state.bgColor = colorOrNull;
  applyBackgroundPreview();
}

bgTransparentBtn.addEventListener("click", () =>
  selectBgButton(bgTransparentBtn, null)
);
bgWhiteBtn.addEventListener("click", () => selectBgButton(bgWhiteBtn, "#ffffff"));
bgBlackBtn.addEventListener("click", () => selectBgButton(bgBlackBtn, "#000000"));

customColorPicker.addEventListener("input", () => {
  const val = customColorPicker.value;
  customColorHex.textContent = val;
  selectBgButton(document.querySelector(".custom-color-label"), val);
});

async function fileToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function base64ToBlob(b64, mime = "image/png") {
  const res = await fetch(`data:${mime};base64,${b64}`);
  return res.blob();
}

function extractDataUriFromChat(data) {
  const choice = data?.choices?.[0];
  const message = choice?.message;
  if (!message) return null;

  if (Array.isArray(message.images)) {
    for (const img of message.images) {
      const url = img?.image_url?.url || img?.url || "";
      if (url.startsWith("data:image/")) return url;
    }
  }

  if (typeof message.content === "string") {
    const match = message.content.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/);
    if (match) return match[0];
  } else if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (part?.type === "image_url") {
        const url = part?.image_url?.url || "";
        if (url.startsWith("data:image/")) return url;
      }
    }
  }
  return null;
}

async function hardenAlphaMask(blob) {
  if (!noGhostCheck?.checked) return blob;
  const bmp = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bmp, 0, 0);
  bmp.close();

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  // Eliminate semi-transparent ghosting while keeping a narrow anti-aliased edge
  const low = 20;
  const high = 65;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a <= low) {
      d[i + 3] = 0;
    } else if (a >= high) {
      d[i + 3] = 255;
    } else {
      const tNorm = (a - low) / (high - low);
      d[i + 3] = Math.round(tNorm * tNorm * (3 - 2 * tNorm) * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

async function processColorKeyBrowser(file, hexColor, tolerance, feather) {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bmp, 0, 0);
  bmp.close();

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;

  const tr = parseInt(hexColor.slice(1, 3), 16);
  const tg = parseInt(hexColor.slice(3, 5), 16);
  const tb = parseInt(hexColor.slice(5, 7), 16);

  const tol = Number(tolerance);
  const fea = Math.max(1, Number(feather));

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0) continue;

    const dr = r - tr;
    const dg = g - tg;
    const db = b - tb;
    // Perceptual weighted Euclidean distance
    const dist = Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db) / 3;

    if (dist <= tol) {
      data[i + 3] = 0;
    } else if (dist < tol + fea) {
      const tNorm = (dist - tol) / fea;
      // Smoothstep for natural anti-aliased edge
      const smooth = tNorm * tNorm * (3 - 2 * tNorm);
      data[i + 3] = Math.round(a * smooth);
      // Subtle color despill on semi-transparent edge pixels
      if (smooth > 0.05) {
        data[i] = Math.min(255, Math.max(0, Math.round((r - tr * (1 - smooth)) / smooth)));
        data[i + 1] = Math.min(255, Math.max(0, Math.round((g - tg * (1 - smooth)) / smooth)));
        data[i + 2] = Math.min(255, Math.max(0, Math.round((b - tb * (1 - smooth)) / smooth)));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const rawBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  return hardenAlphaMask(rawBlob);
}

async function filterSharpSubjects(origFile, cutoutBlob, thresholdPct) {
  const origBmp = await createImageBitmap(origFile);
  const cutBmp = await createImageBitmap(cutoutBlob);

  const fullW = cutBmp.width;
  const fullH = cutBmp.height;

  // Analyze at scaled-down resolution for fast connected components + sharpness
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(fullW, fullH));
  const aw = Math.max(16, Math.round(fullW * scale));
  const ah = Math.max(16, Math.round(fullH * scale));

  const aCanvas = document.createElement("canvas");
  aCanvas.width = aw;
  aCanvas.height = ah;
  const aCtx = aCanvas.getContext("2d");
  aCtx.drawImage(origBmp, 0, 0, aw, ah);
  origBmp.close();
  const origPixels = aCtx.getImageData(0, 0, aw, ah).data;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = aw;
  cCanvas.height = ah;
  const cCtx = cCanvas.getContext("2d");
  cCtx.drawImage(cutBmp, 0, 0, aw, ah);
  const cutPixels = cCtx.getImageData(0, 0, aw, ah).data;

  // 1. Compute luminance and Laplacian sharpness per pixel
  const total = aw * ah;
  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    lum[i] = 0.299 * origPixels[idx] + 0.587 * origPixels[idx + 1] + 0.114 * origPixels[idx + 2];
  }

  const lap = new Float32Array(total);
  for (let y = 1; y < ah - 1; y++) {
    for (let x = 1; x < aw - 1; x++) {
      const p = y * aw + x;
      lap[p] = Math.abs(
        4 * lum[p] - lum[p - 1] - lum[p + 1] - lum[p - aw] - lum[p + aw]
      );
    }
  }

  // 2. Find connected components on the foreground alpha mask
  const labels = new Int32Array(total);
  const queue = new Int32Array(total);
  const compScores = [0]; // index 0 unused
  const compSizes = [0];
  let currentLabel = 0;
  const dirs = [-1, 1, -aw, aw];

  for (let i = 0; i < total; i++) {
    if (labels[i] !== 0 || cutPixels[i * 4 + 3] < 40) continue;
    currentLabel++;
    let head = 0;
    let tail = 0;
    labels[i] = currentLabel;
    queue[tail++] = i;

    const lapVals = [];
    while (head < tail) {
      const p = queue[head++];
      lapVals.push(lap[p]);
      const px = p % aw;

      for (let d = 0; d < 4; d++) {
        const np = p + dirs[d];
        if (np < 0 || np >= total || labels[np] !== 0) continue;
        if (Math.abs((np % aw) - px) > 1) continue;
        if (cutPixels[np * 4 + 3] >= 40) {
          labels[np] = currentLabel;
          queue[tail++] = np;
        }
      }
    }

    // Score component by average of its top 15% sharpest pixels (so smooth skin/clothing never hurts score)
    lapVals.sort((a, b) => b - a);
    const topCount = Math.max(5, Math.floor(lapVals.length * 0.15));
    let sumTop = 0;
    for (let k = 0; k < Math.min(topCount, lapVals.length); k++) {
      sumTop += lapVals[k];
    }
    const score = sumTop / Math.min(topCount, lapVals.length);
    compScores.push(score);
    compSizes.push(lapVals.length);
  }

  // Find max sharpness score among meaningful components (>= 0.3% of image area)
  const minArea = total * 0.003;
  let maxScore = 1e-3;
  for (let l = 1; l <= currentLabel; l++) {
    if (compSizes[l] >= minArea && compScores[l] > maxScore) {
      maxScore = compScores[l];
    }
  }

  // Keep only components whose sharpness meets thresholdPct% of the sharpest subject
  const keepRatio = Number(thresholdPct) / 100;
  const keepComp = new Uint8Array(currentLabel + 1);
  for (let l = 1; l <= currentLabel; l++) {
    if (compSizes[l] >= minArea && compScores[l] >= maxScore * keepRatio) {
      keepComp[l] = 1;
    }
  }

  // Build whole-object mask (no holes inside kept subjects)
  const mCanvas = document.createElement("canvas");
  mCanvas.width = aw;
  mCanvas.height = ah;
  const mCtx = mCanvas.getContext("2d");
  const mImg = mCtx.createImageData(aw, ah);
  for (let i = 0; i < total; i++) {
    const lbl = labels[i];
    if (lbl > 0 && keepComp[lbl]) {
      const idx = i * 4;
      mImg.data[idx] = 255;
      mImg.data[idx + 1] = 255;
      mImg.data[idx + 2] = 255;
      mImg.data[idx + 3] = 255;
    }
  }
  mCtx.putImageData(mImg, 0, 0);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = fullW;
  outCanvas.height = fullH;
  const outCtx = outCanvas.getContext("2d");
  outCtx.drawImage(cutBmp, 0, 0);
  cutBmp.close();

  outCtx.globalCompositeOperation = "destination-in";
  outCtx.imageSmoothingEnabled = true;
  outCtx.drawImage(mCanvas, 0, 0, fullW, fullH);

  return new Promise((resolve) => outCanvas.toBlob(resolve, "image/png"));
}

async function processLocalBrowser(file, modelName, statusPrefix) {
  if (window.location.protocol === "file:") {
    throw new Error(
      state.lang === "cs"
        ? "Nelze spustit z file://. Otevřete přes GitHub Pages nebo lokální HTTP server (např. python -m http.server 8000)."
        : "Cannot run WASM from file://. Open via GitHub Pages or a local HTTP server (e.g. python -m http.server 8000)."
    );
  }
  const removeBackground = await getRemoveBackgroundFn();
  let blob = await removeBackground(file, {
    publicPath: "https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/",
    model: modelName,
    device: "cpu",
    proxyToWorker: false,
    output: { format: "image/png" },
    progress: (key, current, total) => {
      if (total > 0) {
        const pct = Math.min(100, Math.round((current / total) * 100));
        processingText.textContent = `${statusPrefix} • ${t("loadingModel", { pct })}`;
      }
    },
  });

  if (sharpOnlyCheck.checked) {
    processingText.textContent = `${statusPrefix} • ${t("filteringSharp")}`;
    blob = await filterSharpSubjects(file, blob, sharpThresholdRange.value);
  }
  return hardenAlphaMask(blob);
}

async function applyMaskToOriginal(origFile, maskBlob) {
  const origBmp = await createImageBitmap(origFile);
  const maskBmp = await createImageBitmap(maskBlob);

  const canvas = document.createElement("canvas");
  canvas.width = origBmp.width;
  canvas.height = origBmp.height;
  const ctx = canvas.getContext("2d");

  ctx.drawImage(origBmp, 0, 0);
  origBmp.close();

  ctx.globalCompositeOperation = "destination-in";
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(maskBmp, 0, 0, canvas.width, canvas.height);
  maskBmp.close();

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

async function processOpenRouterBrowser(
  file,
  modelName,
  prompt,
  apiKey,
  autoTransparent,
  statusPrefix
) {
  if (!apiKey) {
    throw new Error(t("errMissingKey"));
  }

  const dataUri = await fileToDataUrl(file);
  const effectivePrompt = prompt || DEFAULT_OPENROUTER_PROMPT;
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": window.location.origin,
    "X-Title": "Picture Background Remover",
  };

  let outBlob = null;

  const imagesRes = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: modelName,
      prompt: effectivePrompt,
      input_references: [{ type: "image_url", image_url: { url: dataUri } }],
      response_format: "b64_json",
    }),
  });

  if (imagesRes.ok) {
    const body = await imagesRes.json();
    const first = body?.data?.[0];
    if (first?.b64_json) {
      outBlob = await base64ToBlob(first.b64_json, "image/png");
    } else if (first?.url) {
      const dl = await fetch(first.url);
      if (dl.ok) outBlob = await dl.blob();
    }
  }

  if (!outBlob) {
    const chatRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: modelName,
        modalities: ["image", "text"],
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: effectivePrompt },
              { type: "image_url", image_url: { url: dataUri } },
            ],
          },
        ],
      }),
    });

    if (!chatRes.ok) {
      const errText = await chatRes.text();
      throw new Error(
        t("errOpenRouter", { status: chatRes.status, detail: errText.slice(0, 200) })
      );
    }

    const chatJson = await chatRes.json();
    const outDataUri = extractDataUriFromChat(chatJson);
    if (outDataUri) {
      outBlob = await (await fetch(outDataUri)).blob();
    }
  }

  if (!outBlob) {
    throw new Error(t("errNoImageReturned"));
  }

  if (autoTransparent) {
    processingText.textContent = `${statusPrefix} • ${t("makingTransparent")}`;
    const maskBlob = await processLocalBrowser(outBlob, "isnet_quint8", statusPrefix);
    outBlob = await applyMaskToOriginal(file, maskBlob);
  }

  return hardenAlphaMask(outBlob);
}

async function runWithPreSelection(item, processFn) {
  const polys = item.preSelectPolygons;
  if (!polys || polys.length === 0) {
    return processFn(item.file);
  }

  const origBmp = await createImageBitmap(item.file);
  const fullW = origBmp.width;
  const fullH = origBmp.height;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const poly of polys) {
    for (const p of poly) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }

  const rawW = Math.max(1, maxX - minX);
  const rawH = Math.max(1, maxY - minY);
  const padX = Math.max(40, Math.round(rawW * 0.25));
  const padY = Math.max(40, Math.round(rawH * 0.25));
  const bx = Math.max(0, Math.floor(minX - padX));
  const by = Math.max(0, Math.floor(minY - padY));
  const bx2 = Math.min(fullW, Math.ceil(maxX + padX));
  const by2 = Math.min(fullH, Math.ceil(maxY + padY));
  const bw = bx2 - bx;
  const bh = by2 - by;

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = bw;
  cropCanvas.height = bh;
  cropCanvas.getContext("2d").drawImage(origBmp, bx, by, bw, bh, 0, 0, bw, bh);
  origBmp.close();

  const cropBlob = await new Promise((res) => cropCanvas.toBlob(res, "image/png"));
  const cropFile = new File([cropBlob], item.name, { type: "image/png" });
  const processedCropBlob = await processFn(cropFile);

  const cutBmp = await createImageBitmap(processedCropBlob);
  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = fullW;
  fullCanvas.height = fullH;
  const fCtx = fullCanvas.getContext("2d");

  fCtx.save();
  fCtx.beginPath();
  for (const poly of polys) {
    if (poly.length < 3) continue;
    fCtx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) fCtx.lineTo(poly[i].x, poly[i].y);
    fCtx.closePath();
  }
  fCtx.clip();
  fCtx.drawImage(cutBmp, 0, 0, cutBmp.width, cutBmp.height, bx, by, bw, bh);
  fCtx.restore();
  cutBmp.close();

  return new Promise((res) => fullCanvas.toBlob(res, "image/png"));
}

processAllBtn.addEventListener("click", async () => {
  if (state.isProcessing || state.items.length === 0) return;
  if (state.preSelectActive) exitPreSelectMode();
  state.isProcessing = true;
  updateButtons();

  const mode = state.mode;
  const model = getSelectedModel();
  const prompt = promptInput.value.trim();
  const apiKey = openrouterApiKeyInput.value.trim();
  const autoTransparent = autoTransparentCheck.checked;

  for (let i = 0; i < state.items.length; i++) {
    const item = state.items[i];
    if (item.status === "done") continue;

    item.status = "processing";
    item.error = null;
    state.activeIndex = i;
    const prefix = t("processingItem", {
      idx: i + 1,
      total: state.items.length,
      name: item.name,
    });
    processingText.textContent = prefix;
    processingOverlay.classList.remove("hidden");
    renderQueue();

    const start = performance.now();
    try {
      let outBlob;
      if (mode === "local") {
        outBlob = await runWithPreSelection(item, (f) =>
          processLocalBrowser(f, model, prefix)
        );
      } else if (mode === "colorkey") {
        outBlob = await runWithPreSelection(item, (f) =>
          processColorKeyBrowser(
            f,
            colorKeyPicker.value,
            colorToleranceRange.value,
            colorFeatherRange.value
          )
        );
      } else {
        outBlob = await runWithPreSelection(item, (f) =>
          processOpenRouterBrowser(
            f,
            model,
            prompt,
            apiKey,
            autoTransparent,
            prefix
          )
        );
      }

      const bitmap = await createImageBitmap(outBlob);
      if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);

      item.resultBlob = outBlob;
      item.resultUrl = URL.createObjectURL(outBlob);
      item.width = bitmap.width;
      item.height = bitmap.height;
      bitmap.close();
      item.durationMs = Math.round(performance.now() - start);
      item.status = "done";
    } catch (err) {
      item.status = "error";
      item.error = err instanceof Error ? err.message : String(err);
    }

    renderQueue();
    renderPreview();
  }

  processingOverlay.classList.add("hidden");
  state.isProcessing = false;
  updateButtons();
});

clearQueueBtn.addEventListener("click", () => {
  for (const item of state.items) {
    URL.revokeObjectURL(item.originalUrl);
    if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
  }
  state.items = [];
  state.activeIndex = -1;
  renderQueue();
  renderPreview();
  updateButtons();
});

async function compositeBlobWithColor(blob, colorHex) {
  if (!colorHex) return blob;
  const imgBitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = imgBitmap.width;
  canvas.height = imgBitmap.height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imgBitmap, 0, 0);
  imgBitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

downloadSingleBtn.addEventListener("click", async () => {
  const active = state.items[state.activeIndex];
  if (!active || !active.resultBlob) return;

  const finalBlob = await compositeBlobWithColor(active.resultBlob, state.bgColor);
  const url = URL.createObjectURL(finalBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = active.outputFilename || "result.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

downloadZipBtn.addEventListener("click", async () => {
  const doneItems = state.items.filter((i) => i.status === "done" && i.resultBlob);
  if (!doneItems.length) return;

  const JSZip = await getJSZip();
  const zip = new JSZip();
  const usedNames = new Set();

  for (const item of doneItems) {
    const finalBlob = await compositeBlobWithColor(item.resultBlob, state.bgColor);
    let name = item.outputFilename || "result.png";
    let counter = 1;
    while (usedNames.has(name)) {
      const dot = name.lastIndexOf(".");
      const stem = dot > 0 ? name.slice(0, dot) : name;
      name = `${stem}_${counter}.png`;
      counter++;
    }
    usedNames.add(name);
    zip.file(name, finalBlob);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = t("zipFilename");
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

applyLanguage();
updateButtons();
