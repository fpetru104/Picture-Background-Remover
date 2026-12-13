(() => {
  const state = {
    mode: "local",
    bgColor: null, // null = transparent checkerboard, or "#rrggbb"
    sliderPct: 50,
    hasEnvOpenRouterKey: false,
    items: [], // { id, file, name, originalUrl, resultUrl, resultBlob, resultId, width, height, durationMs, outputFilename, status, error }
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
      openrouterKeyBanner.textContent = "✓ Použije se OpenRouter API klíč zadaný na stránce (uložen lokálně v prohlížeči)";
      openrouterKeyBanner.className = "key-banner ok";
    } else if (state.hasEnvOpenRouterKey) {
      openrouterKeyBanner.textContent = "✓ OPENROUTER_API_KEY načten ze souboru .env";
      openrouterKeyBanner.className = "key-banner ok";
    } else {
      openrouterKeyBanner.textContent =
        "⚠ Zadejte OpenRouter API klíč níže nebo do souboru .env.";
      openrouterKeyBanner.className = "key-banner missing";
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
    const isPwd = openrouterApiKeyInput.type === "password";
    openrouterApiKeyInput.type = isPwd ? "text" : "password";
  });

  async function loadConfig() {
    try {
      const res = await fetch("/api/config");
      const cfg = await res.json();
      state.hasEnvOpenRouterKey = Boolean(cfg.has_openrouter_key);
      apiStatusPill.textContent = state.hasEnvOpenRouterKey || openrouterApiKeyInput.value.trim()
        ? "Lokální rembg + OpenRouter API připraveno"
        : "Lokální rembg připraveno";
      updateKeyBanner();
    } catch {
      apiStatusPill.textContent = "Chyba připojení k backendu";
    }
  }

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
        resultId: null,
        width: null,
        height: null,
        durationMs: null,
        outputFilename: null,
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
    const hasPendingOrAll = hasItems && !state.isProcessing;
    const doneItems = state.items.filter((i) => i.status === "done");
    const active = state.items[state.activeIndex];

    processAllBtn.disabled = !hasPendingOrAll;
    clearQueueBtn.disabled = !hasItems || state.isProcessing;
    downloadZipBtn.disabled = doneItems.length === 0 || state.isProcessing;
    downloadSingleBtn.disabled = !(active && active.status === "done");
  }

  function renderQueue() {
    queueCount.textContent = String(state.items.length);
    if (state.items.length === 0) {
      queueList.innerHTML = '<li class="queue-empty">Zatím nejsou nahrané žádné obrázky.</li>';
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
    if (state.bgColor) {
      afterLayer.style.backgroundColor = state.bgColor;
    } else {
      afterLayer.style.backgroundColor = "transparent";
    }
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
    [bgTransparentBtn, bgWhiteBtn, bgBlackBtn].forEach((b) => b.classList.remove("active"));
    document.querySelector(".custom-color-label").classList.remove("active");
    if (activeBtn) activeBtn.classList.add("active");
    state.bgColor = colorOrNull;
    applyBackgroundPreview();
  }

  bgTransparentBtn.addEventListener("click", () => selectBgButton(bgTransparentBtn, null));
  bgWhiteBtn.addEventListener("click", () => selectBgButton(bgWhiteBtn, "#ffffff"));
  bgBlackBtn.addEventListener("click", () => selectBgButton(bgBlackBtn, "#000000"));

  customColorPicker.addEventListener("input", () => {
    const val = customColorPicker.value;
    customColorHex.textContent = val;
    selectBgButton(document.querySelector(".custom-color-label"), val);
  });

  // Process batch
  processAllBtn.addEventListener("click", async () => {
    if (state.isProcessing || state.items.length === 0) return;
    state.isProcessing = true;
    updateButtons();

    const mode = state.mode;
    const model = getSelectedModel();
    const prompt = promptInput.value.trim();

    for (let i = 0; i < state.items.length; i++) {
      const item = state.items[i];
      if (item.status === "done") continue;

      item.status = "processing";
      item.error = null;
      state.activeIndex = i;
      processingText.textContent = `Zpracovávám (${i + 1}/${state.items.length}): ${item.name}`;
      processingOverlay.classList.remove("hidden");
      renderQueue();

      const form = new FormData();
      form.append("file", item.file);
      form.append("mode", mode);
      form.append("model", model);
      if (mode === "openrouter") {
        if (prompt) form.append("prompt", prompt);
        const uiKey = openrouterApiKeyInput.value.trim();
        if (uiKey) form.append("api_key", uiKey);
        form.append("auto_transparent", String(autoTransparentCheck.checked));
      }

      try {
        const res = await fetch("/api/remove-bg", { method: "POST", body: form });
        if (!res.ok) {
          let detail = `HTTP ${res.status}`;
          try {
            const errJson = await res.json();
            detail = errJson.detail || detail;
          } catch {}
          throw new Error(detail);
        }

        const blob = await res.blob();
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);

        item.resultBlob = blob;
        item.resultUrl = URL.createObjectURL(blob);
        item.resultId = res.headers.get("X-Result-Id");
        item.width = Number(res.headers.get("X-Width") || 0);
        item.height = Number(res.headers.get("X-Height") || 0);
        item.durationMs = Number(res.headers.get("X-Duration-Ms") || 0);
        item.outputFilename = res.headers.get("X-Output-Filename") || `${item.name}-bez-pozadi.png`;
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
    const doneItems = state.items.filter((i) => i.status === "done" && i.resultId);
    if (!doneItems.length) return;

    const res = await fetch("/api/zip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: doneItems.map((i) => ({ id: i.resultId, filename: i.outputFilename })),
        bg_color: state.bgColor,
      }),
    });

    if (!res.ok) {
      alert("Nepodařilo se vytvořit ZIP archiv.");
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vysledky-bez-pozadi.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  loadConfig();
  updateButtons();
})();
