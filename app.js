let _removeBackgroundFn = null;
let _JSZipClass = null;

async function getRemoveBackgroundFn() {
  if (_removeBackgroundFn) return _removeBackgroundFn;
  const urls = [
    "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm",
    "https://esm.sh/@imgly/background-removal@1.5.5",
  ];
  let lastErr = null;
  for (const url of urls) {
    try {
      const mod = await import(url);
      if (mod && typeof mod.removeBackground === "function") {
        _removeBackgroundFn = mod.removeBackground;
        return _removeBackgroundFn;
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(
    `Nepodařilo se načíst lokální AI knihovnu z CDN (${lastErr?.message || "network error"}).`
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
      const mod = await import(url);
      _JSZipClass = mod.default || mod;
      if (_JSZipClass) return _JSZipClass;
    } catch {}
  }
  throw new Error("Failed to load JSZip from CDN.");
}

const DEFAULT_OPENROUTER_PROMPT =
  "Remove the background completely from this image, keeping the main subject intact with crisp edges on a clean pure solid white background.";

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
    localModelLabel: "Model (runs locally in your browser)",
    modelQuint8: "isnet_quint8 (Fastest • ~40 MB)",
    modelFp16: "isnet_fp16 (Balanced • half precision)",
    modelFull: "isnet (Full precision • largest)",
    localHint:
      "Your images never leave your device – the AI model runs directly in your browser (cached after first download).",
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
    localModelLabel: "Model (běží lokálně ve vašem prohlížeči)",
    modelQuint8: "isnet_quint8 (Nejrychlejší • ~40 MB)",
    modelFp16: "isnet_fp16 (Vyvážený • poloviční přesnost)",
    modelFull: "isnet (Plná přesnost • největší)",
    localHint:
      "Obrázky nikam neodesíláte – AI model běží přímo ve vašem prohlížeči (při prvním spuštění se stáhne do mezipaměti).",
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
  },
};

const state = {
  lang: localStorage.getItem("app_lang") === "cs" ? "cs" : "en",
  mode: "local",
  bgColor: null,
  sliderPct: 50,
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
const localSettings = document.getElementById("localSettings");
const openrouterSettings = document.getElementById("openrouterSettings");
const localModelSelect = document.getElementById("localModelSelect");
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
  const isLocal = mode === "local";
  modeLocalBtn.classList.toggle("active", isLocal);
  modeLocalBtn.setAttribute("aria-selected", String(isLocal));
  modeOpenRouterBtn.classList.toggle("active", !isLocal);
  modeOpenRouterBtn.setAttribute("aria-selected", String(!isLocal));
  localSettings.classList.toggle("hidden", !isLocal);
  openrouterSettings.classList.toggle("hidden", isLocal);
}

modeLocalBtn.addEventListener("click", () => setMode("local"));
modeOpenRouterBtn.addEventListener("click", () => setMode("openrouter"));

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

function updateButtons() {
  const hasItems = state.items.length > 0;
  const doneItems = state.items.filter((i) => i.status === "done");
  const active = state.items[state.activeIndex];

  processAllBtn.disabled = !hasItems || state.isProcessing;
  clearQueueBtn.disabled = !hasItems || state.isProcessing;
  downloadZipBtn.disabled = doneItems.length === 0 || state.isProcessing;
  downloadSingleBtn.disabled = !(active && active.status === "done");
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

compareContainer.addEventListener("mousedown", (e) => {
  draggingSlider = true;
  updateSliderFromEvent(e.clientX);
});
window.addEventListener("mousemove", (e) => {
  if (draggingSlider) updateSliderFromEvent(e.clientX);
});
window.addEventListener("mouseup", () => {
  draggingSlider = false;
});

compareContainer.addEventListener("touchstart", (e) => {
  draggingSlider = true;
  if (e.touches[0]) updateSliderFromEvent(e.touches[0].clientX);
});
window.addEventListener("touchmove", (e) => {
  if (draggingSlider && e.touches[0]) updateSliderFromEvent(e.touches[0].clientX);
});
window.addEventListener("touchend", () => {
  draggingSlider = false;
});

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

async function processLocalBrowser(file, modelName, statusPrefix) {
  const removeBackground = await getRemoveBackgroundFn();
  return removeBackground(file, {
    model: modelName,
    output: { format: "image/png" },
    progress: (key, current, total) => {
      if (total > 0) {
        const pct = Math.min(100, Math.round((current / total) * 100));
        processingText.textContent = `${statusPrefix} • ${t("loadingModel", { pct })}`;
      }
    },
  });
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
    outBlob = await processLocalBrowser(outBlob, "isnet_quint8", statusPrefix);
  }

  return outBlob;
}

processAllBtn.addEventListener("click", async () => {
  if (state.isProcessing || state.items.length === 0) return;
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
      const outBlob =
        mode === "local"
          ? await processLocalBrowser(item.file, model, prefix)
          : await processOpenRouterBrowser(
              item.file,
              model,
              prompt,
              apiKey,
              autoTransparent,
              prefix
            );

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
