import { removeBackground } from "https://esm.sh/@imgly/background-removal";
import JSZip from "https://esm.sh/jszip@3.10.1";

const DEFAULT_OPENROUTER_PROMPT =
  "Remove the background completely from this image, keeping the main subject intact with crisp edges on a clean pure solid white background.";

const state = {
  mode: "local",
  bgColor: null, // null = transparent checkerboard, or "#rrggbb"
  sliderPct: 50,
  items: [], // { id, file, name, originalUrl, resultUrl, resultBlob, width, height, durationMs, outputFilename, status, error }
  activeIndex: -1,
  isProcessing: false,
};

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

function updateKeyBanner() {
  const uiKey = openrouterApiKeyInput.value.trim();
  if (uiKey) {
    openrouterKeyBanner.textContent =
      "✓ OpenRouter API klíč je připraven (uložen lokálně v prohlížeči)";
    openrouterKeyBanner.className = "key-banner ok";
    apiStatusPill.textContent = "Prohlížeč + OpenRouter API připraveno";
  } else {
    openrouterKeyBanner.textContent =
      "⚠ Zadejte svůj OpenRouter API klíč níže (uloží se jen lokálně v prohlížeči).";
    openrouterKeyBanner.className = "key-banner missing";
    apiStatusPill.textContent = "Připraveno (čistě v prohlížeči)";
  }
}

const savedKey = localStorage.getItem("openrouter_api_key");
if (savedKey) {
  openrouterApiKeyInput.value = savedKey;
}
updateKeyBanner();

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
  return `${stem}-bez-pozadi.png`;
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

// Drag & Drop + File picker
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
    queueList.innerHTML =
      '<li class="queue-empty">Zatím nejsou nahrané žádné obrázky.</li>';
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
    if (item.status === "pending") status.textContent = "Čeká na zpracování";
    else if (item.status === "processing") status.textContent = "Zpracovává se...";
    else if (item.status === "done") {
      status.textContent = `Hotovo • ${item.width}×${item.height} (${(item.durationMs / 1000).toFixed(1)} s)`;
    } else if (item.status === "error") {
      status.textContent = `Chyba: ${item.error}`;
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
    activeMeta.textContent = "Náhled originálu";
  }
}

// Slider drag handling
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

// Background color controls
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
  const blob = await removeBackground(file, {
    model: modelName,
    output: { format: "image/png" },
    progress: (key, current, total) => {
      if (total > 0) {
        const pct = Math.min(100, Math.round((current / total) * 100));
        processingText.textContent = `${statusPrefix} • Načítání modelu (${pct} %)`;
      }
    },
  });
  return blob;
}

async function processOpenRouterBrowser(file, modelName, prompt, apiKey, autoTransparent, statusPrefix) {
  if (!apiKey) {
    throw new Error("Zadejte OpenRouter API klíč v nastavení Režimu B.");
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

  // 1. Try OpenRouter dedicated Images API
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

  // 2. Fallback to Chat Completions with image modality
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
      throw new Error(`OpenRouter API chyba (${chatRes.status}): ${errText.slice(0, 200)}`);
    }

    const chatJson = await chatRes.json();
    const outDataUri = extractDataUriFromChat(chatJson);
    if (outDataUri) {
      outBlob = await (await fetch(outDataUri)).blob();
    }
  }

  if (!outBlob) {
    throw new Error("OpenRouter API nevrátilo žádný obrázek.");
  }

  if (autoTransparent) {
    processingText.textContent = `${statusPrefix} • Zprůhledňuji pozadí...`;
    outBlob = await processLocalBrowser(outBlob, "isnet_quint8", statusPrefix);
  }

  return outBlob;
}

// Process batch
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
    const prefix = `Zpracovávám (${i + 1}/${state.items.length}): ${item.name}`;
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
  a.download = active.outputFilename || "vysledek.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

downloadZipBtn.addEventListener("click", async () => {
  const doneItems = state.items.filter((i) => i.status === "done" && i.resultBlob);
  if (!doneItems.length) return;

  const zip = new JSZip();
  const usedNames = new Set();

  for (const item of doneItems) {
    const finalBlob = await compositeBlobWithColor(item.resultBlob, state.bgColor);
    let name = item.outputFilename || "vysledek.png";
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
  a.download = "vysledky-bez-pozadi.zip";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

updateButtons();
