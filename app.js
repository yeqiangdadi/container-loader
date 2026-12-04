(function () {
  "use strict";

  const { CONTAINERS, planLoad, planLoadSequence } = window.ContainerPacking;
  const STORAGE_KEY = "container-loader-state-v2";
  const MANUAL_COPY_VERSION = 3;
  const COLORS = [
    "#0b766e",
    "#2762b8",
    "#b6531e",
    "#9b3030",
    "#6f4ca8",
    "#147d9c",
    "#5d741f",
    "#a06a13",
  ];
  const MANUAL_COLOR = "#c9762d";
  const MANUAL_SNAP_MM = 10;
  // 手动微调不限制高度，只挡掉异常大的坐标
  const MANUAL_MAX_Z = 100000;

  const DEFAULT_ROW = {
    sku: "SKU-001",
    name: "纸箱货",
    packageType: "carton",
    length: 600,
    width: 400,
    height: 400,
    diameter: 400,
    cylinderLength: 600,
    cylinderAxis: "length",
    clearance: 0,
    baseHeight: 0,
    dimensionsIncludeBase: true,
    weight: 12,
    topLoadKg: 0,
    stackable: true,
    supportRequired: 0.8,
    onlyBottom: false,
    onlyTop: false,
    quantity: 1000,
    rotation: "all",
  };

  const DEFAULT_SMALL_CONTAINER = {
    id: "small",
    name: "小柜",
    description: "混柜方案中的小柜",
    width: 2300,
    length: 5850,
    height: 2200,
    payload: 28200,
    longCargoAllowed: false,
    longCargoWidthColumns: 0,
    longCargoLengthPositions: 0,
    longCargoMaxLayers: 0,
    allowStacking: true,
    defaultTopLoadKg: 3000,
  };

  const AI_STORAGE_KEY = "container-loader-ai-v1";
  const AI_DEFAULTS = {
    endpoint: "https://open.bigmodel.cn/api/paas/v4/chat/completions",
    model: "glm-4-flash",
    key: "",
  };

  const elements = {
    planMode: document.querySelector("#planMode"),
    mixFields: document.querySelector("#mixFields"),
    mixBigCount: document.querySelector("#mixBigCount"),
    smallWidth: document.querySelector("#smallWidth"),
    smallLength: document.querySelector("#smallLength"),
    smallHeight: document.querySelector("#smallHeight"),
    smallPayload: document.querySelector("#smallPayload"),
    autoGroupInput: document.querySelector("#autoGroupInput"),
    containerSelect: document.querySelector("#containerSelect"),
    containerWidth: document.querySelector("#containerWidth"),
    containerLength: document.querySelector("#containerLength"),
    containerHeight: document.querySelector("#containerHeight"),
    containerPayload: document.querySelector("#containerPayload"),
    longCargoWidthColumns: document.querySelector(
      "#longCargoWidthColumns"
    ),
    longCargoLengthPositions: document.querySelector(
      "#longCargoLengthPositions"
    ),
    longCargoMaxLayers: document.querySelector(
      "#longCargoMaxLayers"
    ),
    longCargoAllowed: document.querySelector("#longCargoAllowed"),
    allowStacking: document.querySelector("#allowStacking"),
    defaultTopLoadKg: document.querySelector("#defaultTopLoadKg"),
    containerState: document.querySelector("#containerState"),
    cargoRows: document.querySelector("#cargoRows"),
    cargoCount: document.querySelector("#cargoCount"),
    cargoEstimate: document.querySelector("#cargoEstimate"),
    importListButton: document.querySelector("#importListButton"),
    exportListButton: document.querySelector("#exportListButton"),
    downloadTemplateButton: document.querySelector("#downloadTemplateButton"),
    exampleButton: document.querySelector("#exampleButton"),
    importModal: document.querySelector("#importModal"),
    importCloseButton: document.querySelector("#importCloseButton"),
    importCancelButton: document.querySelector("#importCancelButton"),
    importTabs: document.querySelector("#importTabs"),
    importPanes: document.querySelectorAll(".import-pane"),
    importFileInput: document.querySelector("#importFileInput"),
    dropZone: document.querySelector("#dropZone"),
    pasteArea: document.querySelector("#pasteArea"),
    parsePasteButton: document.querySelector("#parsePasteButton"),
    aiTextArea: document.querySelector("#aiTextArea"),
    aiEndpoint: document.querySelector("#aiEndpoint"),
    aiModel: document.querySelector("#aiModel"),
    aiKey: document.querySelector("#aiKey"),
    aiParseButton: document.querySelector("#aiParseButton"),
    clipboardButton: document.querySelector("#clipboardButton"),
    importUnit: document.querySelector("#importUnit"),
    importMode: document.querySelector("#importMode"),
    importQtyMeaning: document.querySelector("#importQtyMeaning"),
    importTotal: document.querySelector("#importTotal"),
    importPreview: document.querySelector("#importPreview"),
    importPreviewBody: document.querySelector("#importPreviewBody"),
    importError: document.querySelector("#importError"),
    importApplyButton: document.querySelector("#importApplyButton"),    addCargoButton: document.querySelector("#addCargoButton"),
    calculateButton: document.querySelector("#calculateButton"),
    installButton: document.querySelector("#installButton"),
    shareButton: document.querySelector("#shareButton"),
    shareModal: document.querySelector("#shareModal"),
    shareLinkArea: document.querySelector("#shareLinkArea"),
    shareCopyButton: document.querySelector("#shareCopyButton"),
    shareCloseButton: document.querySelector("#shareCloseButton"),
    shareModalCloseButton: document.querySelector("#shareModalCloseButton"),
    shareModalHint: document.querySelector("#shareModalHint"),
    manualAddBigButton: document.querySelector("#manualAddBigButton"),
    manualAddSmallButton: document.querySelector("#manualAddSmallButton"),
    manualDeleteContainerButton: document.querySelector("#manualDeleteContainerButton"),
    manualUndoButton: document.querySelector("#manualUndoButton"),
    resetButton: document.querySelector("#resetButton"),
    exportButton: document.querySelector("#exportButton"),
    printButton: document.querySelector("#printButton"),
    emptyState: document.querySelector("#emptyState"),
    resultContent: document.querySelector("#resultContent"),
    resultError: document.querySelector("#resultError"),
    resultTitle: document.querySelector("#resultTitle"),
    resultBadge: document.querySelector("#resultBadge"),
    metricContainers: document.querySelector("#metricContainers"),
    metricContainersHint: document.querySelector("#metricContainersHint"),
    metricUnits: document.querySelector("#metricUnits"),
    metricUnitsHint: document.querySelector("#metricUnitsHint"),
    metricVolume: document.querySelector("#metricVolume"),
    metricVolumeHint: document.querySelector("#metricVolumeHint"),
    volumeProgress: document.querySelector("#volumeProgress"),
    metricWeight: document.querySelector("#metricWeight"),
    metricWeightHint: document.querySelector("#metricWeightHint"),
    weightProgress: document.querySelector("#weightProgress"),
    containerTabs: document.querySelector("#containerTabs"),
    visualTitle: document.querySelector("#visualTitle"),
    summaryTitle: document.querySelector("#summaryTitle"),
    containerUnits: document.querySelector("#containerUnits"),
    containerVolumeRate: document.querySelector("#containerVolumeRate"),
    containerWeightRate: document.querySelector("#containerWeightRate"),
    dimUsage: document.querySelector("#dimUsage"),
    loadAdvice: document.querySelector("#loadAdvice"),
    containerLoadList: document.querySelector("#containerLoadList"),
    detailScope: document.querySelector("#detailScope"),
    loadTableBody: document.querySelector("#loadTableBody"),
    canvas: document.querySelector("#loadingCanvas"),
    canvasWrap: document.querySelector("#canvasWrap"),
    viewAngle: document.querySelector("#viewAngle"),
    viewResetButton: document.querySelector("#viewResetButton"),
    fullscreenButton: document.querySelector("#fullscreenButton"),
    viewSwitch: document.querySelector("#viewSwitch"),
    manualToggle: document.querySelector("#manualToggle"),
    manualPanel: document.querySelector("#manualPanel"),
    manualStatus: document.querySelector("#manualStatus"),
    manualCompact: document.querySelector("#manualCompact"),
    manualCollapseButton: document.querySelector("#manualCollapseButton"),
    manualLength: document.querySelector("#manualLength"),
    manualWidth: document.querySelector("#manualWidth"),
    manualHeight: document.querySelector("#manualHeight"),
    manualWeight: document.querySelector("#manualWeight"),
    manualCargoSelect: document.querySelector("#manualCargoSelect"),
    manualImportButton: document.querySelector("#manualImportButton"),
    manualAddButton: document.querySelector("#manualAddButton"),
    manualRotateButton: document.querySelector("#manualRotateButton"),
    manualRaiseButton: document.querySelector("#manualRaiseButton"),
    manualLowerButton: document.querySelector("#manualLowerButton"),
    manualWidthMinus: document.querySelector("#manualWidthMinus"),
    manualWidthPlus: document.querySelector("#manualWidthPlus"),
    manualLengthMinus: document.querySelector("#manualLengthMinus"),
    manualLengthPlus: document.querySelector("#manualLengthPlus"),
    labelToggle: document.querySelector("#labelToggle"),
    manualDropButton: document.querySelector("#manualDropButton"),
    manualDeleteButton: document.querySelector("#manualDeleteButton"),
    manualClearButton: document.querySelector("#manualClearButton"),
    manualMoveTarget: document.querySelector("#manualMoveTarget"),
    manualMoveButton: document.querySelector("#manualMoveButton"),
    toast: document.querySelector("#toast"),
  };

  let openedSharedPlan = false;
  let sharedPlanActiveTab = 0;
  let sharedPlanFailed = "";
  let pendingCompressedShare = readCompressedShareFromHash();
  const state = loadState();
  let toastTimer = null;
  let renderer = null;
  let deferredInstallPrompt = null;
  const manualHistory = [];
  const MANUAL_HISTORY_LIMIT = 30;
  let dragStartSnapshot = null;
  let skipAutoManualImport = false;

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `cargo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function getDefaultState() {
    const container = { ...CONTAINERS["40HQ"] };
    return {
      rows: [{ id: createId(), ...DEFAULT_ROW }],
      container,
      smallContainer: { ...DEFAULT_SMALL_CONTAINER },
      planMode: "single",
      mixBigCount: 2,
      autoGroup: true,
      result: null,
      activeTab: 0,
      viewMode: "iso",
      manualMode: false,
      manualByTab: {},
      manualOverride: {},
      extraTabs: [],
      showLabels: false,
    };
  }

  function encodeBase64Url(value) {
    return bytesToBase64Url(new TextEncoder().encode(value));
  }

  function bytesToBase64Url(bytes) {
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary)
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replaceAll("=", "");
  }

  function base64UrlToBytes(value) {
    const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  function decodeBase64Url(value) {
    return new TextDecoder().decode(base64UrlToBytes(value));
  }

  function normalizeSharedPayload(parsed) {
    if (!parsed || !Array.isArray(parsed.rows) || !parsed.rows.length || !parsed.container) {
      return null;
    }
    openedSharedPlan = true;
    sharedPlanActiveTab = Math.max(0, Number(parsed.activeTab) || 0);
    return {
      rows: parsed.rows,
      container: parsed.container,
      activeTab: sharedPlanActiveTab,
      planMode: parsed.planMode === "mix" ? "mix" : "single",
      smallContainer:
        parsed.smallContainer && typeof parsed.smallContainer === "object"
          ? parsed.smallContainer
          : null,
      mixBigCount: Math.max(1, Number(parsed.mixBigCount) || 2),
      autoGroup: parsed.autoGroup !== false,
      viewMode: "iso",
      showLabels: parsed.showLabels === true,
      manualByTab:
        parsed.manualVersion === MANUAL_COPY_VERSION &&
        parsed.manualByTab &&
        typeof parsed.manualByTab === "object"
          ? parsed.manualFormat === 2
            ? Object.fromEntries(
                Object.entries(parsed.manualByTab)
                  .filter(([, list]) => Array.isArray(list) && list.length)
                  .map(([key, list]) => [key, unpackManualList(list)])
              )
            : parsed.manualByTab
          : {},
      manualOverride:
        parsed.manualOverride && typeof parsed.manualOverride === "object"
          ? parsed.manualOverride
          : {},
      extraTabs: Array.isArray(parsed.extraTabs)
        ? parsed.extraTabs.filter(
            (entry) =>
              entry &&
              entry.template &&
              Number(entry.template.width) > 0 &&
              Number(entry.template.length) > 0 &&
              Number(entry.template.height) > 0
          )
        : [],
    };
  }

  function readSharedPlan() {
    const match = window.location.hash.match(/(?:^#|&)plan=([^&]+)/);
    if (!match) {
      return null;
    }
    try {
      return normalizeSharedPayload(JSON.parse(decodeBase64Url(match[1])));
    } catch {
      sharedPlanFailed =
        "分享链接不完整（可能被聊天软件截断），请让发送方重新分享完整链接。";
      return null;
    }
  }

  function readCompressedShareFromHash() {
    const match = window.location.hash.match(/(?:^#|&)zplan=([^&]+)/);
    return match ? match[1] : "";
  }

  async function decodeCompressedShare(encoded) {
    if (!("DecompressionStream" in window)) {
      sharedPlanFailed =
        "当前浏览器版本过旧，打不开压缩的分享链接，请升级浏览器后重试。";
      return null;
    }
    try {
      const stream = new Blob([base64UrlToBytes(encoded)])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      const text = await new Response(stream).text();
      const shared = normalizeSharedPayload(JSON.parse(text));
      if (!shared) {
        throw new Error("invalid shared payload");
      }
      return shared;
    } catch {
      sharedPlanFailed =
        "分享链接不完整（可能被聊天软件截断），请让发送方重新分享完整链接。";
      return null;
    }
  }

  async function encodeSharedPayload(json) {
    if ("CompressionStream" in window) {
      const stream = new Blob([new TextEncoder().encode(json)])
        .stream()
        .pipeThrough(new CompressionStream("gzip"));
      const buffer = await new Response(stream).arrayBuffer();
      return `zplan=${bytesToBase64Url(new Uint8Array(buffer))}`;
    }
    return `plan=${encodeBase64Url(json)}`;
  }

  function packManualList(list) {
    return list.map((item, index) => [
      String(item.name || ""),
      item.boxNo ? String(item.boxNo) : "",
      item.shape === "cylinder" ? 1 : 0,
      item.cylinderAxis === "width" ? 1 : item.cylinderAxis === "height" ? 2 : 0,
      numberValue(item.diameter, 0),
      numberValue(item.cylinderLength, 0),
      numberValue(item.length, 0),
      numberValue(item.width, 0),
      numberValue(item.height, 0),
      numberValue(item.baseHeight, 0),
      numberValue(item.x, 0),
      numberValue(item.y, 0),
      numberValue(item.z, 0),
      numberValue(item.dx, 0),
      numberValue(item.dy, 0),
      numberValue(item.dz, 0),
      numberValue(item.weight, 0),
      Math.round(numberValue(item.colorIndex, index)),
      item.source === "plan" ? 1 : 0,
    ]);
  }

  function unpackManualList(packed) {
    if (!Array.isArray(packed)) {
      return [];
    }
    return packed
      .filter((row) => Array.isArray(row) && row.length >= 19)
      .map((row, index) => {
        const item = {
          id: `plan-shared-${index}`,
          itemId: `shared-${index}`,
          name: String(row[0] || ""),
          shape: row[2] === 1 ? "cylinder" : "box",
          cylinderAxis: row[3] === 1 ? "width" : row[3] === 2 ? "height" : "length",
          diameter: numberValue(row[4], 0),
          cylinderLength: numberValue(row[5], 0),
          length: numberValue(row[6], 0),
          width: numberValue(row[7], 0),
          height: numberValue(row[8], 0),
          baseHeight: numberValue(row[9], 0),
          baseIncluded: true,
          x: numberValue(row[10], 0),
          y: numberValue(row[11], 0),
          z: numberValue(row[12], 0),
          dx: numberValue(row[13], 0),
          dy: numberValue(row[14], 0),
          dz: numberValue(row[15], 0),
          weight: numberValue(row[16], 0),
          colorIndex: Math.round(numberValue(row[17], index)),
          manual: true,
        };
        if (row[1]) {
          item.boxNo = String(row[1]);
        }
        if (row[18] === 1) {
          item.source = "plan";
        }
        return item;
      });
  }

  function loadState() {
    const fallback = getDefaultState();
    const shared = readSharedPlan();
    if (shared) {
      return {
        ...fallback,
        ...shared,
        container: { ...fallback.container, ...shared.container },
        smallContainer: {
          ...DEFAULT_SMALL_CONTAINER,
          ...(shared.smallContainer || {}),
        },
        planMode: shared.planMode === "mix" ? "mix" : "single",
        mixBigCount: Math.max(1, Number(shared.mixBigCount) || 2),
        autoGroup: shared.autoGroup !== false,
        result: null,
      };
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || !Array.isArray(saved.rows) || !saved.rows.length) {
        return fallback;
      }
      const savedContainer = {
        ...fallback.container,
        ...saved.container,
      };
      if (CONTAINERS[savedContainer.id]) {
        // 只补齐新增字段，保留用户改过的承重、叠层和柜内尺寸
        Object.entries(CONTAINERS[savedContainer.id]).forEach(([key, value]) => {
          if (savedContainer[key] === undefined || savedContainer[key] === null) {
            savedContainer[key] = value;
          }
        });
      }
      // 旧版默认 100% 支撑，新规则默认 80%，把没单独改过的行迁移过来
      const savedRows =
        saved.supportDefaultVersion === 2
          ? saved.rows
          : saved.rows.map((row) =>
              numberValue(row && row.supportRequired, 1) === 1
                ? { ...row, supportRequired: 0.8 }
                : row
            );
      return {
        ...fallback,
        ...saved,
        rows: savedRows,
        container: savedContainer,
        smallContainer: {
          ...DEFAULT_SMALL_CONTAINER,
          ...saved.smallContainer,
        },
        planMode: saved.planMode === "mix" ? "mix" : "single",
        mixBigCount: Math.max(1, Number(saved.mixBigCount) || 2),
        autoGroup: saved.autoGroup !== false,
        showLabels: saved.showLabels === true,
        result: null,
        manualMode: false,
        manualByTab:
          saved.manualVersion === MANUAL_COPY_VERSION &&
          saved.manualByTab &&
          typeof saved.manualByTab === "object"
            ? saved.manualByTab
            : {},
        manualOverride:
          saved.manualOverride && typeof saved.manualOverride === "object"
            ? saved.manualOverride
            : {},
        extraTabs: Array.isArray(saved.extraTabs)
          ? saved.extraTabs.filter(
              (entry) =>
                entry &&
                entry.template &&
                Number(entry.template.width) > 0 &&
                Number(entry.template.length) > 0 &&
                Number(entry.template.height) > 0
            )
          : [],
      };
    } catch {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          rows: state.rows,
          container: state.container,
          smallContainer: state.smallContainer,
          planMode: state.planMode,
          mixBigCount: state.mixBigCount,
          autoGroup: state.autoGroup,
          activeTab: state.activeTab,
          viewMode: state.viewMode,
          showLabels: state.showLabels === true,
          manualVersion: MANUAL_COPY_VERSION,
          manualByTab: state.manualByTab,
          manualOverride: state.manualOverride,
          extraTabs: state.extraTabs,
          supportDefaultVersion: 2,
        })
      );
    } catch {
      // Local storage can be unavailable in strict file:// contexts.
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function numberValue(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function formatInteger(value) {
    return new Intl.NumberFormat("zh-CN", {
      maximumFractionDigits: 0,
    }).format(value || 0);
  }

  function formatNumber(value, digits) {
    return new Intl.NumberFormat("zh-CN", {
      minimumFractionDigits: digits || 0,
      maximumFractionDigits: digits || 0,
    }).format(value || 0);
  }

  function percent(value) {
    return `${Math.round((value || 0) * 100)}%`;
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("visible");
    }, 2400);
  }

  function setContainerInputs() {
    elements.containerSelect.value = CONTAINERS[state.container.id]
      ? state.container.id
      : "custom";
    elements.containerWidth.value = state.container.width;
    elements.containerLength.value = state.container.length;
    elements.containerHeight.value = state.container.height;
    elements.containerPayload.value = state.container.payload;
    elements.longCargoWidthColumns.value =
      state.container.longCargoWidthColumns ?? 0;
    elements.longCargoLengthPositions.value =
      state.container.longCargoLengthPositions ?? 0;
    elements.longCargoMaxLayers.value =
      state.container.longCargoMaxLayers ?? 0;
    elements.longCargoAllowed.checked =
      state.container.longCargoAllowed !== false;
    elements.allowStacking.checked =
      state.container.allowStacking !== false;
    elements.defaultTopLoadKg.value = numberValue(
      state.container.defaultTopLoadKg,
      100
    );
    elements.planMode.value = state.planMode === "mix" ? "mix" : "single";
    elements.mixFields.hidden = state.planMode !== "mix";
    elements.mixBigCount.value = state.mixBigCount;
    elements.smallWidth.value = state.smallContainer.width;
    elements.smallLength.value = state.smallContainer.length;
    elements.smallHeight.value = state.smallContainer.height;
    elements.smallPayload.value = state.smallContainer.payload;
    elements.autoGroupInput.checked = state.autoGroup !== false;
    elements.containerState.textContent = state.planMode === "mix"
      ? "大柜 + 小柜"
      : state.container.id === "custom"
        ? "自定义"
        : state.container.name;
  }

  function renderCargoRows() {
    elements.cargoRows.innerHTML = state.rows
      .map((row, index) => {
        const color = COLORS[index % COLORS.length];
        const isCylinder = row.packageType === "cylinder";
        const hasWoodenBase = ["wooden", "pallet"].includes(
          row.packageType
        );
        const dimensions = isCylinder
          ? `
              <div class="dimension-input">
                <input type="number" min="1" step="0.1" value="${numberValue(row.diameter, "")}" data-field="diameter" aria-label="圆柱直径" />
                <span>直径</span>
              </div>
              <div class="dimension-input">
                <input type="number" min="1" step="1" value="${numberValue(row.cylinderLength, "")}" data-field="cylinderLength" aria-label="圆柱长度" />
                <span>长度</span>
              </div>
              <div class="dimension-input">
                <input type="number" min="0" step="0.01" value="${numberValue(row.weight, "")}" data-field="weight" aria-label="单件重量" />
                <span>kg</span>
              </div>
              <div class="dimension-input dimension-select">
                <select data-field="cylinderAxis" aria-label="圆柱轴向">
                  <option value="length" ${row.cylinderAxis === "length" ? "selected" : ""}>沿柜长</option>
                  <option value="width" ${row.cylinderAxis === "width" ? "selected" : ""}>沿柜宽</option>
                  <option value="height" ${row.cylinderAxis === "height" ? "selected" : ""}>竖放</option>
                </select>
              </div>
            `
          : `
              <div class="dimension-input">
                <input type="number" min="1" step="1" value="${numberValue(row.length, "")}" data-field="length" aria-label="包装长" />
                <span>长</span>
              </div>
              <div class="dimension-input">
                <input type="number" min="1" step="1" value="${numberValue(row.width, "")}" data-field="width" aria-label="包装宽" />
                <span>宽</span>
              </div>
              <div class="dimension-input">
                <input type="number" min="1" step="1" value="${numberValue(row.height, "")}" data-field="height" aria-label="包装高" />
                <span>高</span>
              </div>
              <div class="dimension-input">
                <input type="number" min="0" step="0.01" value="${numberValue(row.weight, "")}" data-field="weight" aria-label="单件重量" />
                <span>kg</span>
              </div>
            `;
        return `
          <article class="cargo-row" data-index="${index}" data-package-type="${row.packageType || "carton"}" style="--row-color:${color}">
            <div class="cargo-row-head">
              <div class="cargo-index">
                <i class="color-dot" style="background:${color}"></i>
                <strong>${escapeHtml(rowBoxLabel(row) || row.name || `货物 ${index + 1}`)}</strong>
              </div>
              <button class="remove-row" type="button" data-action="remove" title="删除该项" aria-label="删除第 ${index + 1} 项货物">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" />
                </svg>
              </button>
            </div>
            <div class="cargo-grid">
              <div class="cargo-name-grid">
                <label class="field field-name">
                  <span>货号 / 名称</span>
                  <input type="text" value="${escapeHtml(row.name)}" data-field="name" aria-label="货号或名称" />
                </label>
                <label class="field field-package-type">
                  <span>包装类型</span>
                  <select data-field="packageType" aria-label="包装类型">
                    <option value="carton" ${row.packageType === "carton" ? "selected" : ""}>纸箱</option>
                    <option value="wooden" ${row.packageType === "wooden" ? "selected" : ""}>木箱</option>
                    <option value="bundle" ${row.packageType === "bundle" ? "selected" : ""}>捆包</option>
                    <option value="pallet" ${row.packageType === "pallet" ? "selected" : ""}>托盘</option>
                    <option value="cylinder" ${row.packageType === "cylinder" ? "selected" : ""}>圆柱 / 圆管</option>
                    <option value="irregular" ${row.packageType === "irregular" ? "selected" : ""}>异形 / 其他</option>
                  </select>
                </label>
              </div>
              <label class="field field-dimensions">
                <span>${isCylinder ? "圆柱直径 / 长度" : "包装外尺寸"} <em>mm</em></span>
                <div class="dimension-inputs">
                  ${dimensions}
                </div>
              </label>
              <div class="field field-flags">
                <label class="mini-field">
                  <span>数量 / 件</span>
                  <input class="mini-input" type="number" min="1" step="1" value="${numberValue(row.quantity, "")}" data-field="quantity" aria-label="包装数量" />
                </label>
                <label class="mini-field">
                  <span>安全余量 / 边</span>
                  <input class="mini-input" type="number" min="0" step="1" value="${numberValue(row.clearance, 0)}" data-field="clearance" aria-label="单边安全余量" />
                </label>
                ${
                  isCylinder
                    ? ""
                    : `
                      <label class="mini-field">
                        <span>旋转规则</span>
                        <select data-field="rotation" aria-label="旋转规则">
                          <option value="all" ${row.rotation === "all" ? "selected" : ""}>可全向翻转</option>
                          <option value="upright" ${row.rotation === "upright" ? "selected" : ""}>只可水平旋转</option>
                          <option value="fixed" ${row.rotation === "fixed" ? "selected" : ""}>不可旋转</option>
                        </select>
                      </label>
                    `
                }
                <label class="stack-toggle mini-field">
                  <input type="checkbox" data-field="stackable" ${row.stackable !== false ? "checked" : ""} />
                  <span>允许上方叠放货物</span>
                </label>
                <label class="mini-field">
                  <span>顶部可承重 kg</span>
                  <input class="mini-input" type="number" min="0" step="1" value="${numberValue(row.topLoadKg, 0)}" data-field="topLoadKg" aria-label="顶部最大承重" />
                </label>
                ${
                  hasWoodenBase
                    ? `
                      <label class="mini-field">
                        <span>底座高度 mm</span>
                        <input class="mini-input" type="number" min="0" step="1" value="${numberValue(row.baseHeight, 100)}" data-field="baseHeight" aria-label="木箱底座高度" />
                      </label>
                      <label class="stack-toggle mini-field">
                        <input type="checkbox" data-field="dimensionsIncludeBase" ${row.dimensionsIncludeBase !== false ? "checked" : ""} />
                        <span>录入总高已含底座</span>
                      </label>
                    `
                    : ""
                }
                <label class="mini-field">
                  <span>底部支撑要求</span>
                  <select data-field="supportRequired" aria-label="底部支撑要求">
                    <option value="1" ${numberValue(row.supportRequired, 0.8) === 1 ? "selected" : ""}>必须完全支撑</option>
                    <option value="0.9" ${numberValue(row.supportRequired, 0.8) === 0.9 ? "selected" : ""}>至少 90%</option>
                    <option value="0.8" ${numberValue(row.supportRequired, 0.8) === 0.8 ? "selected" : ""}>至少 80%（默认）</option>
                    <option value="0.7" ${numberValue(row.supportRequired, 0.8) === 0.7 ? "selected" : ""}>至少 70%</option>
                    <option value="0.5" ${numberValue(row.supportRequired, 0.8) === 0.5 ? "selected" : ""}>至少 50%</option>
                  </select>
                </label>
                <label class="stack-toggle mini-field" style="grid-column:1 / -1">
                  <input type="checkbox" data-field="onlyBottom" ${row.onlyBottom ? "checked" : ""} />
                  <span>此包装只允许放在柜底</span>
                </label>
                <label class="stack-toggle mini-field" style="grid-column:1 / -1">
                  <input type="checkbox" data-field="onlyTop" ${row.onlyTop ? "checked" : ""} />
                  <span>此包装必须放在其他包装上方</span>
                </label>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    elements.cargoCount.textContent = `${state.rows.length} 项`;
    renderManualCargoOptions();
    updateEstimate();
  }

  function updateEstimate() {
    const quantity = state.rows.reduce(
      (sum, row) => sum + Math.max(0, numberValue(row.quantity, 0)),
      0
    );
    const cbm = state.rows.reduce((sum, row) => {
      const cartonCbm =
        row.packageType === "cylinder"
          ? (Math.PI *
              (numberValue(row.diameter, 0) / 2) ** 2 *
              numberValue(row.cylinderLength, 0)) /
            1000000000
          : (numberValue(row.length, 0) *
              numberValue(row.width, 0) *
              (numberValue(row.height, 0) +
                (row.dimensionsIncludeBase === false
                  ? numberValue(row.baseHeight, 0)
                  : 0))) /
            1000000000;
      return sum + cartonCbm * Math.max(0, numberValue(row.quantity, 0));
    }, 0);
    elements.cargoEstimate.textContent = `${formatInteger(quantity)} 件 / ${formatNumber(
      cbm,
      3
    )} CBM`;
  }

  function handleCargoInput(event) {
    const input = event.target.closest("[data-field]");
    const rowElement = event.target.closest(".cargo-row");
    if (!input || !rowElement) {
      return;
    }

    const index = Number(rowElement.dataset.index);
    const field = input.dataset.field;
    const row = state.rows[index];
    if (!row) {
      return;
    }

    if (["onlyBottom", "onlyTop", "dimensionsIncludeBase", "stackable"].includes(field)) {
      row[field] = input.checked;
      if (input.checked && ["onlyBottom", "onlyTop"].includes(field)) {
        const opposite = field === "onlyTop" ? "onlyBottom" : "onlyTop";
        row[opposite] = false;
        rowElement.querySelector(`[data-field="${opposite}"]`).checked = false;
      }
      if (field === "stackable") {
        saveState();
        return;
      }
    } else if (
      [
        "length",
        "width",
        "height",
        "diameter",
        "cylinderLength",
        "clearance",
        "baseHeight",
        "weight",
        "topLoadKg",
        "quantity",
        "supportRequired",
      ].includes(field)
    ) {
      row[field] = input.value;
    } else {
      row[field] = input.value;
    }

    if (field === "name") {
      const heading = rowElement.querySelector(".cargo-index strong");
      if (heading) {
        heading.textContent = row.name || `货物 ${index + 1}`;
      }
    }

    if (field === "packageType") {
      const previous = rowElement.dataset.packageType || row.packageType;
      if (row.packageType === "cylinder") {
        const width = numberValue(row.width, 0);
        const height = numberValue(row.height, 0);
        const length = numberValue(row.length, 0);
        // Derive from this row's box size, not stale diameter defaults.
        row.diameter = Math.max(1, Math.min(width || height || 400, height || width || 400));
        row.cylinderLength = Math.max(1, length || width || height || 400);
      } else if (previous === "cylinder") {
        const diameter = Math.max(1, numberValue(row.diameter, 0) || 400);
        row.length = Math.max(1, numberValue(row.cylinderLength, 0) || diameter);
        row.width = diameter;
        row.height = diameter;
      }
      if (["wooden", "pallet"].includes(row.packageType)) {
        row.baseHeight = numberValue(row.baseHeight, 0) || 100;
        row.dimensionsIncludeBase =
          row.dimensionsIncludeBase !== false;
      } else {
        row.baseHeight = 0;
      }
      renderCargoRows();
      invalidateManualCopies();
      saveState();
      if (state.manualMode) {
        setManualMode(false);
      }
      // Shapes changed: the saved plan (and any manual copy) is stale until recalculated.
      calculate();
      return;
    }

    updateEstimate();
    saveState();
  }

  function handleCargoClick(event) {
    const button = event.target.closest("[data-action='remove']");
    if (!button) {
      return;
    }
    const rowElement = event.target.closest(".cargo-row");
    const index = Number(rowElement.dataset.index);

    if (state.rows.length === 1) {
      showToast("至少保留一项货物；可直接修改现有数据。");
      return;
    }

    state.rows.splice(index, 1);
    renderCargoRows();
    saveState();
  }

  function addCargoRow() {
    const nextNumber = state.rows.length + 1;
    state.rows.push({
      id: createId(),
      ...DEFAULT_ROW,
      sku: `SKU-${String(nextNumber).padStart(3, "0")}`,
      name: `货物 ${nextNumber}`,
      quantity: 100,
    });
    renderCargoRows();
    saveState();
    const lastRow = elements.cargoRows.lastElementChild;
    if (lastRow) {
      lastRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const input = lastRow.querySelector("input[data-field='name']");
      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  function handleContainerSelect() {
    if (elements.containerSelect.value !== "custom") {
      state.container = { ...CONTAINERS[elements.containerSelect.value] };
      setContainerInputs();
      saveState();
    }
  }

  function matchContainerPreset(width, length, height, payload) {
    return Object.values(CONTAINERS).find(
      (preset) =>
        preset.width === width &&
        preset.length === length &&
        preset.height === height &&
        preset.payload === payload
    );
  }

  function handleContainerInput(event) {
    const width = numberValue(elements.containerWidth.value, 0);
    const length = numberValue(elements.containerLength.value, 0);
    const height = numberValue(elements.containerHeight.value, 0);
    const payload = numberValue(elements.containerPayload.value, 0);
    const preset = matchContainerPreset(width, length, height, payload);
    state.container = {
      ...state.container,
      id: preset ? preset.id : "custom",
      name: preset ? preset.name : "自定义",
      description: preset ? preset.description : "自定义柜型",
      width,
      length,
      height,
      payload,
      longCargoWidthColumns: numberValue(
        elements.longCargoWidthColumns.value,
        0
      ),
      longCargoLengthPositions: numberValue(
        elements.longCargoLengthPositions.value,
        0
      ),
      longCargoMaxLayers: numberValue(
        elements.longCargoMaxLayers.value,
        0
      ),
      longCargoAllowed: elements.longCargoAllowed.checked,
      allowStacking: elements.allowStacking.checked,
      defaultTopLoadKg: numberValue(elements.defaultTopLoadKg.value, 0),
    };
    elements.containerSelect.value = preset ? preset.id : "custom";
    elements.containerState.textContent =
      state.planMode === "mix"
        ? "大柜 + 小柜"
        : preset
          ? preset.name
          : "自定义";
    saveState();
  }

  function handlePlanModeChange() {
    state.planMode = elements.planMode.value === "mix" ? "mix" : "single";
    elements.mixFields.hidden = state.planMode !== "mix";
    elements.containerState.textContent =
      state.planMode === "mix"
        ? "大柜 + 小柜"
        : state.container.id === "custom"
          ? "自定义"
          : state.container.name;
    saveState();
  }

  function handleMixInput() {
    state.mixBigCount = Math.max(
      1,
      Math.min(6, Math.floor(numberValue(elements.mixBigCount.value, 2)))
    );
    state.autoGroup = elements.autoGroupInput.checked;
    state.smallContainer = {
      ...state.smallContainer,
      width: Math.max(1, numberValue(elements.smallWidth.value, 0)),
      length: Math.max(1, numberValue(elements.smallLength.value, 0)),
      height: Math.max(1, numberValue(elements.smallHeight.value, 0)),
      payload: Math.max(0, numberValue(elements.smallPayload.value, 0)),
    };
    saveState();
  }

  function sequenceContainers() {
    const bigCount = Math.max(
      1,
      Math.min(6, Math.floor(numberValue(state.mixBigCount, 2)))
    );
    return [
      ...Array.from({ length: bigCount }, (_, index) => ({
        ...state.container,
        label: `大柜${index + 1}`,
      })),
      {
        ...state.smallContainer,
        label: "小柜1",
        defaultTopLoadKg:
          state.smallContainer.defaultTopLoadKg ??
          state.container.defaultTopLoadKg,
      },
    ];
  }

  function collectRows() {
    return state.rows.map((row, index) => ({
      id: row.id || `row-${index + 1}`,
      sku: row.sku || "",
      name: row.name || `货物 ${index + 1}`,
      packageType: row.packageType || "carton",
      shape: row.packageType === "cylinder" ? "cylinder" : "box",
      length: numberValue(row.length, 0),
      width: numberValue(row.width, 0),
      height: numberValue(row.height, 0),
      diameter: numberValue(row.diameter, 0),
      cylinderLength: numberValue(row.cylinderLength, 0),
      cylinderAxis: row.cylinderAxis || "length",
      clearance: numberValue(row.clearance, 0),
      baseHeight: numberValue(row.baseHeight, 0),
      dimensionsIncludeBase: row.dimensionsIncludeBase !== false,
      weight: numberValue(row.weight, 0),
      topLoadKg: numberValue(row.topLoadKg, 0),
      stackable: row.stackable !== false,
      supportRequired: numberValue(row.supportRequired, 0.8),
      onlyBottom: Boolean(row.onlyBottom),
      onlyTop: Boolean(row.onlyTop),
      quantity: numberValue(row.quantity, 0),
      rotation: row.rotation || "all",
      colorIndex: index % COLORS.length,
    }));
  }

  function applyBoxNumbers(result) {
    if (!result || !result.ok) {
      return;
    }
    const rowsById = new Map();
    state.rows.forEach((row, index) => {
      rowsById.set(row.id || `row-${index + 1}`, row);
    });
    const cursors = new Map();
    result.containers.forEach((container) => {
      (container.placements || []).forEach((placement) => {
        const row = rowsById.get(placement.itemId);
        if (!row) {
          return;
        }
        const piece = cursors.get(placement.itemId) || 0;
        cursors.set(placement.itemId, piece + 1);
        if (Array.isArray(row.boxNos) && row.boxNos[piece]) {
          placement.boxNo = row.boxNos[piece];
        } else if (row.boxNoStart !== undefined && row.boxNoStart !== null) {
          placement.boxNo = formatBoxNo(
            {
              prefix: row.boxNoPrefix || "",
              start: row.boxNoStart,
              suffix: row.boxNoSuffix || "",
              width: Number(row.boxNoWidth) || 0,
            },
            piece
          );
        }
      });
    });
  }

  function calculate(options = {}) {
    if (options.preserveExtras !== true) {
      state.extraTabs = [];
    }
    const rows = collectRows();
    let result;
    if (state.planMode === "mix") {
      result = planLoadSequence(rows, sequenceContainers(), {
        autoGroup: state.autoGroup !== false,
        laneClearance: 100,
      });
      if (result.containers.length) {
        padEmptySequenceContainers(result);
        const missing = (result.unloaded || []).reduce(
          (sum, entry) => sum + (Number(entry.count) || 0),
          0
        );
        if (!result.ok && missing) {
          result.partial = true;
          result.unloadedCount = missing;
          result.ok = true;
        }
      }
    } else {
      result = planLoad(rows, state.container);
    }
    appendExtraContainers(result);
    applyBoxNumbers(result);
    state.result = result;
    state.activeTab = 0;
    manualHistory.length = 0;
    updateUndoButton();
    saveState();

    if (!result.ok) {
      renderError(result);
      return;
    }

    renderResult(result);
    if (result.partial) {
      showToast(
        `混装柜数不够：已装入 ${result.totals.units} 件，还有 ${result.unloadedCount} 件未装，可补柜或改单一柜型。`
      );
      return;
    }
    showToast(
      result.sequence
        ? `${result.totals.containers} 个柜混装完成，全部货物已分配。`
        : `${result.totals.containers} 个${result.container.name}可装载全部货物。`
    );
  }

  function emptyResultContainer(template, label, index, extraId) {
    return {
      index,
      label,
      container: template,
      placements: [],
      summary: [],
      weight: 0,
      volume: 0,
      cbm: 0,
      volumeUtilization: 0,
      weightUtilization: 0,
      strategy: "empty",
      empty: true,
      ...(extraId ? { extraId } : {}),
    };
  }

  function padEmptySequenceContainers(result) {
    if (!result.sequence) {
      return;
    }
    const existing = new Set(result.containers.map((container) => container.label));
    sequenceContainers().forEach((template, index) => {
      const label = template.label || `第 ${index + 1} 柜`;
      if (!existing.has(label)) {
        result.containers.push(
          emptyResultContainer(template, label, result.containers.length + 1)
        );
      }
    });
  }

  function appendExtraContainers(result) {
    if (!result || !result.ok || !Array.isArray(state.extraTabs)) {
      return;
    }
    state.extraTabs.forEach((entry) => {
      result.containers.push(
        emptyResultContainer(
          entry.template,
          entry.label,
          result.containers.length + 1,
          entry.id
        )
      );
    });
  }

  function showEmpty() {
    elements.emptyState.hidden = false;
    elements.resultContent.hidden = true;
    elements.resultError.hidden = true;
  }

  function renderError(result) {
    elements.emptyState.hidden = true;
    elements.resultContent.hidden = true;
    elements.resultError.hidden = false;
    elements.resultError.innerHTML = `
      <strong>当前数据无法完成装载</strong>
      <ul>${result.errors.map((error) => `<li>${escapeHtml(error)}</li>`).join("")}</ul>
    `;
  }

  function containerViews() {
    if (!state.result || !state.result.ok) {
      return [];
    }
    return state.result.containers.map((container, index) => {
      const key = String(index);
      const list = Array.isArray(state.manualByTab[key])
        ? state.manualByTab[key]
        : null;
      const overridden = state.manualOverride[key] === true;
      const manualActive = overridden || (list && list.length > 0);
      const placements = manualActive
        ? list || []
        : container.placements || [];
      const template = container.container || state.result.container;
      const manual =
        manualActive &&
        (overridden ||
          manualPlanDiffers(list, container.placements || []));
      return {
        index,
        raw: container,
        label: container.label || `第 ${container.index} 柜`,
        template,
        manual,
        manualActive,
        placements,
        summary: manualActive
          ? summarizeManualPlacements(placements)
          : container.summary || [],
        ...measurePlacements(placements, template),
      };
    });
  }

  function manualPlanDiffers(list, plan) {
    if (list.length !== plan.length) {
      return true;
    }
    return list.some((item, index) => {
      const entry = plan[index];
      if (!entry || item.itemId !== entry.itemId) {
        return true;
      }
      return (
        Math.abs((Number(item.x) || 0) - (Number(entry.x) || 0)) > 0.5 ||
        Math.abs((Number(item.y) || 0) - (Number(entry.y) || 0)) > 0.5 ||
        Math.abs((Number(item.z) || 0) - (Number(entry.z) || 0)) > 0.5 ||
        Math.abs((Number(item.dx) || 0) - (Number(entry.dx) || 0)) > 0.5 ||
        Math.abs((Number(item.dy) || 0) - (Number(entry.dy) || 0)) > 0.5 ||
        Math.abs((Number(item.dz) || 0) - (Number(entry.dz) || 0)) > 0.5
      );
    });
  }

  function dimStat(used, capacity, tolerance) {
    return {
      used,
      capacity,
      rate: capacity ? used / capacity : 0,
      over: capacity > 0 && used > capacity + (tolerance || 0.5),
    };
  }

  function measurePlacements(placements, template) {
    const length = Math.max(0, Number(template && template.length) || 0);
    const width = Math.max(0, Number(template && template.width) || 0);
    const height = Math.max(0, Number(template && template.height) || 0);
    const payload = Math.max(0, Number(template && template.payload) || 0);
    let volume = 0;
    let weight = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = 0;
    let maxY = 0;
    let maxTop = 0;
    placements.forEach((entry) => {
      const dx = Math.max(0, Number(entry.dx) || 0);
      const dy = Math.max(0, Number(entry.dy) || 0);
      const dz = Math.max(0, Number(entry.dz) || 0);
      const x = Number(entry.x) || 0;
      const y = Number(entry.y) || 0;
      const z = Number(entry.z) || 0;
      volume += dx * dy * dz;
      weight += Number(entry.weight) || 0;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + dx);
      maxY = Math.max(maxY, y + dy);
      maxTop = Math.max(maxTop, z + dz);
    });
    const units = placements.length;
    const usedLength = units ? Math.max(0, maxY - minY) : 0;
    const usedWidth = units ? Math.max(0, maxX - minX) : 0;
    const containerVolume = length * width * height;
    return {
      units,
      volume,
      cbm: volume / 1e9,
      weight,
      volumeUtilization: containerVolume ? volume / containerVolume : 0,
      weightUtilization: payload ? weight / payload : 0,
      dimensions: {
        length: dimStat(usedLength, length, 0.5),
        width: dimStat(usedWidth, width, 0.5),
        height: dimStat(units ? maxTop : 0, height, 0.5),
        footprint: dimStat(
          (usedLength * usedWidth) / 1e6,
          (length * width) / 1e6,
          0.01
        ),
      },
    };
  }

  function summarizeManualPlacements(placements) {
    const byKey = new Map();
    placements.forEach((placement) => {
      const item = itemById(placement.itemId);
      const name =
        placement.name || (item && item.name) || "手动货物";
      const key = `${placement.itemId || "manual"}|${name}`;
      let entry = byKey.get(key);
      if (!entry) {
        entry = {
          itemId: placement.itemId || key,
          name,
          sku: placement.sku || (item && item.sku) || "",
          colorIndex:
            placement.colorIndex !== undefined
              ? Number(placement.colorIndex)
              : item
              ? item.colorIndex
              : 0,
          count: 0,
          volume: 0,
          weight: 0,
          dims: new Set(),
          floorCount: 0,
          supports: new Set(),
          boxNos: [],
        };
        byKey.set(key, entry);
      }
      const dx = Math.max(0, Number(placement.dx) || 0);
      const dy = Math.max(0, Number(placement.dy) || 0);
      const dz = Math.max(0, Number(placement.dz) || 0);
      entry.count += 1;
      entry.volume += dx * dy * dz;
      entry.weight += Number(placement.weight) || 0;
      entry.dims.add(`${dx} × ${dy} × ${dz} mm`);
      if ((Number(placement.z) || 0) <= 0.01) {
        entry.floorCount += 1;
      } else {
        entry.supports.add(placement.supportDescription || "手动叠放");
      }
      if (placement.boxNo) {
        entry.boxNos.push(String(placement.boxNo));
      }
    });
    return Array.from(byKey.values()).map((entry) => {
      const supports = Array.from(entry.supports);
      let supportDescription = "柜底";
      if (entry.floorCount === 0) {
        supportDescription = supports[0] || "手动叠放";
      } else if (entry.floorCount < entry.count) {
        supportDescription = `柜底 ${entry.floorCount} 件 / 其余叠放`;
      }
      return {
        itemId: entry.itemId,
        name: entry.name,
        sku: entry.sku,
        colorIndex: entry.colorIndex,
        count: entry.count,
        cbm: entry.volume / 1e9,
        weight: entry.weight,
        orientation:
          entry.dims.size === 1
            ? Array.from(entry.dims)[0]
            : `${entry.dims.size} 种摆法`,
        supportDescription,
        boxNos: entry.boxNos,
      };
    });
  }

  function displayTotals(views) {
    const occupied = views.filter((view) => view.units > 0);
    const volume = occupied.reduce((sum, view) => sum + view.volume, 0);
    const weight = occupied.reduce((sum, view) => sum + view.weight, 0);
    const units = occupied.reduce((sum, view) => sum + view.units, 0);
    const containerVolume = occupied.reduce(
      (sum, view) =>
        sum +
        (Number(view.template.width) || 0) *
          (Number(view.template.length) || 0) *
          (Number(view.template.height) || 0),
      0
    );
    const payload = occupied.reduce(
      (sum, view) => sum + (Number(view.template.payload) || 0),
      0
    );
    return {
      containers: occupied.length,
      emptyContainers: views.length - occupied.length,
      units,
      volume,
      cbm: volume / 1e9,
      weight,
      volumeUtilization: containerVolume ? volume / containerVolume : 0,
      weightUtilization: payload ? weight / payload : 0,
      manual: views.some((view) => view.manual),
      itemCount: new Set(
        occupied.flatMap((view) =>
          view.placements.map(
            (entry) => `${entry.itemId || "manual"}|${entry.name || ""}`
          )
        )
      ).size,
    };
  }

  function isLowLoad(view) {
    if (!view.units) {
      return false;
    }
    const rates = [
      view.volumeUtilization,
      view.weightUtilization,
      view.dimensions.length.rate,
      view.dimensions.width.rate,
      view.dimensions.height.rate,
    ];
    return Math.max(...rates) < 0.3;
  }

  function updateResultHeader(views) {
    const totals = displayTotals(views);
    if (!totals.units) {
      elements.resultTitle.textContent = "当前方案没有已装货物";
    } else if (state.result.sequence) {
      elements.resultTitle.textContent = `${totals.containers} 个柜混装结果${
        totals.manual ? " · 手动" : ""
      }`;
    } else if (totals.containers > 1) {
      elements.resultTitle.textContent = `${totals.containers} 个 ${
        state.result.container.name
      } 装柜结果${totals.manual ? " · 手动" : ""}`;
    } else {
      elements.resultTitle.textContent = `${
        state.result.container.name
      } 装柜结果${totals.manual ? " · 手动" : ""}`;
    }
    elements.resultBadge.textContent = `${
      totals.manual ? "手动 · " : ""
    }平均容积率 ${percent(totals.volumeUtilization)}`;
    elements.metricContainers.textContent = formatInteger(totals.containers);
    elements.metricContainersHint.textContent = state.result.partial
      ? `${formatInteger(state.result.unloadedCount || 0)} 件未装载 · 可手动补柜`
      : totals.emptyContainers
      ? `${
          totals.containers ? "另 " : ""
        }${totals.emptyContainers} 个空柜未计入`
      : totals.manual
      ? "已按手动摆放统计"
      : "全部货物已分配";
    elements.metricUnits.textContent = formatInteger(totals.units);
    elements.metricUnitsHint.textContent = `${totals.itemCount} 项货物${
      totals.manual ? " · 手动方案" : ""
    }`;
    elements.metricVolume.innerHTML = `${formatNumber(
      totals.cbm,
      3
    )} <em>CBM</em>`;
    elements.metricVolumeHint.textContent = `平均容积率 ${percent(
      totals.volumeUtilization
    )}`;
    elements.volumeProgress.style.width = `${Math.min(
      100,
      totals.volumeUtilization * 100
    )}%`;
    elements.metricWeight.innerHTML = `${formatInteger(
      totals.weight
    )} <em>kg</em>`;
    elements.metricWeightHint.textContent = `平均载重率 ${percent(
      totals.weightUtilization
    )}`;
    elements.weightProgress.style.width = `${Math.min(
      100,
      totals.weightUtilization * 100
    )}%`;
  }

  function updateContainerTabs(views) {
    elements.containerTabs.innerHTML = views
      .map((view, index) => {
        const active = index === state.activeTab;
        const meta = view.units
          ? `${view.units} 件 · ${percent(view.volumeUtilization)}`
          : "空柜";
        const low = view.units > 0 && isLowLoad(view) ? " is-low" : "";
        const empty = view.units ? "" : " is-empty";
        return `
          <button class="result-tab${
            active ? " active" : ""
          }${low}${empty}" type="button" data-tab="${index}" role="tab" aria-selected="${active}">
            <span class="result-tab-label">${escapeHtml(view.label)}</span>
            <span class="result-tab-meta">${escapeHtml(meta)}</span>
          </button>
        `;
      })
      .join("");
  }

  function itemById(itemId) {
    return state.result.items.find((item) => item.id === itemId);
  }

  function boxRangeFromPlacements(placements, itemId) {
    return boxRangeFromLabels(
      (placements || [])
        .filter((placement) => placement.itemId === itemId && placement.boxNo)
        .map((placement) => placement.boxNo)
    );
  }

  function boxRangeFromLabels(labels) {
    if (!labels.length) {
      return "";
    }
    return labels.length === 1
      ? labels[0]
      : `${labels[0]} ~ ${labels[labels.length - 1]}`;
  }

  function entryColor(entry) {
    const item = itemById(entry.itemId);
    const index =
      entry.colorIndex !== undefined && entry.colorIndex !== null
        ? Number(entry.colorIndex) || 0
        : item
        ? item.colorIndex
        : 0;
    return COLORS[
      ((index % COLORS.length) + COLORS.length) % COLORS.length
    ];
  }

  function entryBoxRange(view, entry) {
    if (Array.isArray(entry.boxNos) && entry.boxNos.length) {
      return boxRangeFromLabels(entry.boxNos);
    }
    return boxRangeFromPlacements(view.placements, entry.itemId);
  }

  function renderDimUsage(view) {
    const dimensions = view.dimensions;
    const rows = [
      ["长度", dimensions.length.used / 1000, dimensions.length.capacity / 1000, "m", dimensions.length],
      ["宽度", dimensions.width.used / 1000, dimensions.width.capacity / 1000, "m", dimensions.width],
      ["高度", dimensions.height.used / 1000, dimensions.height.capacity / 1000, "m", dimensions.height],
      ["占地", dimensions.footprint.used, dimensions.footprint.capacity, "m²", dimensions.footprint],
    ];
    elements.dimUsage.innerHTML = rows
      .map(([label, used, capacity, unit, stat]) => {
        const barWidth = Math.min(100, Math.max(0, stat.rate * 100));
        const value = stat.over
          ? `${formatNumber(used, 2)}/${formatNumber(
              capacity,
              2
            )}${unit} · 超出 ${formatNumber(used - capacity, 2)}`
          : `${formatNumber(used, 2)}/${formatNumber(
              capacity,
              2
            )}${unit} · ${percent(stat.rate)}`;
        const title = `${label}：已用 ${formatNumber(
          used,
          2
        )} ${unit}，容量 ${formatNumber(capacity, 2)} ${unit}，剩余 ${formatNumber(
          Math.max(0, capacity - used),
          2
        )} ${unit}`;
        return `
          <div class="dim-row${stat.over ? " over" : ""}" title="${title}">
            <span class="dim-label">${label}</span>
            <span class="dim-track"><i style="width:${barWidth}%"></i></span>
            <span class="dim-value">${value}</span>
          </div>
        `;
      })
      .join("");
  }

  function renderLoadAdvice(view, views) {
    let advice = "";
    let warn = false;
    if (!view.units) {
      advice = !view.manual
        ? "本柜没有货物。"
        : state.manualMode
        ? "本柜为空，不计入建议柜数。可从其他柜移入货物，或点「导入自动方案」恢复本柜自动摆放。"
        : "本柜为空，不计入建议柜数。进入手动微调后点「导入自动方案」，或点「开始计算」清空手动方案并重新自动排柜。";
    } else if (view.dimensions.height.over) {
      advice = `有货物高出柜顶 ${formatNumber(
        view.dimensions.height.used - view.dimensions.height.capacity,
        0
      )} mm（对调时可临时抬出），确认后请降回柜内。`;
      warn = true;
    } else if (
      views.filter((entry) => entry.units > 0).length > 1 &&
      isLowLoad(view)
    ) {
      advice = "本柜装载率偏低，可把货物移到其他柜合并，避免多订一个柜。";
      warn = true;
    }
    elements.loadAdvice.hidden = !advice;
    elements.loadAdvice.textContent = advice;
    elements.loadAdvice.classList.toggle("warn", warn);
  }

  function renderActiveStats(view, views) {
    const occupiedCount = views.filter((entry) => entry.units > 0).length;
    const emptyCount = views.length - occupiedCount;
    elements.visualTitle.textContent = view.label;
    elements.summaryTitle.textContent = view.units
      ? `${view.label}明细`
      : `${view.label}（空柜）`;
    elements.containerUnits.textContent = formatInteger(view.units);
    elements.containerVolumeRate.textContent = percent(
      view.volumeUtilization
    );
    elements.containerWeightRate.textContent = percent(
      view.weightUtilization
    );
    elements.detailScope.textContent = `${view.label} / ${occupiedCount} 个在用柜${
      emptyCount ? ` · ${emptyCount} 个空柜` : ""
    }`;
    renderDimUsage(view);
    renderLoadAdvice(view, views);

    if (!view.summary.length) {
      elements.containerLoadList.innerHTML = `<p class="load-list-empty">${
        view.manual ? "本柜手动物品已全部移出。" : "本柜没有货物。"
      }</p>`;
    } else {
      elements.containerLoadList.innerHTML = view.summary
        .map((entry) => {
          const color = entryColor(entry);
          return `
          <div class="load-list-item">
            <i class="color-dot" style="background:${color}"></i>
            <div class="load-list-copy">
              <strong>${escapeHtml(
                entryBoxRange(view, entry) || entry.name
              )}</strong>
              <span>${escapeHtml(entry.orientation)} · ${escapeHtml(
            entry.supportDescription
          )}</span>
            </div>
            <div class="load-list-count">
              <strong>${formatInteger(entry.count)} 件</strong>
              <span>${formatNumber(entry.cbm, 3)} CBM</span>
            </div>
          </div>
        `;
        })
        .join("");
    }

    if (!view.summary.length) {
      elements.loadTableBody.innerHTML = `
        <tr><td class="empty-cell" colspan="8">${
          view.manual
            ? "本柜为空，未计入建议柜数。"
            : "本柜暂无货物。"
        }</td></tr>
      `;
    } else {
      elements.loadTableBody.innerHTML = view.summary
        .map((entry) => {
          const color = entryColor(entry);
          return `
          <tr>
            <td>${escapeHtml(view.label)}</td>
            <td>
              <div class="table-name">
                <i class="color-dot" style="background:${color}"></i>
                <div>
                  <strong>${escapeHtml(entry.name)}</strong>
                  <span>${escapeHtml(entry.sku || "未填写货号")}</span>
                </div>
              </div>
            </td>
            <td>${formatInteger(entry.count)}</td>
            <td>${escapeHtml(entryBoxRange(view, entry))}</td>
            <td>${escapeHtml(entry.orientation)}</td>
            <td>${escapeHtml(entry.supportDescription)}</td>
            <td>${formatNumber(entry.cbm, 3)} CBM</td>
            <td>${formatNumber(entry.weight, 1)} kg</td>
          </tr>
        `;
        })
        .join("");
    }
  }

  function refreshResultDisplay() {
    if (!state.result || !state.result.ok) {
      return;
    }
    const views = containerViews();
    updateResultHeader(views);
    updateContainerTabs(views);
    const view = views[state.activeTab];
    if (view) {
      renderActiveStats(view, views);
    }
  }

  // 分享方案里的手动摆放是发送方最终方案，自动重算多出的柜不能显示
  function trimSharedResultToManualPlan() {
    const result = state.result;
    if (!result || !result.ok) {
      return;
    }
    const keys = new Set();
    Object.entries(state.manualByTab || {}).forEach(([key, list]) => {
      if (Array.isArray(list) && list.length) {
        keys.add(key);
      }
    });
    Object.entries(state.manualOverride || {}).forEach(([key, value]) => {
      if (value === true) {
        keys.add(key);
      }
    });
    if (!keys.size) {
      return;
    }
    const manualUnits = Object.values(state.manualByTab || {}).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );
    const totalUnits = state.rows.reduce(
      (sum, row) => sum + (Number(row.quantity) || 0),
      0
    );
    if (!totalUnits || manualUnits < totalUnits) {
      return;
    }
    if (result.containers.some((container) => container.extraId)) {
      return;
    }
    const keep =
      Math.max(...Array.from(keys, (key) => Number(key) || 0)) + 1;
    if (result.containers.length <= keep) {
      return;
    }
    result.containers = result.containers
      .slice(0, keep)
      .map((container, index) => ({ ...container, index: index + 1 }));
    if (state.activeTab >= keep) {
      state.activeTab = keep - 1;
    }
  }

  function renderResult(result) {
    elements.emptyState.hidden = true;
    elements.resultContent.hidden = false;
    const views = containerViews();
    updateResultHeader(views);
    updateContainerTabs(views);
    renderActiveContainer();
    if (result.partial) {
      const missing = Number(result.unloadedCount) || 0;
      elements.resultError.hidden = false;
      elements.resultError.innerHTML = `
        <strong>${
          result.sequence
            ? "固定柜数装不下：自动排布只分配了部分货物"
            : "当前柜数装不下全部货物"
        }</strong>
        <ul>
          <li>还有 ${formatInteger(missing)} 件货物未装入，下方只显示已装部分。</li>
          <li>可进入「手动微调」用「＋ 大柜 / ＋ 小柜」补柜，新柜会自动装入剩余货物；也可改用「单一柜型」自动追加同型柜。</li>
        </ul>
      `;
    } else {
      elements.resultError.hidden = true;
      elements.resultError.innerHTML = "";
    }
  }

  function rowBoxLabel(row) {
    if (!row) {
      return "";
    }
    if (Array.isArray(row.boxNos) && row.boxNos.length) {
      return row.boxNos.length === 1
        ? row.boxNos[0]
        : `${row.boxNos[0]} ~ ${row.boxNos[row.boxNos.length - 1]}`;
    }
    if (row.boxNoStart !== undefined && row.boxNoStart !== null) {
      const parts = {
        prefix: row.boxNoPrefix || "",
        start: row.boxNoStart,
        suffix: row.boxNoSuffix || "",
        width: Number(row.boxNoWidth) || 0,
      };
      const count = Math.max(1, Math.round(numberValue(row.quantity, 1)));
      const first = formatBoxNo(parts, 0);
      const last = count > 1 ? formatBoxNo(parts, count - 1) : first;
      return first === last ? first : `${first} ~ ${last}`;
    }
    return "";
  }

  function renderActiveContainer() {
    const result = state.result;
    if (!result || !result.ok || !result.containers.length) {
      return;
    }
    state.activeTab = Math.max(
      0,
      Math.min(result.containers.length - 1, state.activeTab)
    );
    const views = containerViews();
    const view = views[state.activeTab];
    if (!view) {
      return;
    }
    renderActiveStats(view, views);

    if (renderer) {
      renderer.setContainer(view.raw, view.template);
      if (ensureManualPlanLoaded()) {
        refreshResultDisplay();
      } else {
        syncManualScene();
        refreshManualPanel();
      }
      if (renderer.addArmed) {
        setManualAddArmed(false);
      }
    }
    saveState();
  }

  function handleTabClick(event) {
    const button = event.target.closest("[data-tab]");
    if (!button) {
      return;
    }
    state.activeTab = Number(button.dataset.tab);
    renderActiveContainer();
  }

  function activeContainer() {
    if (!state.result || !state.result.ok) {
      return null;
    }
    return state.result.containers[state.activeTab] || null;
  }

  function manualTemplate() {
    const container = activeContainer();
    if (!container) {
      return null;
    }
    return container.container || state.result.container;
  }

  function manualItems() {
    const key = String(state.activeTab);
    if (!Array.isArray(state.manualByTab[key])) {
      state.manualByTab[key] = [];
    }
    return state.manualByTab[key];
  }

  function isManualImported(list) {
    return list.some((item) => item.source === "plan");
  }

  let manualCargoPick = "";
  let manualCollapsed = false;

  function applyManualCollapsed() {
    elements.manualPanel.classList.toggle("collapsed", manualCollapsed);
    elements.manualCollapseButton.textContent = manualCollapsed ? "展开" : "收起";
    elements.manualCollapseButton.setAttribute(
      "aria-expanded",
      String(!manualCollapsed)
    );
    elements.manualCompact.hidden = !manualCollapsed;
  }

  function cargoPickRow() {
    if (manualCargoPick === "") {
      return null;
    }
    return state.rows[Number(manualCargoPick)] || null;
  }

  function rowCylinderSizes(row) {
    const axis = row.cylinderAxis || "length";
    const diameter =
      numberValue(row.diameter, 0) ||
      Math.min(
        numberValue(row.width, 0) || numberValue(row.length, 0) || 500,
        numberValue(row.height, 0) || numberValue(row.width, 0) || 500
      );
    const length =
      numberValue(row.cylinderLength, 0) ||
      (axis === "width"
        ? numberValue(row.length, 0)
        : axis === "height"
        ? numberValue(row.height, 0)
        : numberValue(row.length, 0)) ||
      diameter;
    return { diameter, length, axis };
  }

  function cargoInputDims(row) {
    if (row.packageType === "cylinder") {
      const sizes = rowCylinderSizes(row);
      return {
        dx: Math.round(sizes.length),
        dy: Math.round(sizes.diameter),
        dz: Math.round(sizes.diameter),
      };
    }
    return {
      dx: Math.round(numberValue(row.length, 0)) || 1200,
      dy: Math.round(numberValue(row.width, 0)) || 1000,
      dz: Math.round(numberValue(row.height, 0)) || 1000,
    };
  }

  function renderManualCargoOptions() {
    if (!elements.manualCargoSelect) {
      return;
    }
    const options = ['<option value="">自定义尺寸</option>'].concat(
      state.rows.map((row, index) => {
        const dims = cargoInputDims(row);
        const label = `${row.sku || "未编号"} ${row.name || `货物 ${index + 1}`} · ${dims.dx}×${dims.dy}×${dims.dz}`;
        return `<option value="${index}">${escapeHtml(label)}</option>`;
      })
    );
    elements.manualCargoSelect.innerHTML = options.join("");
    if (manualCargoPick !== "" && !state.rows[Number(manualCargoPick)]) {
      manualCargoPick = "";
    }
    elements.manualCargoSelect.value = manualCargoPick;
    if (manualCargoPick !== "" && state.rows[Number(manualCargoPick)]) {
      applyCargoPick();
    }
  }

  function applyCargoPick() {
    const row = cargoPickRow();
    if (!row) {
      return;
    }
    const dims = cargoInputDims(row);
    elements.manualLength.value = String(dims.dx);
    elements.manualWidth.value = String(dims.dy);
    elements.manualHeight.value = String(dims.dz);
    const weight = numberValue(row.weight, 0);
    if (weight > 0) {
      elements.manualWeight.value = String(Math.round(weight));
    }
    if (state.manualMode && renderer) {
      renderer.setManualDraft(manualBoxFromDraft(readManualDraft()));
    }
  }

  function manualBoxFromDraft(draft) {
    const cargo = cargoPickRow();
    if (!(cargo && cargo.packageType === "cylinder")) {
      return { dx: draft.dx, dy: draft.dy, dz: draft.dz, weight: draft.weight };
    }
    const axis = cargo.cylinderAxis || "length";
    const diameter = draft.dy || draft.dz || draft.dx;
    const length = draft.dx;
    let dims;
    if (axis === "height") {
      dims = { dx: diameter, dy: diameter, dz: length };
    } else if (axis === "width") {
      dims = { dx: length, dy: diameter, dz: diameter };
    } else {
      dims = { dx: diameter, dy: length, dz: diameter };
    }
    return {
      ...dims,
      weight: draft.weight,
      shape: "cylinder",
      diameter,
      cylinderLength: length,
      cylinderAxis: axis,
    };
  }

  let importReplaceAt = 0;

  function importReplaceArmed() {
    return Boolean(importReplaceAt) && Date.now() - importReplaceAt < 5000;
  }

  function snapshotManualState() {
    return {
      manualByTab: JSON.parse(JSON.stringify(state.manualByTab || {})),
      manualOverride: { ...(state.manualOverride || {}) },
      containers:
        state.result && Array.isArray(state.result.containers)
          ? JSON.parse(JSON.stringify(state.result.containers))
          : null,
      extraTabs: JSON.parse(JSON.stringify(state.extraTabs || [])),
      unloaded:
        state.result && Array.isArray(state.result.unloaded)
          ? JSON.parse(JSON.stringify(state.result.unloaded))
          : [],
      partial: Boolean(state.result && state.result.partial),
      unloadedCount: Number(state.result && state.result.unloadedCount) || 0,
      activeTab: state.activeTab,
    };
  }

  function pushManualHistory(snapshot) {
    const snap = snapshot || snapshotManualState();
    const last = manualHistory[manualHistory.length - 1];
    if (last && JSON.stringify(last) === JSON.stringify(snap)) {
      return;
    }
    manualHistory.push(snap);
    if (manualHistory.length > MANUAL_HISTORY_LIMIT) {
      manualHistory.shift();
    }
    updateUndoButton();
  }

  function updateUndoButton() {
    if (elements.manualUndoButton) {
      elements.manualUndoButton.disabled = !manualHistory.length;
    }
  }

  function undoManual() {
    if (!manualHistory.length) {
      showToast("没有可撤回的操作。");
      return;
    }
    const snap = manualHistory.pop();
    state.manualByTab = snap.manualByTab || {};
    state.manualOverride = snap.manualOverride || {};
    state.extraTabs = snap.extraTabs || [];
    if (state.result && Array.isArray(snap.containers)) {
      state.result.containers = snap.containers;
      state.result.containers.forEach((container, index) => {
        container.index = index + 1;
      });
      state.result.unloaded = snap.unloaded || [];
      state.result.partial = Boolean(snap.partial);
      state.result.unloadedCount = Number(snap.unloadedCount) || 0;
    }
    const count =
      state.result && Array.isArray(state.result.containers)
        ? state.result.containers.length
        : 0;
    state.activeTab = Math.max(
      0,
      Math.min(Number(snap.activeTab) || 0, Math.max(0, count - 1))
    );
    if (renderer) {
      renderer.selectManual(null);
    }
    skipAutoManualImport = true;
    if (state.result && state.result.ok) {
      renderResult(state.result);
    }
    skipAutoManualImport = false;
    updateUndoButton();
    saveState();
    showToast("已撤回上一步。");
  }

  function syncUnloadedState() {
    if (!state.result) {
      return;
    }
    const count = Array.isArray(state.result.unloaded)
      ? state.result.unloaded.reduce(
          (sum, entry) => sum + (Number(entry.count) || 0),
          0
        )
      : 0;
    state.result.unloadedCount = count;
    state.result.partial = count > 0;
  }

  function packUnloadedInto(template) {
    const result = state.result;
    if (!result || !Array.isArray(result.unloaded) || !result.unloaded.length) {
      return null;
    }
    const rowsById = new Map(collectRows().map((row) => [row.id, row]));
    const rowsBySku = new Map(
      [...rowsById.values()]
        .filter((row) => String(row.sku || "").trim())
        .map((row) => [String(row.sku).trim(), row])
    );
    const entryRow = new Map();
    const counts = new Map();
    result.unloaded.forEach((entry) => {
      const row =
        rowsById.get(entry.itemId) ||
        (entry.sku && rowsBySku.get(String(entry.sku).trim())) ||
        null;
      if (!row) {
        return;
      }
      entryRow.set(entry, row.id);
      counts.set(row.id, (counts.get(row.id) || 0) + (Number(entry.count) || 0));
    });
    const candidates = [...counts.entries()]
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => ({ ...rowsById.get(id), quantity }));
    if (!candidates.length) {
      return null;
    }
    const plan = planLoad(candidates, template);
    const packed = plan.containers[0];
    if (!packed || !packed.placements.length) {
      return null;
    }
    const packedCounts = new Map();
    packed.placements.forEach((placement) => {
      if (!placement.itemId) {
        return;
      }
      packedCounts.set(
        placement.itemId,
        (packedCounts.get(placement.itemId) || 0) + 1
      );
    });
    result.unloaded = result.unloaded
      .map((entry) => {
        const count = Number(entry.count) || 0;
        const rowId = entryRow.get(entry);
        const used = rowId
          ? Math.min(count, packedCounts.get(rowId) || 0)
          : 0;
        if (used > 0) {
          packedCounts.set(rowId, (packedCounts.get(rowId) || 0) - used);
        }
        return { ...entry, count: count - used };
      })
      .filter((entry) => (Number(entry.count) || 0) > 0);
    syncUnloadedState();
    return packed;
  }

  function restoreToUnloaded(placements) {
    if (!state.result || !Array.isArray(placements) || !placements.length) {
      return;
    }
    const list = Array.isArray(state.result.unloaded)
      ? state.result.unloaded
      : [];
    const counts = new Map();
    placements.forEach((placement) => {
      const id = placement.itemId;
      if (!id) {
        return;
      }
      const prev = counts.get(id);
      counts.set(id, {
        itemId: id,
        name: prev ? prev.name : placement.name || "",
        sku: prev ? prev.sku : placement.sku || "",
        count: (prev ? prev.count : 0) + 1,
      });
    });
    counts.forEach((entry, id) => {
      const existing = list.find((item) => item.itemId === id);
      if (existing) {
        existing.count = (Number(existing.count) || 0) + entry.count;
      } else {
        list.push(entry);
      }
    });
    state.result.unloaded = list;
    syncUnloadedState();
  }

  function addManualContainer(kind) {
    if (!state.manualMode) {
      showToast("先进入手动微调，再添加柜子。");
      return;
    }
    if (!state.result || !state.result.ok) {
      showToast("先完成一次装柜计算，再添加柜子。");
      return;
    }
    pushManualHistory();
    const base = kind === "small" ? state.smallContainer : state.container;
    const count = (state.extraTabs || []).filter(
      (entry) => entry.kind === kind
    ).length;
    const label =
      kind === "small" ? `增补小柜${count + 1}` : `增补大柜${count + 1}`;
    const template = {
      ...base,
      id: `${base.id || "custom"}-${kind}-${Date.now()}`,
      name: label,
    };
    if (kind === "small") {
      template.defaultTopLoadKg =
        template.defaultTopLoadKg ?? state.container.defaultTopLoadKg;
    }
    const entry = { id: `extra-${createId()}`, kind, label, template };
    state.extraTabs.push(entry);
    const index = state.result.containers.length;
    state.result.containers.push(
      emptyResultContainer(template, label, index + 1, entry.id)
    );
    const packed = packUnloadedInto(template);
    if (packed) {
      state.result.containers[index] = {
        ...packed,
        index: index + 1,
        label,
        container: template,
        extraId: entry.id,
      };
      state.manualByTab[String(index)] = packed.placements.map(
        (placement, position) => ({
          ...placement,
          id: `plan-${index}-${position}-${createId()}`,
          manual: true,
          source: "plan",
        })
      );
    } else {
      state.manualByTab[String(index)] = [];
    }
    delete state.manualOverride[String(index)];
    state.activeTab = index;
    skipAutoManualImport = true;
    renderResult(state.result);
    skipAutoManualImport = false;
    saveState();
    if (packed) {
      const loaded = packed.placements.length;
      const rest = Number(state.result.unloadedCount) || 0;
      showToast(
        `已新增「${label}」并装入 ${loaded} 件剩余货物${
          rest ? `，还有 ${rest} 件未装` : "，全部货物已装入"
        }。`
      );
    } else {
      const rest = Number(state.result.unloadedCount) || 0;
      showToast(
        rest
          ? `已新增「${label}」（空柜）：剩余 ${rest} 件装不下这个柜型，可试试「＋ 大柜」。`
          : `已新增「${label}」（空柜），已切换到该柜。`
      );
    }
  }

  function deleteManualContainer() {
    if (!state.manualMode) {
      showToast("先进入手动微调，再删除柜子。");
      return;
    }
    const containers = state.result && state.result.containers;
    if (!containers || containers.length <= 1) {
      showToast("至少保留一个柜子。");
      return;
    }
    const index = state.activeTab;
    const target = containers[index];
    if (!target) {
      return;
    }
    pushManualHistory();
    const view = containerViews()[index];
    const removedUnits = view ? view.units : 0;
    restoreToUnloaded(view ? view.placements : target.placements);
    const extraId = target.extraId;
    containers.splice(index, 1);
    containers.forEach((container, position) => {
      container.index = position + 1;
    });
    if (extraId) {
      state.extraTabs = (state.extraTabs || []).filter(
        (entry) => entry.id !== extraId
      );
    }
    const remap = (value) => (value > index ? value - 1 : value);
    const nextByTab = {};
    Object.entries(state.manualByTab || {}).forEach(([key, list]) => {
      const old = Number(key);
      if (!Number.isInteger(old) || old === index) {
        return;
      }
      nextByTab[String(remap(old))] = list;
    });
    state.manualByTab = nextByTab;
    const nextOverride = {};
    Object.entries(state.manualOverride || {}).forEach(([key, value]) => {
      const old = Number(key);
      if (value !== true || !Number.isInteger(old) || old === index) {
        return;
      }
      nextOverride[String(remap(old))] = true;
    });
    state.manualOverride = nextOverride;
    state.activeTab = Math.max(0, Math.min(index, containers.length - 1));
    if (renderer) {
      renderer.selectManual(null);
    }
    skipAutoManualImport = true;
    renderResult(state.result);
    skipAutoManualImport = false;
    saveState();
    showToast(
      `已删除「${target.label}」${
        removedUnits ? `，${removedUnits} 件货物回到未装载` : ""
      }，可点「撤回」恢复。`
    );
  }

  function invalidateManualCopies() {
    if (!Object.keys(state.manualByTab).length) {
      return;
    }
    state.manualByTab = {};
    state.manualOverride = {};
    importReplaceAt = 0;
    if (renderer) {
      renderer.selectManual(null);
      syncManualScene();
      refreshManualPanel();
    }
  }

  function ensureManualPlanLoaded() {
    if (skipAutoManualImport) {
      return false;
    }
    if (!state.manualMode || !renderer || manualItems().length) {
      return false;
    }
    if (state.manualOverride[String(state.activeTab)] === true) {
      return false;
    }
    const container = activeContainer();
    if (!container || !container.placements.length) {
      return false;
    }
    importPlanToManual();
    return true;
  }

  function syncManualScene() {
    if (!renderer) {
      return;
    }
    const list = manualItems();
    const overridden = state.manualOverride[String(state.activeTab)] === true;
    renderer.setPlanHidden(overridden || (list.length > 0 && isManualImported(list)));
    renderer.setManualPlacements(list);
  }

  function importPlanToManual() {
    const container = activeContainer();
    if (!container || !renderer) {
      return;
    }
    if (!state.manualMode) {
      showToast("先进入手动微调，再导入自动方案。");
      return;
    }
    const list = manualItems();
    if (list.length) {
      if (!importReplaceArmed()) {
        importReplaceAt = Date.now();
        refreshManualPanel();
        showToast(`再点一次「替换」，将用自动方案覆盖当前 ${list.length} 件手动货物。`);
        window.setTimeout(() => {
          if (!importReplaceArmed()) {
            importReplaceAt = 0;
            refreshManualPanel();
          }
        }, 5200);
        return;
      }
    }
    importReplaceAt = 0;
    const items = container.placements.map((placement, index) => ({
      ...placement,
      id: `plan-${index}-${createId()}`,
      manual: true,
      source: "plan",
    }));
    if (!items.length) {
      showToast("本柜没有可导入的自动摆放货物。");
      return;
    }
    const snap = snapshotManualState();
    state.manualByTab[String(state.activeTab)] = items;
    delete state.manualOverride[String(state.activeTab)];
    pushManualHistory(snap);
    syncManualScene();
    renderer.selectManual(items[0].id);
    refreshManualPanel();
    saveState();
    showToast(
      list.length
        ? `已用自动方案替换 ${list.length} 件手动货物（共 ${items.length} 件），已选中 1 件，点其他货物可切换。`
        : `已导入 ${items.length} 件自动方案，已选中 1 件，点其他货物可切换。`
    );
  }

  function readManualDraft() {
    const dx = Math.max(50, Math.round(numberValue(elements.manualLength.value, 1200)));
    const dy = Math.max(50, Math.round(numberValue(elements.manualWidth.value, 1000)));
    const dz = Math.max(50, Math.round(numberValue(elements.manualHeight.value, 1000)));
    const weight = Math.max(0, numberValue(elements.manualWeight.value, 500));
    return { dx, dy, dz, weight };
  }

  function manualOverlaps(list) {
    const container = activeContainer();
    if (!container) {
      return 0;
    }
    const plan = isManualImported(list) ? [] : container.placements;
    const hits = new Set();
    list.forEach((item, index) => {
      if (plan.some((entry) => boxesOverlap(item, entry))) {
        hits.add(item.id);
      }
      for (let other = index + 1; other < list.length; other += 1) {
        if (boxesOverlap(item, list[other])) {
          hits.add(item.id);
          hits.add(list[other].id);
        }
      }
    });
    return hits.size;
  }

  function refreshManualPanel() {
    refreshResultDisplay();
    if (!renderer) {
      return;
    }
    const list = manualItems();
    const container = activeContainer();
    const planCount = container && Array.isArray(container.placements)
      ? container.placements.length
      : 0;
    const selected = list.find((item) => item.id === renderer.selectedManualId);
    const imported = isManualImported(list);
    applyManualCollapsed();
    elements.manualCompact.textContent = list.length ? `${list.length} 件` : "0 件";
    elements.manualRotateButton.disabled = !selected;
    elements.manualRaiseButton.disabled = !selected;
    elements.manualLowerButton.disabled = !selected;
    elements.manualWidthMinus.disabled = !selected;
    elements.manualWidthPlus.disabled = !selected;
    elements.manualLengthMinus.disabled = !selected;
    elements.manualLengthPlus.disabled = !selected;
    elements.manualDropButton.disabled = !selected;
    elements.manualDeleteButton.disabled = !selected;
    elements.manualClearButton.disabled = !list.length;
    const containers =
      state.result && Array.isArray(state.result.containers)
        ? state.result.containers
        : [];
    const views = containers.length ? containerViews() : [];
    const activeIndex = Number(state.activeTab) || 0;
    const previousTarget = elements.manualMoveTarget.value;
    elements.manualMoveTarget.textContent = "";
    views.forEach((entry, index) => {
      if (index === activeIndex) {
        return;
      }
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = entry.units
        ? `${entry.label} · ${entry.units} 件 · ${percent(
            entry.volumeUtilization
          )}`
        : `${entry.label} · 空柜`;
      elements.manualMoveTarget.appendChild(option);
    });
    if (
      [...elements.manualMoveTarget.options].some(
        (option) => option.value === previousTarget
      )
    ) {
      elements.manualMoveTarget.value = previousTarget;
    }
    const canMove = Boolean(selected) && containers.length > 1;
    elements.manualMoveTarget.disabled = !canMove;
    elements.manualMoveButton.disabled = !canMove;
    elements.manualUndoButton.disabled = !manualHistory.length;
    elements.manualAddBigButton.disabled = !state.result || !state.result.ok;
    elements.manualAddSmallButton.disabled = !state.result || !state.result.ok;
    elements.manualDeleteContainerButton.disabled = containers.length <= 1;
    elements.manualImportButton.disabled = planCount === 0;
    elements.manualImportButton.textContent = !list.length
      ? "⇩ 导入自动方案"
      : importReplaceArmed()
      ? `⇩ 再点一次替换 ${list.length} 件`
      : "⇩ 用自动方案替换";
    if (!state.manualMode) {
      return;
    }
    if (renderer.addArmed) {
      elements.manualStatus.textContent = `已放置 ${list.length} 件 · 在柜内点击继续添加；点货物顶部可叠放；Esc 退出`;
      elements.manualStatus.classList.remove("warn");
      return;
    }
    if (!list.length) {
      if (state.manualOverride[String(state.activeTab)] === true) {
        elements.manualStatus.textContent =
          "本柜手动物品已全部移到其他柜 · 点「导入自动方案」可恢复本柜自动摆放";
        elements.manualStatus.classList.remove("warn");
        return;
      }
      elements.manualStatus.textContent = planCount
        ? `还没有手动货物 · 点「导入自动方案」载入整柜 ${planCount} 件再拖动微调，或点「添加货物」在柜内连续点击放置`
        : "还没有手动货物 · 在「添加货物」里选类型后点柜内放置";
      elements.manualStatus.classList.remove("warn");
      return;
    }
    const volume =
      list.reduce((sum, item) => sum + item.dx * item.dy * item.dz, 0) / 1e9;
    const weight = list.reduce(
      (sum, item) => sum + (Number(item.weight) || 0),
      0
    );
    const overlaps = manualOverlaps(list);
    const template = manualTemplate();
    const ratio =
      template && template.width && template.length && template.height
        ? volume / ((template.width * template.length * template.height) / 1e9)
        : 0;
    const parts = [
      `${imported ? "微调" : "手动"} ${list.length} 件 · ${volume.toFixed(3)} CBM${
        imported ? `（占柜容 ${Math.round(ratio * 100)}%）` : ""
      } · ${Math.round(weight)} kg`,
    ];
    if (overlaps > 0) {
      parts.push(
        imported
          ? `与相邻货物重叠 ${overlaps} 件`
          : `与计划/手动货物重叠 ${overlaps} 件（仅演示，不影响计算）`
      );
    }
    if (selected) {
      parts.push(
        `选中：X ${Math.round(selected.x)} / Y ${Math.round(selected.y)} / Z ${Math.round(selected.z)} mm`
      );
    }
    if (!selected) {
      parts.push("点柜内任一货物选中，可旋转/升高/降低/落地/删除");
    }
    elements.manualStatus.textContent = parts.join(" · ");
    elements.manualStatus.classList.toggle("warn", overlaps > 0);
  }

  function setManualMode(enabled) {
    if (enabled && (!state.result || !state.result.ok)) {
      showToast("先完成一次装柜计算，再进入手动摆放。");
      return;
    }
    state.manualMode = Boolean(enabled);
    elements.manualToggle.classList.toggle("active", state.manualMode);
    elements.manualToggle.setAttribute(
      "aria-pressed",
      String(state.manualMode)
    );
    elements.manualPanel.hidden = !state.manualMode;
    elements.canvasWrap.classList.toggle("manual-mode", state.manualMode);
    renderManualCargoOptions();
    if (!renderer) {
      return;
    }
    if (!state.manualMode) {
      elements.manualAddButton.classList.remove("armed");
      elements.manualAddButton.textContent = "＋ 添加货物";
      elements.canvasWrap.classList.remove("manual-add");
    }
    renderer.setManualMode(state.manualMode);
    renderer.setAddArmed(false);
    if (ensureManualPlanLoaded()) {
      return;
    }
    syncManualScene();
    if (state.manualMode && !renderer.selectedManualId) {
      const list = manualItems();
      if (list.length) {
        renderer.selectManual(list[0].id);
      }
    }
    refreshManualPanel();
    saveState();
  }

  function setManualAddArmed(armed) {
    if (!state.manualMode) {
      return;
    }
    elements.manualAddButton.classList.toggle("armed", armed);
    elements.manualAddButton.textContent = armed ? "完成添加" : "＋ 添加货物";
    elements.canvasWrap.classList.toggle("manual-add", armed);
    if (armed && renderer.viewMode === "front") {
      state.viewMode = "iso";
      renderer.setView("iso");
      saveState();
    }
    renderer.setManualDraft(manualBoxFromDraft(readManualDraft()));
    renderer.setAddArmed(armed);
    refreshManualPanel();
  }

  function addManualAt(position) {
    const container = activeContainer();
    const template = manualTemplate();
    if (!state.manualMode || !renderer || !container || !template) {
      return;
    }
    const draft = readManualDraft();
    const box = manualBoxFromDraft(draft);
    const list = manualItems();
    const cargo = cargoPickRow();
    const item = {
      id: `manual-${createId()}`,
      itemId: cargo ? cargo.sku || "manual" : "manual",
      sku: cargo ? cargo.sku || "" : "",
      name: cargo
        ? cargo.name || `货物 ${Number(manualCargoPick) + 1}`
        : `手动货物 ${list.length + 1}`,
      manual: true,
      shape: box.shape || "box",
      x: clampValue(position.x, 0, Math.max(0, template.width - box.dx)),
      y: clampValue(position.y, 0, Math.max(0, template.length - box.dy)),
      z: clampValue(position.z, 0, MANUAL_MAX_Z),
      dx: box.dx,
      dy: box.dy,
      dz: box.dz,
      weight: box.weight,
      colorIndex: cargo
        ? Number(manualCargoPick) % COLORS.length
        : list.length % COLORS.length,
    };
    if (box.shape === "cylinder") {
      item.diameter = box.diameter;
      item.cylinderLength = box.cylinderLength;
      item.cylinderAxis = box.cylinderAxis;
    }
    const snap = snapshotManualState();
    list.push(item);
    pushManualHistory(snap);
    renderer.setManualPlacements(list);
    renderer.setManualDraft(box);
    renderer.selectManual(item.id);
    refreshManualPanel();
    saveState();
  }

  function selectedManualItem() {
    if (!renderer || !renderer.selectedManualId) {
      return null;
    }
    return (
      manualItems().find((item) => item.id === renderer.selectedManualId) ||
      null
    );
  }

  function rotateSelectedManual() {
    const item = selectedManualItem();
    const template = manualTemplate();
    if (!item || !template) {
      return;
    }
    const snap = snapshotManualState();
    const prev = {
      x: item.x,
      y: item.y,
      z: item.z,
      dx: item.dx,
      dy: item.dy,
      dz: item.dz,
      cylinderAxis: item.cylinderAxis,
      diameter: item.diameter,
      cylinderLength: item.cylinderLength,
    };
    const centerX = item.x + item.dx / 2;
    const centerY = item.y + item.dy / 2;
    if (item.shape === "cylinder") {
      const axis =
        item.cylinderAxis === "width" || item.cylinderAxis === "height"
          ? item.cylinderAxis
          : "length";
      const diameter = Math.max(
        1,
        Number(item.diameter) || Math.min(item.dx, item.dy, item.dz)
      );
      const length = Math.max(
        1,
        Number(item.cylinderLength) ||
          (axis === "height" ? item.dz : axis === "width" ? item.dx : item.dy)
      );
      const nextAxis =
        axis === "length" ? "width" : axis === "width" ? "height" : "length";
      item.cylinderAxis = nextAxis;
      item.diameter = diameter;
      item.cylinderLength = length;
      if (nextAxis === "height") {
        item.dx = diameter;
        item.dy = diameter;
        item.dz = length;
      } else if (nextAxis === "width") {
        item.dx = length;
        item.dy = diameter;
        item.dz = diameter;
      } else {
        item.dx = diameter;
        item.dy = length;
        item.dz = diameter;
      }
    } else {
      const dx = item.dy;
      const dy = item.dx;
      item.dx = dx;
      item.dy = dy;
    }
    item.x = clampValue(
      centerX - item.dx / 2,
      0,
      Math.max(0, template.width - item.dx)
    );
    item.y = clampValue(
      centerY - item.dy / 2,
      0,
      Math.max(0, template.length - item.dy)
    );
    if (renderer.blockedAt(item, item.x, item.y, item.z)) {
      Object.assign(item, prev);
      showToast("旋转后会与相邻货物重叠，先挪开一点再旋转。");
      return;
    }
    pushManualHistory(snap);
    renderer.requestDraw();
    refreshManualPanel();
    saveState();
  }

  function nudgeSelectedManual(axis, direction) {
    const item = selectedManualItem();
    const template = manualTemplate();
    if (!item || !renderer || !template) {
      return;
    }
    const snap = snapshotManualState();
    if (axis === "x" || axis === "y") {
      const step = 100;
      const isX = axis === "x";
      const max = Math.max(0, (isX ? template.width - item.dx : template.length - item.dy));
      const before = isX ? item.x : item.y;
      const target = clampValue(snapMm(before + direction * step), 0, max);
      if (Math.abs(target - before) < 1) {
        showToast(isX ? "已经贴到柜壁，无法再平移。" : "已经贴到柜头或柜门，无法再平移。");
        return;
      }
      const nextX = isX ? target : item.x;
      const nextY = isX ? item.y : target;
      if (renderer.blockedAt(item, nextX, nextY, item.z)) {
        showToast("这个方向被其他货物挡住，先升高越过再平移。");
        return;
      }
      item.x = nextX;
      item.y = nextY;
      pushManualHistory(snap);
      renderer.requestDraw();
      refreshManualPanel();
      saveState();
      return;
    }
    const step = 200;
    let target = clampValue(snapMm(item.z + direction * step), 0, MANUAL_MAX_Z);
    if (direction < 0) {
      const below = renderer
        .supportTops(item)
        .filter((top) => top < item.z - 1 && top >= target - 60)
        .sort((a, b) => b - a)[0];
      if (below !== undefined) {
        target = below;
      }
    }
    if (Math.abs(target - item.z) < 1) {
      showToast(direction > 0 ? "已经到柜顶，无法再升高。" : "已经在柜底，无法再降低。");
      return;
    }
    if (renderer.blockedAt(item, item.x, item.y, target)) {
      showToast(
        direction > 0
          ? "上方有货物挡住，先平移到空位再升高。"
          : "下方有货物挡住，无法降低。"
      );
      return;
    }
    item.z = target;
    pushManualHistory(snap);
    renderer.requestDraw();
    refreshManualPanel();
    saveState();
  }

  function dropSelectedManual() {
    const item = selectedManualItem();
    if (!item) {
      return;
    }
    if (renderer.blockedAt(item, item.x, item.y, 0)) {
      showToast("柜底这个位置被其他货物占着，先平移到空位再落地。");
      return;
    }
    const snap = snapshotManualState();
    item.z = 0;
    pushManualHistory(snap);
    renderer.requestDraw();
    refreshManualPanel();
    saveState();
  }

  function deleteSelectedManual() {
    if (!renderer || !renderer.selectedManualId) {
      return;
    }
    const list = manualItems();
    const index = list.findIndex(
      (item) => item.id === renderer.selectedManualId
    );
    if (index === -1) {
      return;
    }
    const snap = snapshotManualState();
    list.splice(index, 1);
    pushManualHistory(snap);
    if (!list.length) {
      state.manualOverride[String(state.activeTab)] = true;
    }
    renderer.selectManual(null);
    syncManualScene();
    refreshManualPanel();
    saveState();
  }

  function findFreePlacementIn(list, template, item) {
    const maxX = Math.max(
      0,
      (Number(template && template.width) || 0) - item.dx
    );
    const maxY = Math.max(
      0,
      (Number(template && template.length) || 0) - item.dy
    );
    const zValues = new Set([0]);
    list.forEach((other) => {
      zValues.add(
        Math.max(0, Math.round((Number(other.z) || 0) + (Number(other.dz) || 0)))
      );
    });
    const xStep = Math.max(50, Math.min(200, Math.round(item.dx / 4) || 100));
    const yStep = Math.max(50, Math.min(200, Math.round(item.dy / 4) || 100));
    for (const z of Array.from(zValues).sort((a, b) => a - b)) {
      for (let y = 0; y <= maxY + 0.5; y += yStep) {
        for (let x = 0; x <= maxX + 0.5; x += xStep) {
          const probe = {
            x: Math.min(x, maxX),
            y: Math.min(y, maxY),
            z,
            dx: item.dx,
            dy: item.dy,
            dz: item.dz,
          };
          if (!list.some((other) => boxesOverlap(probe, other))) {
            return probe;
          }
        }
      }
    }
    return null;
  }

  function moveSelectedManualToContainer() {
    const item = selectedManualItem();
    if (!item || !renderer || !state.result) {
      return;
    }
    const containers = state.result.containers || [];
    const sourceIndex = Number(state.activeTab) || 0;
    const targetIndex = Number(elements.manualMoveTarget.value);
    if (
      !Number.isInteger(targetIndex) ||
      targetIndex < 0 ||
      targetIndex >= containers.length ||
      targetIndex === sourceIndex
    ) {
      showToast("请先选择要移动到的柜。");
      return;
    }
    const source = manualItems();
    const index = source.findIndex((entry) => entry.id === item.id);
    if (index === -1) {
      return;
    }
    const target = containers[targetIndex];
    const dims = target.container || state.result.container;
    const moved = {
      ...item,
      id: `manual-${createId()}`,
      x: 0,
      y: 0,
      z: 0,
    };
    const snap = snapshotManualState();
    source.splice(index, 1);
    const targetKey = String(targetIndex);
    let targetList = state.manualByTab[targetKey];
    if (!Array.isArray(targetList) || !targetList.length) {
      targetList =
        state.manualOverride[targetKey] === true
          ? []
          : (target.placements || []).map((placement, placementIndex) => ({
              ...placement,
              id: `plan-${placementIndex}-${createId()}`,
              manual: true,
              source: "plan",
            }));
      state.manualByTab[targetKey] = targetList;
    }
    const spot = findFreePlacementIn(targetList, dims, moved);
    if (spot) {
      moved.x = spot.x;
      moved.y = spot.y;
      moved.z = spot.z;
    } else {
      moved.x = clampValue(
        Number(item.x) || 0,
        0,
        Math.max(0, dims.width - item.dx)
      );
      moved.y = clampValue(
        Number(item.y) || 0,
        0,
        Math.max(0, dims.length - item.dy)
      );
      moved.z = clampValue(Number(item.z) || 0, 0, MANUAL_MAX_Z);
    }
    targetList.push(moved);
    if (!source.length) {
      state.manualOverride[String(sourceIndex)] = true;
    }
    pushManualHistory(snap);
    state.activeTab = targetIndex;
    renderActiveContainer();
    if (renderer) {
      renderer.selectManual(moved.id);
      renderer.alertManual(moved.id);
    }
    refreshManualPanel();
    saveState();
    const label = target.label || `第 ${target.index} 柜`;
    showToast(
      spot
        ? `已把「${moved.name}」移到${label}的空位并切换过去，已选中该货物。`
        : `目标柜已没有空位，「${moved.name}」已移到${label}，请手动调整位置。`
    );
  }

  function clearManualItems() {
    const list = manualItems();
    if (!list.length) {
      return;
    }
    const snap = snapshotManualState();
    list.length = 0;
    pushManualHistory(snap);
    delete state.manualOverride[String(state.activeTab)];
    renderer.selectManual(null);
    syncManualScene();
    refreshManualPanel();
    saveState();
    showToast("已清空本柜的手动摆放，恢复自动方案。");
  }

  function exportCsv() {
    if (!state.result || !state.result.ok) {
      showToast("请先完成一次装柜计算。");
      return;
    }

    const views = containerViews();
    const totals = displayTotals(views);
    const rows = [
      ["柜号", "货号", "名称", "件数", "箱号", "摆法", "体积(CBM)", "重量(kg)"],
    ];
    views
      .filter((view) => view.units > 0)
      .forEach((view) => {
        view.summary.forEach((entry) => {
          rows.push([
            view.label,
            entry.sku || "",
            entry.name,
            entry.count,
            entryBoxRange(view, entry),
            entry.orientation,
            entry.cbm.toFixed(3),
            entry.weight.toFixed(1),
          ]);
        });
      });
    rows.push([]);
    rows.push([
      "总计",
      "",
      "",
      totals.units,
      "",
      "",
      totals.cbm.toFixed(3),
      totals.weight.toFixed(1),
    ]);

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${state.result.sequence ? "混柜方案" : state.result.container.name}-装柜方案.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  }

  const PUBLIC_SHARE_BASE = "https://yeqiangdadi.github.io/container-loader/";

  function shareBaseUrl() {
    const { protocol, hostname } = window.location;
    const isLocal =
      protocol === "file:" ||
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname === "::1" ||
      hostname.endsWith(".local");
    return isLocal ? PUBLIC_SHARE_BASE : window.location.href;
  }

  function openShareModal(link, copied, swapped) {
    if (!elements.shareModal) {
      return;
    }
    elements.shareLinkArea.value = link;
    if (elements.shareModalHint) {
      const copyHint = copied
        ? "链接已复制到剪贴板"
        : "浏览器不允许自动复制，请点击输入框全选后手动复制";
      elements.shareModalHint.textContent = swapped
        ? `${copyHint}；当前是本地地址，已替换为线上地址`
        : copyHint;
    }
    elements.shareModal.hidden = false;
    elements.shareLinkArea.focus();
    elements.shareLinkArea.select();
    elements.shareLinkArea.setSelectionRange(0, link.length);
  }

  function closeShareModal() {
    if (elements.shareModal) {
      elements.shareModal.hidden = true;
    }
  }

  async function sharePlan() {
    let url;
    let swapped = false;
    try {
      const manualByTab = {};
      Object.entries(state.manualByTab || {}).forEach(([key, list]) => {
        if (Array.isArray(list) && list.length) {
          manualByTab[key] = packManualList(list);
        }
      });
      const manualOverride = Object.fromEntries(
        Object.entries(state.manualOverride || {}).filter(([, value]) => value === true)
      );
      const hasManual =
        Object.keys(manualByTab).length > 0 || Object.keys(manualOverride).length > 0;
      const payload = {
        version: 1,
        container: state.container,
        smallContainer: state.smallContainer,
        planMode: state.planMode,
        mixBigCount: state.mixBigCount,
        autoGroup: state.autoGroup !== false,
        rows: state.rows,
        activeTab: state.activeTab,
        showLabels: state.showLabels === true,
        manualVersion: MANUAL_COPY_VERSION,
        manualFormat: 2,
        manualByTab,
        manualOverride,
        extraTabs: state.extraTabs || [],
      };
      const base = shareBaseUrl();
      swapped = base !== window.location.href;
      url = new URL(base);
      url.hash = await encodeSharedPayload(JSON.stringify(payload));
      url = url.href;
    } catch {
      showToast("生成分享链接失败，请重试。");
      return;
    }

    let copied = false;
    try {
      copied = await copyText(url);
    } catch {
      copied = false;
    }
    if (copied) {
      showToast("分享链接已复制，打开后会恢复柜型、货物和手动微调位置。");
    }
    openShareModal(url, copied, swapped);
  }

  async function installApp() {
    if (!deferredInstallPrompt) {
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    elements.installButton.hidden = true;
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
      return;
    }
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // The app still runs normally when service worker registration is blocked.
    });
  }

  function resetApp() {
    state.rows = [{ id: createId(), ...DEFAULT_ROW }];
    state.container = { ...CONTAINERS["40HQ"] };
    state.result = null;
    state.activeTab = 0;
    state.viewMode = "iso";
    state.manualByTab = {};
    state.manualOverride = {};
    state.extraTabs = [];
    manualHistory.length = 0;
    updateUndoButton();
    setContainerInputs();
    renderCargoRows();
    showEmpty();
    saveState();
    if (renderer) {
      renderer.setManualMode(false);
      renderer.setManualPlacements([]);
      renderer.setView("iso");
    }
    setManualMode(false);
    showToast("已恢复初始数据。");
  }

  class ContainerRenderer {
    constructor(canvas, wrap, angleLabel) {
      this.canvas = canvas;
      this.wrap = wrap;
      this.angleLabel = angleLabel;
      this.ctx = canvas.getContext("2d");
      this.container = null;
      this.template = null;
      this.yaw = -0.72;
      this.pitch = 0.42;
      this.zoom = 1;
      this.viewMode = "iso";
      this.dragging = false;
      this.pointerId = null;
      this.lastPointer = { x: 0, y: 0 };
      this.frame = 0;
      this.width = 0;
      this.height = 0;
      this.maxVisible = 1800;
      this.manualMode = false;
      this.planHidden = false;
      this.manualPlacements = [];
      this.manualDraft = { dx: 1200, dy: 1000, dz: 1000 };
      this.selectedManualId = null;
      this.addArmed = false;
      this.manualGhost = null;
      this.showLabels = false;
      this.manualDrag = null;
      this.alertManualId = null;
      this.alertUntil = 0;
      this.alertFrame = 0;
      this.onManualAdd = null;
      this.onManualSelectionChange = null;
      this.onManualChange = null;
      this.onManualDragStart = null;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(wrap);
      this.bindEvents();
      this.setView("iso");
      this.resize();
    }

    bindEvents() {
      this.canvas.addEventListener("pointerdown", (event) => {
        if (!this.container) {
          return;
        }
        const local = this.localPoint(event);
        if (this.manualMode && event.button === 0) {
          if (this.addArmed) {
            if (this.manualGhost && this.onManualAdd) {
              this.onManualAdd({
                x: this.manualGhost.x,
                y: this.manualGhost.y,
                z: this.manualGhost.z,
              });
            }
            this.requestDraw();
            return;
          }
          const hit = this.pickManual(local);
          if (hit) {
            this.selectManual(hit.id);
            this.beginManualDrag(event, hit, local);
            return;
          }
          this.selectManual(null);
        }
        this.dragging = true;
        this.pointerId = event.pointerId;
        this.lastPointer = { x: event.clientX, y: event.clientY };
        this.capturePointer(event.pointerId);
      });

      this.canvas.addEventListener("pointermove", (event) => {
        if (this.manualMode) {
          const local = this.localPoint(event);
          if (
            this.manualDrag &&
            event.pointerId === this.manualDrag.pointerId
          ) {
            this.moveManualDrag(local);
            return;
          }
          if (this.addArmed) {
            this.updateManualGhost(local);
            return;
          }
          if (!this.dragging) {
            this.updateManualCursor(local);
          }
        }
        if (!this.dragging || event.pointerId !== this.pointerId) {
          return;
        }
        const deltaX = event.clientX - this.lastPointer.x;
        const deltaY = event.clientY - this.lastPointer.y;
        this.lastPointer = { x: event.clientX, y: event.clientY };
        this.yaw += deltaX * 0.008;
        this.pitch = Math.max(
          -1.25,
          Math.min(1.25, this.pitch + deltaY * 0.006)
        );
        this.requestDraw();
      });

      const finishDrag = (event) => {
        if (this.manualDrag && event.pointerId === this.manualDrag.pointerId) {
          this.manualDrag = null;
          this.pointerId = null;
          this.canvas.style.cursor = "";
          if (this.canvas.hasPointerCapture(event.pointerId)) {
            this.canvas.releasePointerCapture(event.pointerId);
          }
          if (this.onManualChange) {
            this.onManualChange();
          }
          this.requestDraw();
          return;
        }
        if (event.pointerId !== this.pointerId) {
          return;
        }
        this.dragging = false;
        this.pointerId = null;
        if (this.canvas.hasPointerCapture(event.pointerId)) {
          this.canvas.releasePointerCapture(event.pointerId);
        }
      };
      this.canvas.addEventListener("pointerup", finishDrag);
      this.canvas.addEventListener("pointercancel", finishDrag);
      this.canvas.addEventListener(
        "wheel",
        (event) => {
          if (!this.container) {
            return;
          }
          event.preventDefault();
          this.zoom = Math.max(
            0.45,
            Math.min(2.6, this.zoom * (event.deltaY > 0 ? 0.92 : 1.08))
          );
          this.requestDraw();
        },
        { passive: false }
      );
      this.canvas.addEventListener("dblclick", () => {
        if (!this.manualMode) {
          this.setView("iso");
        }
      });
    }

    resize() {
      const rect = this.wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.requestDraw();
    }

    setContainer(container, template) {
      this.container = container;
      this.template = template;
      this.requestDraw();
    }

    setView(mode) {
      this.viewMode = mode;
      if (mode === "front") {
        this.yaw = 0;
        this.pitch = 0;
        this.zoom = 1;
      } else if (mode === "top") {
        this.yaw = 0;
        this.pitch = -1.5;
        this.zoom = 1;
      } else {
        this.yaw = -0.72;
        this.pitch = 0.42;
        this.zoom = 1;
      }
      elements.viewSwitch.querySelectorAll("button").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === mode);
      });
      this.requestDraw();
    }

    setManualMode(enabled) {
      this.manualMode = Boolean(enabled);
      this.addArmed = false;
      this.manualGhost = null;
      this.manualDrag = null;
      this.selectedManualId = null;
      this.alertManualId = null;
      this.canvas.style.cursor = "";
      this.requestDraw();
    }

    alertManual(id, duration = 5200) {
      if (!id) {
        return;
      }
      this.alertManualId = id;
      this.alertUntil = performance.now() + duration;
      if (this.alertFrame) {
        return;
      }
      const tick = () => {
        this.alertFrame = 0;
        this.draw();
        if (performance.now() < this.alertUntil) {
          this.alertFrame = window.requestAnimationFrame(tick);
        } else {
          this.alertManualId = null;
          this.requestDraw();
        }
      };
      this.alertFrame = window.requestAnimationFrame(tick);
    }

    setManualPlacements(list) {
      this.manualPlacements = Array.isArray(list) ? list : [];
      if (
        this.selectedManualId &&
        !this.manualPlacements.some(
          (item) => item.id === this.selectedManualId
        )
      ) {
        this.selectedManualId = null;
      }
      this.requestDraw();
    }

    setPlanHidden(hidden) {
      const next = Boolean(hidden);
      if (this.planHidden === next) {
        return;
      }
      this.planHidden = next;
      this.requestDraw();
    }

    setManualDraft(draft) {
      if (!draft) {
        return;
      }
      this.manualDraft = { ...draft };
      this.requestDraw();
    }

    setShowLabels(show) {
      this.showLabels = Boolean(show);
      this.requestDraw();
    }

    setAddArmed(armed) {
      this.addArmed = Boolean(armed);
      if (!this.addArmed) {
        this.manualGhost = null;
      }
      this.canvas.style.cursor = "";
      this.requestDraw();
    }

    selectManual(id) {
      if (this.selectedManualId === id) {
        return;
      }
      this.selectedManualId = id;
      if (this.onManualSelectionChange) {
        this.onManualSelectionChange(id);
      }
      this.requestDraw();
    }

    capturePointer(pointerId) {
      try {
        this.canvas.setPointerCapture(pointerId);
      } catch {
        // Synthetic or already-released pointers cannot be captured.
      }
    }

    localPoint(event) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    getMmPerPixel() {
      const template = this.template;
      const maxDimension = Math.max(
        template.width,
        template.length,
        template.height
      );
      const scale = Math.max(1, this.getFitScale(template));
      return (
        maxDimension / (scale * Math.max(0.3, Math.cos(this.pitch)))
      );
    }

    getSideMmPerPixel() {
      const template = this.template;
      const maxDimension = Math.max(
        template.width,
        template.length,
        template.height
      );
      const scale = Math.max(1, this.getFitScale(template));
      return (
        maxDimension / (scale * Math.max(0.25, Math.abs(Math.cos(this.yaw))))
      );
    }

    screenToWorldPlane(localX, localY, planeZ) {
      const template = this.template;
      if (!template) {
        return null;
      }
      const sinPitch = Math.sin(this.pitch);
      if (Math.abs(sinPitch) < 0.12) {
        return null;
      }
      const maxDimension = Math.max(
        template.width,
        template.length,
        template.height
      );
      const scale = Math.max(1, this.getFitScale(template));
      const cosYaw = Math.cos(this.yaw);
      const sinYaw = Math.sin(this.yaw);
      const cosPitch = Math.cos(this.pitch);
      const x1 = (localX - this.width / 2) / scale;
      const y2 = (this.height * 0.56 - localY) / scale;
      const zNormal = (planeZ - template.height / 2) / maxDimension;
      const y1 = (y2 - zNormal * cosPitch) / sinPitch;
      const xNormal = x1 * cosYaw + y1 * sinYaw;
      const yNormal = -x1 * sinYaw + y1 * cosYaw;
      return {
        x: xNormal * maxDimension + template.width / 2,
        y: yNormal * maxDimension + template.length / 2,
      };
    }

    projectHull(placement, fitScale) {
      const template = this.template;
      const corners = [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0],
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [0, 1, 1],
      ];
      const points = corners.map(([fx, fy, fz]) =>
        this.projectPoint(
          {
            x: placement.x + placement.dx * fx,
            y: placement.y + placement.dy * fy,
            z: placement.z + placement.dz * fz,
          },
          template,
          fitScale
        )
      );
      return convexHull(points);
    }

    placementDepth(placement, template, fitScale) {
      const center = this.projectPoint(
        {
          x: placement.x + placement.dx / 2,
          y: placement.y + placement.dy / 2,
          z: placement.z + placement.dz / 2,
        },
        template,
        fitScale
      );
      return center.depth;
    }

    pickPlacement(local, includePlan) {
      const template = this.template;
      if (!template) {
        return null;
      }
      const fitScale = this.getFitScale(template);
      const candidates = [];
      const collect = (placement) => {
        const hull = this.projectHull(placement, fitScale);
        if (hull.length >= 3 && pointInPolygon(local, hull)) {
          candidates.push({
            item: placement,
            depth: this.placementDepth(placement, template, fitScale),
          });
        }
      };
      this.manualPlacements.forEach(collect);
      if (includePlan && this.container && !this.planHidden) {
        this.container.placements.slice(0, this.maxVisible).forEach(collect);
      }
      if (!candidates.length) {
        return null;
      }
      candidates.sort((a, b) => a.depth - b.depth);
      return candidates[0].item;
    }

    pickManual(local) {
      return this.pickPlacement(local, false);
    }

    placementsInColumn() {
      const list =
        this.container && !this.planHidden
          ? this.container.placements.slice(0, this.maxVisible)
          : [];
      return this.manualPlacements.concat(list);
    }

    climbToStackTop(support) {
      const placements = this.placementsInColumn();
      let current = support;
      for (let guard = 0; guard < 64; guard += 1) {
        const top = current.z + current.dz;
        const above = placements.find(
          (entry) =>
            entry !== current &&
            Math.abs(entry.z - top) <= 1 &&
            footprintsOverlap(entry, current)
        );
        if (!above) {
          break;
        }
        current = above;
      }
      return current;
    }

    updateManualCursor(local) {
      if (this.addArmed) {
        this.canvas.style.cursor = "";
        return;
      }
      const hit = this.pickManual(local);
      this.canvas.style.cursor = hit ? "move" : "";
    }

    beginManualDrag(event, item, local) {
      const frontView = Math.abs(Math.sin(this.pitch)) < 0.12;
      let mode = "plane";
      if (event.shiftKey) {
        mode = frontView ? "depth" : "vertical";
      } else if (frontView) {
        mode = "side";
      }
      const planePoint =
        mode === "plane"
          ? this.screenToWorldPlane(local.x, local.y, item.z)
          : null;
      if (mode === "plane" && !planePoint) {
        mode = "side";
      }
      if (this.onManualDragStart) {
        this.onManualDragStart();
      }
      this.pointerId = event.pointerId;
      this.manualDrag = {
        pointerId: event.pointerId,
        item,
        mode,
        startLocal: local,
        startPos: { x: item.x, y: item.y, z: item.z },
        grab: planePoint
          ? { x: planePoint.x - item.x, y: planePoint.y - item.y }
          : { x: 0, y: 0 },
      };
      this.capturePointer(event.pointerId);
      this.canvas.style.cursor =
        mode === "vertical" || mode === "depth" ? "ns-resize" : "move";
      this.requestDraw();
    }

    moveManualDrag(local) {
      const drag = this.manualDrag;
      const template = this.template;
      if (!drag || !template) {
        return;
      }
      const item = drag.item;
      const maxX = Math.max(0, template.width - item.dx);
      const maxY = Math.max(0, template.length - item.dy);
      const maxZ = MANUAL_MAX_Z;
      const applyMove = (nextX, nextY, nextZ) => {
        const candidates = [
          { x: nextX, y: nextY, z: nextZ },
          { x: nextX, y: nextY, z: item.z },
          { x: nextX, y: item.y, z: nextZ },
          { x: item.x, y: nextY, z: nextZ },
          { x: nextX, y: item.y, z: item.z },
          { x: item.x, y: nextY, z: item.z },
          { x: item.x, y: item.y, z: nextZ },
        ];
        const wasBlocked = this.blockedAt(item, item.x, item.y, item.z);
        const target = wasBlocked
          ? candidates[0]
          : candidates.find(
              (candidate) => !this.blockedAt(item, candidate.x, candidate.y, candidate.z)
            );
        if (!target) {
          return;
        }
        item.x = target.x;
        item.y = target.y;
        item.z = target.z;
      };
      if (drag.mode === "plane") {
        const point = this.screenToWorldPlane(local.x, local.y, drag.startPos.z);
        if (point) {
          const nextX = clampValue(snapMm(point.x - drag.grab.x), 0, maxX);
          const nextY = clampValue(snapMm(point.y - drag.grab.y), 0, maxY);
          const lift = this.blockedAt(item, nextX, nextY, item.z)
            ? this.liftSupportTop(item, nextX, nextY)
            : null;
          if (lift === null) {
            applyMove(nextX, nextY, item.z);
          } else {
            item.x = nextX;
            item.y = nextY;
            item.z = lift;
          }
          this.settleManualHeight(item);
        }
      } else if (drag.mode === "vertical") {
        const deltaZ =
          (drag.startLocal.y - local.y) * this.getMmPerPixel();
        const nextZ = this.snapToSupport(
          item,
          clampValue(snapMm(drag.startPos.z + deltaZ), 0, maxZ)
        );
        applyMove(item.x, item.y, nextZ);
      } else if (drag.mode === "side") {
        const deltaX =
          (local.x - drag.startLocal.x) * this.getSideMmPerPixel();
        const deltaZ =
          (drag.startLocal.y - local.y) * this.getMmPerPixel();
        const nextX = clampValue(snapMm(drag.startPos.x + deltaX), 0, maxX);
        const nextZ = this.snapToSupport(
          item,
          clampValue(snapMm(drag.startPos.z + deltaZ), 0, maxZ)
        );
        applyMove(nextX, item.y, nextZ);
      } else {
        const deltaY =
          (local.x - drag.startLocal.x) * this.getSideMmPerPixel();
        applyMove(
          item.x,
          clampValue(snapMm(drag.startPos.y + deltaY), 0, maxY),
          item.z
        );
      }
      this.requestDraw();
    }

    blockedAt(item, x, y, z) {
      const probe = { x, y, z, dx: item.dx, dy: item.dy, dz: item.dz };
      return this.placementsInColumn().some((other) => {
        if (other === item) {
          return false;
        }
        return boxesOverlap(probe, other);
      });
    }

    supportTops(item) {
      const tops = [0];
      this.placementsInColumn().forEach((other) => {
        if (other === item || !footprintsOverlap(other, item)) {
          return;
        }
        tops.push(other.z + other.dz);
      });
      return tops;
    }

    liftSupportTop(item, x, y) {
      const template = this.template;
      if (!template) {
        return null;
      }
      const probe = { x, y, dx: item.dx, dy: item.dy };
      const tops = [];
      this.placementsInColumn().forEach((other) => {
        if (other === item || !footprintsOverlap(probe, other)) {
          return;
        }
        const overlapX =
          Math.min(x + item.dx, other.x + other.dx) - Math.max(x, other.x);
        const overlapY =
          Math.min(y + item.dy, other.y + other.dy) - Math.max(y, other.y);
        const smaller = Math.min(item.dx * item.dy, other.dx * other.dy);
        if (!smaller || (overlapX * overlapY) / smaller < 0.45) {
          return;
        }
        tops.push(other.z + other.dz);
      });
      return (
        tops
          .filter((top) => top > item.z + 0.5)
          .sort((a, b) => a - b)
          .find((top) => !this.blockedAt(item, x, y, top)) ?? null
      );
    }

    snapToSupport(item, z) {
      let best = null;
      this.supportTops(item).forEach((top) => {
        if (best === null || Math.abs(top - z) < Math.abs(best - z)) {
          best = top;
        }
      });
      if (best === null || Math.abs(best - z) > 120) {
        return z;
      }
      return clampValue(snapMm(best), 0, MANUAL_MAX_Z);
    }

    settleManualHeight(item) {
      const template = this.template;
      if (!template) {
        return;
      }
      const tops = this.supportTops(item);
      const below = Math.max(...tops.filter((top) => top <= item.z + 0.5));
      const target = clampValue(snapMm(below), 0, MANUAL_MAX_Z);
      const collides = this.placementsInColumn().some((other) => {
        if (other === item || !footprintsOverlap(other, item)) {
          return false;
        }
        return (
          other.z < target + item.dz - 0.5 && other.z + other.dz > target + 0.5
        );
      });
      if (collides) {
        return;
      }
      item.z = target;
    }

    resolveDrop(local, draft) {
      const template = this.template;
      const maxX = Math.max(0, template.width - draft.dx);
      const maxY = Math.max(0, template.length - draft.dy);
      const maxZ = MANUAL_MAX_Z;
      let z = 0;
      let point = null;
      const hit = this.pickPlacement(local, true);
      const support = hit ? this.climbToStackTop(hit) : null;
      if (support) {
        const top = support.z + support.dz;
        z = top;
        point = {
          x: support.x + support.dx / 2,
          y: support.y + support.dy / 2,
        };
      }
      if (!point) {
        point = this.screenToWorldPlane(local.x, local.y, 0);
      }
      if (!point) {
        point = { x: template.width / 2, y: template.length / 2 };
      }
      return {
        x: clampValue(snapMm(point.x - draft.dx / 2), 0, maxX),
        y: clampValue(snapMm(point.y - draft.dy / 2), 0, maxY),
        z: clampValue(Math.round(z), 0, maxZ),
      };
    }

    updateManualGhost(local) {
      const template = this.template;
      if (!template) {
        return;
      }
      const draft = this.manualDraft;
      this.manualGhost = {
        ...this.resolveDrop(local, draft),
        dx: draft.dx,
        dy: draft.dy,
        dz: draft.dz,
        shape: draft.shape,
        diameter: draft.diameter,
        cylinderLength: draft.cylinderLength,
        cylinderAxis: draft.cylinderAxis,
      };
      this.requestDraw();
    }

    requestDraw() {
      if (this.frame) {
        return;
      }
      this.frame = window.requestAnimationFrame(() => {
        this.frame = 0;
        this.draw();
      });
    }

    projectPoint(point, template, fitScale) {
      const maxDimension = Math.max(
        template.width,
        template.length,
        template.height
      );
      const x = (point.x - template.width / 2) / maxDimension;
      const y = (point.y - template.length / 2) / maxDimension;
      const z = (point.z - template.height / 2) / maxDimension;
      const cosYaw = Math.cos(this.yaw);
      const sinYaw = Math.sin(this.yaw);
      const cosPitch = Math.cos(this.pitch);
      const sinPitch = Math.sin(this.pitch);
      const x1 = x * cosYaw - y * sinYaw;
      const y1 = x * sinYaw + y * cosYaw;
      const depth = y1 * cosPitch - z * sinPitch;
      const y2 = y1 * sinPitch + z * cosPitch;
      return {
        x: this.width / 2 + x1 * fitScale,
        y: this.height * 0.56 - y2 * fitScale,
        depth,
      };
    }

    getFitScale(template) {
      const base = Math.min(this.width / 1.72, this.height / 1.32);
      return base * this.zoom;
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (!this.container || !this.template) {
        return;
      }

      const template = this.template;
      const fitScale = this.getFitScale(template);
      const planPlacements = this.planHidden
        ? []
        : this.container.placements.slice(0, this.maxVisible);
      const manualPlacements = this.manualPlacements;
      const visiblePlacements = manualPlacements.length
        ? planPlacements.concat(manualPlacements)
        : planPlacements;
      const faces = [];

      visiblePlacements.forEach((placement, index) => {
        const isManual = placement.manual === true;
        const imported = placement.source === "plan";
        const faceStart = faces.length;
        const paletteColor =
          COLORS[placement.colorIndex % COLORS.length] ||
          COLORS[index % COLORS.length];
        const baseColor = imported
          ? paletteColor
          : isManual
            ? MANUAL_COLOR
            : paletteColor;
        const color =
          this.manualMode && !isManual
            ? blendColor(baseColor, 0.56)
            : baseColor;
        if (placement.shape === "cylinder") {
          this.createCylinderFaces(
            placement,
            color,
            template,
            fitScale,
            faces
          );
        } else if (
          Number(placement.baseHeight) > 0 &&
          placement.baseHeight < placement.dz
        ) {
          const baseHeight = Math.max(0, Number(placement.baseHeight));
          const mainHeight = placement.dz - baseHeight;
          if (baseHeight > 0.01) {
            this.createBoxFaces(
              {
                ...placement,
                z: placement.z,
                dz: baseHeight,
              },
              this.manualMode ? blendColor("#6f5439", 0.5) : "#6f5439",
              template,
              fitScale,
              faces
            );
          }
          if (mainHeight > 0.01) {
            this.createBoxFaces(
              {
                ...placement,
                z: placement.z + baseHeight,
                dz: mainHeight,
              },
              color,
              template,
              fitScale,
              faces
            );
          }
        } else {
          this.createBoxFaces(placement, color, template, fitScale, faces);
        }
        for (let faceIndex = faceStart; faceIndex < faces.length; faceIndex += 1) {
          faces[faceIndex].manual = isManual;
        }
        if (this.showLabels && visiblePlacements.length <= 900) {
          const anchor = this.projectPoint(
            {
              x: placement.x + placement.dx / 2,
              y: placement.y + placement.dy / 2,
              z: placement.z + placement.dz,
            },
            template,
            fitScale
          );
          faces.push({
            points: [anchor],
            label:
              placement.boxNo !== undefined && placement.boxNo !== null
                ? String(placement.boxNo)
                : String(index + 1),
            depth: anchor.depth - 0.2,
            manual: isManual,
          });
        }
      });

      if (this.manualMode && this.manualGhost) {
        const ghostFaces = [];
        if (this.manualGhost.shape === "cylinder") {
          this.createCylinderFaces(
            this.manualGhost,
            MANUAL_COLOR,
            template,
            fitScale,
            ghostFaces
          );
        } else {
          this.createBoxFaces(
            this.manualGhost,
            MANUAL_COLOR,
            template,
            fitScale,
            ghostFaces
          );
        }
        ghostFaces.forEach((face) => {
          face.color = "rgba(201, 118, 45, 0.24)";
          face.manual = true;
        });
        faces.push(...ghostFaces);
      }

      faces.sort((a, b) => b.depth - a.depth);
      ctx.save();
      faces.forEach((face) => {
        if (face.label !== undefined) {
          const point = face.points[0];
          const dimmed = this.manualMode && face.manual !== true;
          ctx.globalAlpha = dimmed ? 0.5 : 1;
          ctx.font =
            '700 10px "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "rgba(255,255,255,0.92)";
          ctx.strokeText(face.label, point.x, point.y);
          ctx.fillStyle = "#1b2a39";
          ctx.fillText(face.label, point.x, point.y);
          ctx.globalAlpha = 1;
          return;
        }
        ctx.beginPath();
        ctx.moveTo(face.points[0].x, face.points[0].y);
        for (let index = 1; index < face.points.length; index += 1) {
          ctx.lineTo(face.points[index].x, face.points[index].y);
        }
        ctx.closePath();
        ctx.globalAlpha =
          this.manualMode && face.manual !== true ? 0.3 : 1;
        ctx.fillStyle = face.color;
        ctx.fill();
        if (visiblePlacements.length <= 900) {
          ctx.strokeStyle = "rgba(19,31,43,0.34)";
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      ctx.restore();

      this.drawContainerFrame(template, fitScale);
      this.drawManualOverlay(template, fitScale);
      const degreesYaw = Math.round((this.yaw * 180) / Math.PI);
      const degreesPitch = Math.round((this.pitch * 180) / Math.PI);
      const hiddenCount =
        this.container.placements.length - planPlacements.length;
      if (this.planHidden) {
        elements.viewAngle.textContent = `${this.manualMode ? "手动微调" : "已微调"} ${manualPlacements.length} 件`;
      } else {
        elements.viewAngle.textContent =
          hiddenCount > 0
            ? `示意 ${planPlacements.length} / ${this.container.placements.length} 件`
            : `视角 ${degreesYaw}° / ${degreesPitch}°`;
      }
    }

    drawManualOverlay(template, fitScale) {
      if (!this.manualMode) {
        return;
      }
      const ctx = this.ctx;
      const selected = this.manualPlacements.find(
        (item) => item.id === this.selectedManualId
      );
      if (selected) {
        const alerting =
          this.alertManualId === selected.id &&
          performance.now() < this.alertUntil;
        const pulse = alerting
          ? (Math.sin(performance.now() / 150) + 1) / 2
          : 0;
        const strokeColor = alerting
          ? `rgba(255, 106, 0, ${0.8 + 0.2 * pulse})`
          : "rgba(255, 106, 0, 0.95)";
        const p = (x, y, z) =>
          this.projectPoint({ x, y, z }, template, fitScale);
        const footprint = [
          p(selected.x, selected.y, selected.z),
          p(selected.x + selected.dx, selected.y, selected.z),
          p(selected.x + selected.dx, selected.y + selected.dy, selected.z),
          p(selected.x, selected.y + selected.dy, selected.z),
        ];
        ctx.save();
        if (alerting) {
          ctx.fillStyle = `rgba(255, 138, 0, ${0.16 + 0.16 * pulse})`;
          ctx.beginPath();
          ctx.moveTo(footprint[0].x, footprint[0].y);
          footprint.slice(1).forEach((point) => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.closePath();
          ctx.fill();
        }
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = alerting ? 2 + pulse : 1.2;
        ctx.beginPath();
        ctx.moveTo(footprint[0].x, footprint[0].y);
        footprint.slice(1).forEach((point) => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        this.strokeBox(selected, template, fitScale, {
          color: strokeColor,
          width: alerting ? 3.2 + 1.8 * pulse : 2.4,
          halo: "rgba(255, 255, 255, 0.95)",
        });
        if (alerting) {
          const top = p(
            selected.x + selected.dx / 2,
            selected.y + selected.dy / 2,
            selected.z + selected.dz
          );
          const text = `已移动 · ${selected.boxNo || selected.name || "货物"}`;
          ctx.save();
          ctx.font =
            '700 12px "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          const width = ctx.measureText(text).width + 18;
          const labelX = top.x;
          const labelY = Math.max(19, top.y - 10);
          ctx.fillStyle = "rgba(255, 106, 0, 0.96)";
          ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") {
            ctx.roundRect(labelX - width / 2, labelY - 18, width, 20, 10);
          } else {
            ctx.rect(labelX - width / 2, labelY - 18, width, 20);
          }
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.fillText(text, labelX, labelY - 3);
          ctx.restore();
        }
      }
      if (this.manualGhost) {
        this.strokeBox(this.manualGhost, template, fitScale, {
          color: "rgba(11, 111, 103, 0.82)",
          width: 1.4,
          dash: [6, 4],
          halo: "rgba(255, 255, 255, 0.6)",
        });
      }
    }

    strokeBox(box, template, fitScale, style) {
      const ctx = this.ctx;
      const p = (x, y, z) =>
        this.projectPoint({ x, y, z }, template, fitScale);
      const corners = [
        p(box.x, box.y, box.z),
        p(box.x + box.dx, box.y, box.z),
        p(box.x + box.dx, box.y + box.dy, box.z),
        p(box.x, box.y + box.dy, box.z),
        p(box.x, box.y, box.z + box.dz),
        p(box.x + box.dx, box.y, box.z + box.dz),
        p(box.x + box.dx, box.y + box.dy, box.z + box.dz),
        p(box.x, box.y + box.dy, box.z + box.dz),
      ];
      const edges = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 4],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ];
      ctx.save();
      ctx.setLineDash(style.dash || []);
      ctx.lineJoin = "round";
      const trace = () => {
        ctx.beginPath();
        edges.forEach(([start, end]) => {
          ctx.moveTo(corners[start].x, corners[start].y);
          ctx.lineTo(corners[end].x, corners[end].y);
        });
        ctx.stroke();
      };
      if (style.halo) {
        ctx.strokeStyle = style.halo;
        ctx.lineWidth = (style.width || 1.5) + 2.6;
        trace();
      }
      ctx.strokeStyle = style.color;
      ctx.lineWidth = style.width || 1.5;
      trace();
      ctx.restore();
    }

    createBoxFaces(box, color, template, fitScale, output) {
      const p = (x, y, z) =>
        this.projectPoint({ x, y, z }, template, fitScale);
      const x0 = box.x;
      const x1 = box.x + box.dx;
      const y0 = box.y;
      const y1 = box.y + box.dy;
      const z0 = box.z;
      const z1 = box.z + box.dz;
      const points = [
        p(x0, y0, z0),
        p(x1, y0, z0),
        p(x1, y1, z0),
        p(x0, y1, z0),
        p(x0, y0, z1),
        p(x1, y0, z1),
        p(x1, y1, z1),
        p(x0, y1, z1),
      ];
      const faceDefinitions = [
        { indices: [0, 1, 2, 3], shade: 0.72 },
        { indices: [4, 7, 6, 5], shade: 1.13 },
        { indices: [3, 2, 6, 7], shade: 0.84 },
        { indices: [0, 4, 5, 1], shade: 0.92 },
        { indices: [1, 5, 6, 2], shade: 1.02 },
        { indices: [0, 3, 7, 4], shade: 0.78 },
      ];

      faceDefinitions.forEach((definition) => {
        const projected = definition.indices.map((index) => points[index]);
        output.push({
          points: projected,
          color: shadeColor(color, definition.shade),
          depth:
            projected.reduce((sum, point) => sum + point.depth, 0) /
            projected.length,
          manual: Boolean(box.manual),
        });
      });
    }

    createCylinderFaces(cylinder, color, template, fitScale, output) {
      const axis = cylinder.cylinderAxis || "length";
      const diameter = Math.max(
        1,
        Number(cylinder.diameter) ||
          Math.min(cylinder.dx, cylinder.dy, cylinder.dz)
      );
      const radius = diameter / 2;
      const length = Math.max(
        1,
        Number(cylinder.cylinderLength) ||
          (axis === "width"
            ? cylinder.dx
            : axis === "height"
              ? cylinder.dz
              : cylinder.dy)
      );
      const centerX = cylinder.x + cylinder.dx / 2;
      const centerY = cylinder.y + cylinder.dy / 2;
      const centerZ = cylinder.z + cylinder.dz / 2;
      const segments = 16;
      const ringA = [];
      const ringB = [];
      const p = (x, y, z) =>
        this.projectPoint({ x, y, z }, template, fitScale);

      for (let index = 0; index < segments; index += 1) {
        const angle = (Math.PI * 2 * index) / segments;
        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);

        if (axis === "width") {
          ringA.push(
            p(
              cylinder.x + (cylinder.dx - length) / 2,
              centerY + radius * cosine,
              centerZ + radius * sine
            )
          );
          ringB.push(
            p(
              cylinder.x + (cylinder.dx + length) / 2,
              centerY + radius * cosine,
              centerZ + radius * sine
            )
          );
        } else if (axis === "height") {
          ringA.push(
            p(
              centerX + radius * cosine,
              centerY + radius * sine,
              cylinder.z + (cylinder.dz - length) / 2
            )
          );
          ringB.push(
            p(
              centerX + radius * cosine,
              centerY + radius * sine,
              cylinder.z + (cylinder.dz + length) / 2
            )
          );
        } else {
          ringA.push(
            p(
              centerX + radius * cosine,
              cylinder.y + (cylinder.dy - length) / 2,
              centerZ + radius * sine
            )
          );
          ringB.push(
            p(
              centerX + radius * cosine,
              cylinder.y + (cylinder.dy + length) / 2,
              centerZ + radius * sine
            )
          );
        }
      }

      for (let index = 0; index < segments; index += 1) {
        const nextIndex = (index + 1) % segments;
        const side = [
          ringA[index],
          ringA[nextIndex],
          ringB[nextIndex],
          ringB[index],
        ];
        const shade =
          0.78 +
          0.22 *
            Math.max(
              0,
              Math.cos((Math.PI * 2 * (index + 0.5)) / segments - 0.7)
            );
        output.push({
          points: side,
          color: shadeColor(color, shade),
          depth:
            side.reduce((sum, point) => sum + point.depth, 0) / side.length,
        });
      }

      [
        { points: [...ringA].reverse(), shade: 0.9 },
        { points: ringB, shade: 1.12 },
      ].forEach((cap) => {
        output.push({
          points: cap.points,
          color: shadeColor(color, cap.shade),
          depth:
            cap.points.reduce((sum, point) => sum + point.depth, 0) /
            cap.points.length,
        });
      });
    }

    drawContainerFrame(template, fitScale) {
      const ctx = this.ctx;
      const p = (x, y, z) =>
        this.projectPoint({ x, y, z }, template, fitScale);
      const w = template.width;
      const l = template.length;
      const h = template.height;

      ctx.save();
      ctx.strokeStyle = "rgba(81,102,124,0.22)";
      ctx.lineWidth = 0.85;
      for (let y = 0; y <= l; y += 1000) {
        const start = p(0, y, 0);
        const end = p(w, y, 0);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
      for (let x = 0; x <= w; x += 1000) {
        const start = p(x, 0, 0);
        const end = p(x, l, 0);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }

      const corners = [
        p(0, 0, 0),
        p(w, 0, 0),
        p(w, l, 0),
        p(0, l, 0),
        p(0, 0, h),
        p(w, 0, h),
        p(w, l, h),
        p(0, l, h),
      ];
      const edges = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 4],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ];
      ctx.strokeStyle = "rgba(52,71,92,0.72)";
      ctx.lineWidth = 1.25;
      edges.forEach(([startIndex, endIndex]) => {
        const start = corners[startIndex];
        const end = corners[endIndex];
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  function shadeColor(hex, factor) {
    const normalized = hex.replace("#", "");
    const value =
      normalized.length === 3
        ? normalized
            .split("")
            .map((character) => character + character)
            .join("")
        : normalized;
    const red = Number.parseInt(value.slice(0, 2), 16);
    const green = Number.parseInt(value.slice(2, 4), 16);
    const blue = Number.parseInt(value.slice(4, 6), 16);
    const convert = (channel) =>
      Math.max(0, Math.min(255, Math.round(channel * factor)));
    return `rgb(${convert(red)}, ${convert(green)}, ${convert(blue)})`;
  }

  function blendColor(hex, ratio) {
    const normalized = hex.replace("#", "");
    const value =
      normalized.length === 3
        ? normalized
            .split("")
            .map((character) => character + character)
            .join("")
        : normalized;
    const red = Number.parseInt(value.slice(0, 2), 16);
    const green = Number.parseInt(value.slice(2, 4), 16);
    const blue = Number.parseInt(value.slice(4, 6), 16);
    const mix = (channel) =>
      Math.round(channel + (255 - channel) * ratio)
        .toString(16)
        .padStart(2, "0");
    return `#${mix(red)}${mix(green)}${mix(blue)}`;
  }

  function clampValue(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function snapMm(value) {
    return Math.round(value / MANUAL_SNAP_MM) * MANUAL_SNAP_MM;
  }

  function boxesOverlap(a, b, tolerance) {
    const gap = tolerance === undefined ? 1 : tolerance;
    return (
      a.x < b.x + b.dx - gap &&
      a.x + a.dx > b.x + gap &&
      a.y < b.y + b.dy - gap &&
      a.y + a.dy > b.y + gap &&
      a.z < b.z + b.dz - gap &&
      a.z + a.dz > b.z + gap
    );
  }

  function footprintsOverlap(a, b, tolerance) {
    const gap = tolerance === undefined ? 1 : tolerance;
    return (
      a.x < b.x + b.dx - gap &&
      a.x + a.dx > b.x + gap &&
      a.y < b.y + b.dy - gap &&
      a.y + a.dy > b.y + gap
    );
  }

  function convexHull(points) {
    const sorted = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    if (sorted.length < 3) {
      return sorted;
    }
    const cross = (origin, a, b) =>
      (a.x - origin.x) * (b.y - origin.y) -
      (a.y - origin.y) * (b.x - origin.x);
    const lower = [];
    sorted.forEach((point) => {
      while (
        lower.length >= 2 &&
        cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0
      ) {
        lower.pop();
      }
      lower.push(point);
    });
    const upper = [];
    for (let index = sorted.length - 1; index >= 0; index -= 1) {
      const point = sorted[index];
      while (
        upper.length >= 2 &&
        cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0
      ) {
        upper.pop();
      }
      upper.push(point);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  function pointInPolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
      const xi = polygon[i].x;
      const yi = polygon[i].y;
      const xj = polygon[j].x;
      const yj = polygon[j].y;
      if (
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
      ) {
        inside = !inside;
      }
    }
    return inside;
  }

  let importDraft = null;

  const IMPORT_FIELD_ALIASES = {
    boxNo: ["no", "序号", "箱号", "件号", "包装号", "箱号no", "pkgno", "packageno", "caseno", "ctnno", "cartonno"],
    sku: ["货号", "型号", "编号", "编码", "sku", "skucode", "code", "artno", "itemno", "partno"],
    name: ["名称", "货名", "品名", "货物名称", "品名规格", "货描", "货物描述", "name", "item", "itemname", "description", "desc", "product"],
    packageType: ["包装类型", "包装", "包装方式", "类型", "packagetype", "package", "packing"],
    cylinderLength: ["圆柱长度", "管长", "管子长度", "筒长", "cylinderlength", "pipelength", "pipelong"],
    length: ["长", "长度", "长mm", "length", "long", "len", "l"],
    width: ["宽", "宽度", "宽mm", "width", "w", "breadth"],
    height: ["高", "高度", "高mm", "height", "h", "tall"],
    diameter: ["直径", "外径", "直径mm", "diameter", "dia"],
    quantity: ["数量", "件数", "箱数", "托数", "qty", "quantity", "count", "pcs", "pieces", "num", "ctns"],
    weight: ["重量", "单件重量", "单重", "毛重", "净重", "总重", "总毛重", "weight", "grossweight", "netweight", "gw", "g.w", "gwkg"],
    cbm: ["cbm", "体积", "材积", "volume", "meas", "measurement"],
    topLoadKg: ["顶部承重", "顶部可承重", "顶部最大承重", "承重", "可承重", "topload", "toploadkg", "maxload"],
    stackable: ["允许叠放", "可叠放", "能否叠放", "是否可叠放", "叠放", "stackable", "canstack"],
    rotation: ["旋转", "旋转规则", "旋转方式", "翻转", "rotation", "rotate"],
    clearance: ["余量", "安全余量", "间隙", "边距", "clearance", "margin"],
    supportRequired: ["支撑要求", "底部支撑", "支撑比例", "supportrequired", "support"],
    onlyBottom: ["只放柜底", "只能放底层", "仅放底层", "onlybottom", "bottomonly"],
    onlyTop: ["只放上层", "必须上层", "仅放上层", "onlytop", "toponly"],
  };

  const PACKAGE_TYPE_LABELS = {
    carton: "纸箱",
    wooden: "木箱",
    bundle: "捆包",
    pallet: "托盘",
    cylinder: "圆柱/圆管",
    irregular: "异形/其他",
  };

  const ROTATION_LABELS = {
    all: "可全向翻转",
    upright: "只可水平旋转",
    fixed: "不可旋转",
  };

  const TEMPLATE_HEAD = [
    "货号", "名称", "包装类型", "长(mm)", "宽(mm)", "高(mm)",
    "数量(件)", "单件重量(kg)", "允许叠放", "顶部可承重(kg)", "旋转规则", "只放柜底", "必须上层",
  ];

  const EXAMPLE_ROWS = [
    { sku: "A001", name: "阀门纸箱", packageType: "carton", length: 600, width: 400, height: 400, quantity: 180, weight: 12, topLoadKg: 50, rotation: "all" },
    { sku: "A002", name: "管件纸箱", packageType: "carton", length: 800, width: 600, height: 500, quantity: 60, weight: 25, rotation: "upright" },
    { sku: "B001", name: "法兰木箱", packageType: "wooden", length: 1200, width: 1000, height: 900, quantity: 12, weight: 180, rotation: "fixed" },
    { sku: "C001", name: "钢管捆包", packageType: "bundle", length: 5800, width: 300, height: 300, quantity: 8, weight: 420, rotation: "upright" },
    { sku: "D001", name: "管件托盘", packageType: "pallet", length: 1200, width: 1000, height: 1150, quantity: 10, weight: 260, rotation: "upright" },
    { sku: "E001", name: "钢卷", packageType: "cylinder", length: 1200, width: 500, height: 500, diameter: 500, cylinderLength: 1200, cylinderAxis: "length", quantity: 20, weight: 150, rotation: "upright" },
  ];

  const PACKAGE_TYPE_MATCHES = [
    ["纸箱", "carton"], ["carton", "carton"],
    ["木箱", "wooden"], ["木架", "wooden"], ["wooden", "wooden"], ["木", "wooden"],
    ["捆包", "bundle"], ["bundle", "bundle"], ["捆", "bundle"],
    ["托盘", "pallet"], ["pallet", "pallet"], ["托", "pallet"],
    ["圆柱", "cylinder"], ["圆管", "cylinder"], ["cylinder", "cylinder"], ["管", "cylinder"],
    ["异形", "irregular"], ["irregular", "irregular"], ["其他", "irregular"], ["other", "irregular"],
    ["箱", "carton"], ["box", "carton"],
  ];

  const AI_SYSTEM_PROMPT = [
    "你是外贸装柜计算助手，负责把用户提供的货物描述整理成 JSON 数据。",
    "只输出一个 JSON 数组，不要输出任何解释文字或 Markdown 代码块标记。",
    "数组中每个对象代表一种包装，可用字段：",
    "- name: 货物名称或描述（字符串，尽量保留用户原词）",
    '- packageType: 包装类型，只能是 "carton"(纸箱)、"wooden"(木箱)、"bundle"(捆包)、"pallet"(托盘)、"cylinder"(圆柱/圆管)、"irregular"(异形) 之一',
    "- length: 长，毫米数字；width: 宽，毫米数字；height: 高，毫米数字（含底座/托盘总高）",
    "- diameter: 圆柱直径，毫米数字，仅圆柱包装需要；cylinderLength: 圆柱长度，毫米数字，仅圆柱包装需要",
    "- quantity: 数量（件数，整数）",
    "- weight: 单件重量，kg 数字",
    "- stackable: 是否允许被叠放（布尔值；用户说不能叠放/不可叠时为 false，没说就省略）",
    "- topLoadKg: 该包装顶部最多能承受的重量 kg，不确定就省略",
    "- onlyBottom: 必须放柜底；onlyTop: 必须放其他包装上方。均为布尔值，不可同时为 true，不确定就省略",
    '- rotation: 旋转规则，"all"可全向翻转 / "upright"只可水平旋转 / "fixed"不可旋转，不确定就省略',
    "注意：单位统一换算成毫米和 kg（厘米×10，米×1000，吨×1000）。数量缺失时按 1 估算。",
    "长宽高按用户描述顺序合理判断，拿不准时按长≥宽≥高的常见纸箱习惯排。",
    "只输出 JSON 数组。",
  ].join("\n");

  function normalizeHeaderText(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/[（(][^）)]*[)）]/g, "")
      .replace(/[\s\u3000]/g, "")
      .replace(/[-_.\/]*(mm|cms|cm|kgs|kg|毫米|厘米|千克|公斤|件|箱|个|pcs|ea)+$/g, "")
      .replace(/[-_.\/]+$/g, "");
  }

  function matchImportField(header) {
    const normalized = normalizeHeaderText(header);
    if (!normalized) {
      return null;
    }
    const table = Object.entries(IMPORT_FIELD_ALIASES);
    for (const [field, aliases] of table) {
      if (
        aliases.some(
          (alias) => normalizeHeaderText(alias) === normalized
        )
      ) {
        return field;
      }
    }
    for (const [field, aliases] of table) {
      if (
        aliases.some((alias) => {
          const normalizedAlias = normalizeHeaderText(alias);
          if (normalizedAlias.length >= 2 && normalized.includes(normalizedAlias)) {
            return true;
          }
          return (
            normalized.length >= 2 &&
            normalizedAlias.includes(normalized)
          );
        })
      ) {
        return field;
      }
    }
    return null;
  }

  function coerceNumber(value) {
    if (value === null || value === undefined || value === "") {
      return NaN;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : NaN;
    }
    const match = String(value)
      .replace(/[，\s]/g, "")
      .match(/-?\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : NaN;
  }

  function coerceBool(value) {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "number") {
      return value !== 0;
    }
    const text = String(value).trim().toLowerCase();
    if (!text) {
      return undefined;
    }
    if (/(不|勿|禁|no|false|×|✗|^0$)/.test(text)) {
      return false;
    }
    if (/(可|允|是|能|yes|true|√|✓|^1$|y$)/.test(text)) {
      return true;
    }
    return undefined;
  }

  function matchPackageType(value) {
    const text = String(value ?? "").trim().toLowerCase();
    if (!text) {
      return null;
    }
    for (const [needle, type] of PACKAGE_TYPE_MATCHES) {
      if (text.includes(needle)) {
        return type;
      }
    }
    return null;
  }

  function matchRotation(value) {
    const text = String(value ?? "").trim().toLowerCase();
    if (!text) {
      return "all";
    }
    if (/不可旋转|不可翻转|不旋转|不翻转|固定|fixed/.test(text)) {
      return "fixed";
    }
    if (/水平|直立|upright|不可翻|侧放/.test(text)) {
      return "upright";
    }
    return "all";
  }

  function parseSupportRequired(value) {
    const raw = coerceNumber(value);
    if (!Number.isFinite(raw)) {
      return 0.8;
    }
    const ratio = raw > 1 ? raw / 100 : raw;
    return Math.min(1, Math.max(0, ratio));
  }

  function normalizeRecordKeys(entry) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return {};
    }
    const record = {};
    for (const [key, value] of Object.entries(entry)) {
      const field = matchImportField(key);
      if (field && record[field] === undefined) {
        record[field] = value;
      }
    }
    return record;
  }

  function parseBoxNoParts(value) {
    const text = String(value == null ? "" : value).trim();
    if (!text) {
      return null;
    }
    const match = text.match(/^(.*?)(\d+)(\D*)$/);
    if (!match) {
      return { prefix: "", start: null, suffix: text, width: 0 };
    }
    return {
      prefix: match[1].trim(),
      start: Number(match[2]),
      suffix: match[3].trim(),
      width: match[2].length,
    };
  }

  function formatBoxNo(parts, offset) {
    if (!parts) {
      return "";
    }
    if (parts.start === null || parts.start === undefined) {
      return parts.suffix || "";
    }
    const number = String(parts.start + offset);
    const padded = parts.width > 1 ? number.padStart(parts.width, "0") : number;
    return `${parts.prefix || ""}${padded}${parts.suffix || ""}`;
  }

  function parseSupportValue(value) {
    return parseSupportRequired(value);
  }

  function detectDelimiter(text) {
    const line = text.split(/\r?\n/).find((part) => part.trim()) || "";
    const counts = { ",": 0, ";": 0, "\t": 0 };
    let inQuotes = false;
    for (const character of line) {
      if (character === '"') {
        inQuotes = !inQuotes;
      } else if (!inQuotes && character in counts) {
        counts[character] += 1;
      }
    }
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return best && best[1] > 0 ? best[0] : ",";
  }

  function parseCsvText(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "");
    const delimiter = detectDelimiter(clean);
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let index = 0; index < clean.length; index += 1) {
      const character = clean[index];
      if (inQuotes) {
        if (character === '"') {
          if (clean[index + 1] === '"') {
            cell += '"';
            index += 1;
          } else {
            inQuotes = false;
          }
        } else {
          cell += character;
        }
      } else if (character === '"') {
        inQuotes = true;
      } else if (character === delimiter) {
        row.push(cell);
        cell = "";
      } else if (character === "\n") {
        row.push(cell);
        cell = "";
        rows.push(row);
        row = [];
      } else if (character !== "\r") {
        cell += character;
      }
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter((entry) =>
      entry.some((value) => String(value ?? "").trim() !== "")
    );
  }

  function decodeTableText(buffer) {
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    } catch {
      try {
        return new TextDecoder("gbk").decode(buffer);
      } catch {
        return new TextDecoder("utf-8").decode(buffer);
      }
    }
  }

  async function readFileRows(file) {
    const lower = (file.name || "").toLowerCase();
    if (
      lower.endsWith(".csv") ||
      lower.endsWith(".txt") ||
      file.type === "text/csv"
    ) {
      return parseCsvText(decodeTableText(await file.arrayBuffer()));
    }
    if (typeof window.XLSX === "undefined") {
      throw new Error("表格解析组件未加载，请改用 CSV 文件或「粘贴表格」。");
    }
    const buffer = await file.arrayBuffer();
    const workbook = window.XLSX.read(buffer, { type: "array" });
    let bestSheet = null;
    for (const name of workbook.SheetNames) {
      const sheet = workbook.Sheets[name];
      if (!sheet) {
        continue;
      }
      const rows = window.XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        raw: true,
        defval: "",
      });
      const scan = scanTableForHeader(rows);
      if (!scan) {
        continue;
      }
      // 优先选“数据行大多自带尺寸”的表（汇总表），再比表头命中数
      let dimRows = 0;
      for (let index = scan.headerIndex + 1; index < rows.length; index += 1) {
        const rowArray = rows[index] || [];
        const values = {};
        rowArray.forEach((cell, cellIndex) => {
          const field = scan.mapping[cellIndex];
          if (field && values[field] === undefined) {
            values[field] = cell;
          }
        });
        const hasDims = [
          "length",
          "width",
          "height",
          "diameter",
          "cylinderLength",
        ].some((field) => {
          const value = coerceNumber(values[field]);
          return Number.isFinite(value) && value > 0;
        });
        if (hasDims) {
          dimRows += 1;
        }
      }
      const dataRowCount = Math.max(1, rows.length - scan.headerIndex - 1);
      const score = (dimRows / dataRowCount) * 100 + scan.hits.size;
      if (!bestSheet || score > bestSheet.score) {
        bestSheet = { rows, score };
      }
    }
    if (!bestSheet) {
      const fallbackName = workbook.SheetNames[0];
      const fallbackRows = fallbackName
        ? window.XLSX.utils.sheet_to_json(workbook.Sheets[fallbackName], {
            header: 1,
            raw: true,
            defval: "",
          })
        : [];
      bestSheet = {
        rows: fallbackRows.map((row) =>
          (Array.isArray(row) ? row : []).map((cell) =>
            cell === null || cell === undefined ? "" : cell
          )
        ),
        score: 0,
      };
    }
    return bestSheet.rows.map((row) =>
      (Array.isArray(row) ? row : []).map((cell) =>
        cell === null || cell === undefined ? "" : cell
      )
    );
  }

  function buildRowFromRecord(record, index, unitFactor, meaning) {
    const dim = (field) => {
      const value = coerceNumber(record[field]);
      return Number.isFinite(value) ? Math.max(0, value * unitFactor) : 0;
    };
    const plain = (field) => {
      const value = coerceNumber(record[field]);
      return Number.isFinite(value) ? Math.max(0, value) : 0;
    };
    const rawPackageType = String(record.packageType ?? "").trim();
    const matchedType = matchPackageType(rawPackageType);
    let name = String(record.name ?? "").trim();
    const quantity =
      meaning === "perRow"
        ? 1
        : Math.max(1, Math.round(plain("quantity")) || 1);
    const boxParts = parseBoxNoParts(record.boxNo);
    const row = {
      id: createId(),
      sku: String(record.sku ?? "").trim(),
      name,
      packageType: matchedType || "carton",
      length: dim("length"),
      width: dim("width"),
      height: dim("height"),
      diameter: dim("diameter"),
      cylinderLength: dim("cylinderLength"),
      cylinderAxis: "length",
      clearance: dim("clearance"),
      baseHeight: 0,
      dimensionsIncludeBase: true,
      weight: plain("weight"),
      topLoadKg: plain("topLoadKg"),
      stackable: coerceBool(record.stackable) !== false,
      supportRequired: parseSupportValue(record.supportRequired),
      onlyBottom: coerceBool(record.onlyBottom) === true,
      onlyTop: coerceBool(record.onlyTop) === true,
      quantity,
      rotation: matchRotation(record.rotation),
    };
    if (boxParts) {
      row.boxNoStart = boxParts.start;
      row.boxNoPrefix = boxParts.prefix;
      row.boxNoSuffix = boxParts.suffix;
      row.boxNoWidth = boxParts.width;
      row.boxNos = Array.from({ length: quantity }, (_, piece) =>
        formatBoxNo(boxParts, piece)
      );
    }

    // 装箱单里 Item 列常是纯序号：优先用第二名称列（TYPE / 描述），再用类型描述
    if ((!name || /^\d+(\.\d+)?$/.test(name)) && record.__nameAlt) {
      name = String(record.__nameAlt);
      row.name = name;
    }
    if (/^\d+(\.\d+)?$/.test(name) && rawPackageType && !matchedType) {
      name = rawPackageType;
      row.name = name;
    }
    if (!row.name) {
      row.name = row.sku || `货物 ${index + 1}`;
    }
    if (!row.sku) {
      row.sku = `SKU-${String(index + 1).padStart(3, "0")}`;
    }

    // 管类货物（PIPE / TUBE / 圆管等）截面接近方形时按圆柱识别
    const pipeText = `${name} ${row.sku} ${rawPackageType}`.toLowerCase();
    const looksPipe =
      /(^|[^a-z])(pipe|pipes|tube|tubing)([^a-z]|$)/.test(pipeText) ||
      /圆管|钢管|无缝管|焊管|管道|管子|长管/.test(pipeText);
    const looksSquareTube = /方管|矩形管|square|rect/.test(pipeText);
    if (
      looksPipe &&
      !looksSquareTube &&
      row.packageType !== "cylinder" &&
      row.width > 0 &&
      row.height > 0 &&
      row.length > 0 &&
      Math.abs(row.width - row.height) <=
        Math.max(row.width, row.height) * 0.2
    ) {
      row.packageType = "cylinder";
      row.diameter = Math.max(row.width, row.height);
      row.cylinderLength = row.length;
      row.cylinderAxis = "length";
    }

    if (row.packageType === "cylinder") {
      if (!row.diameter) {
        row.diameter = Math.max(row.width, row.height);
      }
      if (!row.cylinderLength) {
        row.cylinderLength = row.length;
      }
      if (!row.diameter || !row.cylinderLength) {
        row.packageType = "carton";
        row.diameter = 0;
        row.cylinderLength = 0;
      }
    } else {
      row.diameter = 0;
      row.cylinderLength = 0;
      if (["wooden", "pallet"].includes(row.packageType)) {
        row.baseHeight = 100;
      }
    }

    return row;
  }

  function buildImportDraft(records, unitFactor, meaning) {
    let rows = [];
    const skipped = [];
    records.forEach((record) => {
      const row = buildRowFromRecord(record, rows.length, unitFactor, meaning);
      const hasDims =
        row.packageType === "cylinder"
          ? row.diameter > 0 && row.cylinderLength > 0
          : row.length > 0 && row.width > 0 && row.height > 0;
      if (hasDims) {
        rows.push(row);
      } else {
        skipped.push(row.name);
      }
    });

    // 每行=1箱时，同名称同尺寸同重量的行合并为一项，箱数累加
    if (meaning === "perRow") {
      const merged = new Map();
      for (const row of rows) {
        const key = [
          row.name,
          row.packageType,
          row.length,
          row.width,
          row.height,
          row.diameter,
          row.cylinderLength,
          row.weight,
        ].join("|");
        if (merged.has(key)) {
          const target = merged.get(key);
          target.quantity += 1;
          if (row.boxNos && row.boxNos.length) {
            target.boxNos = (target.boxNos || []).concat(row.boxNos);
          }
        } else {
          merged.set(key, row);
        }
      }
      rows = [...merged.values()];
    }

    if (!rows.length) {
      throw new Error("没有识别到任何包含尺寸的货物数据。");
    }
    importDraft = rows;
    renderImportPreview(skipped, meaning);
  }

  function detectHeaderUnit(headerRow) {
    const text = (headerRow || [])
      .map((cell) => String(cell ?? "").toLowerCase())
      .join(" ");
    if (/mm|毫米/.test(text)) {
      return 1;
    }
    if (/cm|厘米/.test(text)) {
      return 10;
    }
    if (/(^|[^a-z])m([^a-z]|$)|米/.test(text)) {
      return 1000;
    }
    return null;
  }

  function scanTableForHeader(rows) {
    for (let index = 0; index < Math.min(rows.length, 12); index += 1) {
      const candidate = (rows[index] || []).map(matchImportField);
      const hits = new Set(candidate.filter(Boolean));
      const hasBox =
        hits.has("length") && hits.has("width") && hits.has("height");
      const hasPipe = hits.has("diameter") && hits.has("cylinderLength");
      if (hasBox || hasPipe) {
        return { headerIndex: index, mapping: candidate, hits };
      }
    }
    return null;
  }

  function resolveQuantityMeaning(hits) {
    const setting = elements.importQtyMeaning.value;
    if (setting === "cartons" || setting === "perRow") {
      return setting;
    }
    // 装箱单通常带 CBM/体积列且毛重为整箱重量：每行就是一箱
    return hits.has("cbm") ? "perRow" : "cartons";
  }

  function applyParsedTable(rows) {
    const scan = scanTableForHeader(rows);
    if (!scan) {
      throw new Error(
        "未找到表头行：表格需包含「长、宽、高」列（圆柱类可用「直径、圆柱长度」），建议同时提供「数量」和「单件重量」。"
      );
    }
    const { headerIndex, mapping, hits } = scan;

    const records = [];
    for (let index = headerIndex + 1; index < rows.length; index += 1) {
      const rowArray = rows[index] || [];
      if (
        !rowArray.some((cell) => String(cell ?? "").trim() !== "")
      ) {
        continue;
      }
      const record = {};
      let nameAlt = null;
      rowArray.forEach((cell, cellIndex) => {
        const field = mapping[cellIndex];
        const text = String(cell ?? "").trim();
        if (!field || text === "") {
          return;
        }
        if (record[field] === undefined) {
          record[field] = cell;
        } else if (
          (field === "name" || field === "packageType") &&
          nameAlt === null &&
          !matchPackageType(text)
        ) {
          // 同名字段的第二列（如 TYPE / Item Description）：留作名称备选
          nameAlt = text;
        }
      });
      if (nameAlt !== null) {
        record.__nameAlt = nameAlt;
      }
      records.push(record);
    }
    if (!records.length) {
      throw new Error("表头下没有数据行。");
    }
    const detected = detectHeaderUnit(rows[headerIndex]);
    const factor = detected || Number(elements.importUnit.value) || 1;
    if (detected) {
      elements.importUnit.value = String(detected);
    }
    buildImportDraft(records, factor, resolveQuantityMeaning(hits));
  }

  function renderImportPreview(skippedNames, meaning) {
    const rows = importDraft || [];
    const totalQuantity = rows.reduce(
      (sum, row) => sum + (row.quantity || 0),
      0
    );
    const totalCbm = rows.reduce((sum, row) => {
      const unitCbm =
        row.packageType === "cylinder"
          ? (Math.PI * (row.diameter / 2) ** 2 * row.cylinderLength) /
            1000000000
          : (row.length * row.width * row.height) / 1000000000;
      return sum + unitCbm * (row.quantity || 0);
    }, 0);

    elements.importTotal.hidden = false;
    elements.importTotal.textContent = `识别 ${rows.length} 项 / ${formatInteger(
      totalQuantity
    )} ${meaning === "perRow" ? "箱" : "件"} / ${formatNumber(
      totalCbm,
      3
    )} CBM${meaning === "perRow" ? "（每行按 1 箱计）" : ""}`;

    const shown = rows.slice(0, 10);
    elements.importPreviewBody.innerHTML =
      shown
        .map((row) => {
          const ok =
            row.packageType === "cylinder"
              ? row.diameter > 0 && row.cylinderLength > 0
              : row.length > 0 && row.width > 0 && row.height > 0;
          const dims =
            row.packageType === "cylinder"
              ? `⌀${Math.round(row.diameter)} × ${Math.round(
                  row.cylinderLength
                )}`
              : `${Math.round(row.length)} × ${Math.round(
                  row.width
                )} × ${Math.round(row.height)}`;
          return `
            <tr>
              <td>${ok ? "✓" : "⚠ 尺寸不全"}</td>
              <td>${escapeHtml(row.name)}</td>
              <td>${dims}</td>
              <td>${formatInteger(row.quantity)}</td>
              <td>${formatNumber(row.weight, 1)}</td>
              <td>${escapeHtml(
                PACKAGE_TYPE_LABELS[row.packageType] || "纸箱"
              )} · ${row.stackable ? "可叠" : "禁叠"}</td>
            </tr>
          `;
        })
        .join("") +
      (rows.length > shown.length
        ? `<tr><td colspan="6">… 其余 ${rows.length - shown.length} 项</td></tr>`
        : "");

    elements.importPreview.hidden = false;
    elements.importApplyButton.disabled = false;
    clearImportError();
    if (skippedNames && skippedNames.length) {
      showImportError(
        `已跳过 ${skippedNames.length} 项没有尺寸的数据：${skippedNames
          .slice(0, 3)
          .join("、")}`
      );
    }
  }

  function showImportError(message) {
    elements.importError.textContent = message;
    elements.importError.hidden = false;
  }

  function clearImportError() {
    elements.importError.hidden = true;
    elements.importError.textContent = "";
  }

  function handleImportTabClick(event) {
    const button = event.target.closest("[data-itab]");
    if (!button) {
      return;
    }
    elements.importTabs
      .querySelectorAll("[data-itab]")
      .forEach((tab) => tab.classList.toggle("active", tab === button));
    elements.importPanes.forEach((pane) => {
      pane.hidden = pane.dataset.pane !== button.dataset.itab;
    });
  }

  function openImportModal() {
    clearImportError();
    importDraft = null;
    elements.importUnit.value = "1";
    elements.importQtyMeaning.value = "auto";
    elements.importPreview.hidden = true;
    elements.importTotal.hidden = true;
    elements.importApplyButton.disabled = true;
    const config = loadAiConfig();
    if (!elements.aiEndpoint.value) {
      elements.aiEndpoint.value = config.endpoint;
    }
    if (!elements.aiModel.value) {
      elements.aiModel.value = config.model;
    }
    if (!elements.aiKey.value && config.key) {
      elements.aiKey.value = config.key;
    }
    elements.importModal.hidden = false;
  }

  function closeImportModal() {
    elements.importModal.hidden = true;
  }

  async function handleImportFile(event) {
    event.preventDefault();
    const files =
      (event.dataTransfer && event.dataTransfer.files) ||
      (event.target && event.target.files);
    const file = files && files[0];
    if (!file) {
      return;
    }
    clearImportError();
    try {
      const rows = await readFileRows(file);
      applyParsedTable(rows);
    } catch (error) {
      showImportError(error.message || "文件解析失败。");
    } finally {
      elements.importFileInput.value = "";
    }
  }

  function handlePasteParse() {
    clearImportError();
    const text = elements.pasteArea.value.trim();
    if (!text) {
      showImportError("请先粘贴表格文本。");
      return;
    }
    try {
      applyParsedTable(parseCsvText(text));
    } catch (error) {
      showImportError(error.message || "文本解析失败。");
    }
  }

  async function handleClipboardParse() {
    clearImportError();
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        throw new Error("unsupported");
      }
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        showImportError("剪贴板是空的。请先在 Excel 里选中表头和数据，按 Ctrl+C 复制。");
        return;
      }
      elements.pasteArea.value = text.trim();
      handlePasteParse();
    } catch {
      showImportError(
        "无法读取剪贴板（浏览器未授权或不支持）。请在文本框里按 Ctrl+V 粘贴后点「解析文本」。"
      );
    }
  }

  function loadAiConfig() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(AI_STORAGE_KEY) || "null"
      );
      return { ...AI_DEFAULTS, ...(saved || {}) };
    } catch {
      return { ...AI_DEFAULTS };
    }
  }

  function saveAiConfig(config) {
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Local storage can be unavailable in strict file:// contexts.
    }
  }

  function extractJsonArray(text) {
    const raw = String(text || "").trim();
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = fenced ? fenced[1] : raw;
    const start = body.indexOf("[");
    const end = body.lastIndexOf("]");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("大模型没有返回有效的 JSON 数据。");
    }
    const parsed = JSON.parse(body.slice(start, end + 1));
    if (Array.isArray(parsed)) {
      return parsed;
    }
    if (parsed && typeof parsed === "object") {
      for (const key of ["items", "data", "list", "rows", "goods", "cargo"]) {
        if (Array.isArray(parsed[key])) {
          return parsed[key];
        }
      }
    }
    throw new Error("大模型返回的内容不是货物数组。");
  }

  async function runAiImport() {
    const text = elements.aiTextArea.value.trim();
    if (!text) {
      showImportError("请先粘贴需要整理的货物描述或表格文本。");
      return;
    }
    const config = {
      endpoint: elements.aiEndpoint.value.trim() || AI_DEFAULTS.endpoint,
      model: elements.aiModel.value.trim() || AI_DEFAULTS.model,
      key: elements.aiKey.value.trim(),
    };
    saveAiConfig(config);
    if (!config.key) {
      showImportError(
        "请先填写 API Key（智谱开放平台、DeepSeek 等平台可免费申请）。"
      );
      return;
    }
    if (!/^https?:\/\//i.test(config.endpoint)) {
      showImportError("接口地址需以 http(s):// 开头。");
      return;
    }

    clearImportError();
    elements.aiParseButton.disabled = true;
    const originalLabel = elements.aiParseButton.textContent;
    elements.aiParseButton.textContent = "大模型解析中…";

    try {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.key}`,
        },
        body: JSON.stringify({
          model: config.model,
          temperature: 0.1,
          messages: [
            { role: "system", content: AI_SYSTEM_PROMPT },
            { role: "user", content: text },
          ],
        }),
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(
          `接口返回 ${response.status}${detail ? "：" + detail.slice(0, 260) : ""}`
        );
      }
      const data = await response.json();
      const content =
        (data.choices &&
          data.choices[0] &&
          data.choices[0].message &&
          data.choices[0].message.content) ||
        (data.choices && data.choices[0] && data.choices[0].text) ||
        (data.output && data.output.text);
      if (!content) {
        throw new Error("接口响应中没有对话内容。");
      }
      const records = extractJsonArray(content).map(normalizeRecordKeys);
      buildImportDraft(records, Number(elements.importUnit.value) || 1);
    } catch (error) {
      showImportError(
        `AI 解析失败：${
          error && error.message ? error.message : "网络或接口错误"
        }。若为浏览器跨域(CORS)限制，请更换支持跨域的接口地址，或改用「粘贴表格」导入。`
      );
    } finally {
      elements.aiParseButton.disabled = false;
      elements.aiParseButton.textContent = originalLabel;
    }
  }

  function applyImport() {
    if (!importDraft || !importDraft.length) {
      return;
    }
    const incoming = importDraft.map((row) => ({ ...row }));
    state.rows =
      elements.importMode.value === "append"
        ? [...state.rows, ...incoming]
        : incoming;
    importDraft = null;
    renderCargoRows();
    invalidateManualCopies();
    saveState();
    closeImportModal();
    showToast(`已导入 ${incoming.length} 项货物，开始计算装柜方案。`);
    calculate();
  }

  function loadExampleList() {
    state.rows = EXAMPLE_ROWS.map((row) => ({
      ...DEFAULT_ROW,
      ...row,
      id: createId(),
    }));
    state.container = { ...CONTAINERS["40HQ"] };
    state.planMode = "single";
    state.autoGroup = true;
    setContainerInputs();
    renderCargoRows();
    invalidateManualCopies();
    calculate();
    showToast("已载入示例清单：6 种货物 290 件，已按 40HQ 计算。");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildListAoa() {
    const aoa = [TEMPLATE_HEAD];
    collectRows().forEach((row) => {
      aoa.push([
        row.sku,
        row.name,
        PACKAGE_TYPE_LABELS[row.packageType] || "纸箱",
        row.length,
        row.width,
        row.height,
        row.quantity,
        row.weight,
        row.stackable ? "是" : "否",
        row.topLoadKg || "",
        ROTATION_LABELS[row.rotation] || "可全向翻转",
        row.onlyBottom ? "是" : "否",
        row.onlyTop ? "是" : "否",
      ]);
    });
    return aoa;
  }

  function downloadAoa(aoa, filename) {
    if (typeof window.XLSX !== "undefined" && window.XLSX.writeFile) {
      const sheet = window.XLSX.utils.aoa_to_sheet(aoa);
      sheet["!cols"] = aoa[0].map(() => ({ wch: 14 }));
      const book = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(book, sheet, "装柜清单");
      window.XLSX.writeFile(book, filename);
      return;
    }
    const csv = aoa
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.replace(/\.xlsx$/, ".csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function downloadTemplate() {
    downloadAoa(
      [
        TEMPLATE_HEAD,
        ["A001", "纸箱A", "纸箱", 600, 400, 400, 300, 12, "是", 50, "可全向翻转"],
        ["A002", "纸箱B", "纸箱", 800, 600, 500, 120, 25, "是", "", "只可水平旋转"],
        ["B001", "配件木箱", "木箱", 1200, 1000, 900, 40, 180, "否", "", "不可旋转"],
      ],
      "装柜清单模板.xlsx"
    );
  }

  function exportCargoList() {
    downloadAoa(buildListAoa(), "装柜货物清单.xlsx");
    showToast("清单已导出，编辑后可通过「导入清单」重新导入。");
  }

  function bindEvents() {
    elements.containerSelect.addEventListener("change", handleContainerSelect);
    elements.planMode.addEventListener("change", handlePlanModeChange);
    [
      elements.mixBigCount,
      elements.smallWidth,
      elements.smallLength,
      elements.smallHeight,
      elements.smallPayload,
      elements.autoGroupInput,
    ].forEach((input) => input.addEventListener("input", handleMixInput));
    elements.autoGroupInput.addEventListener("change", handleMixInput);
    [
      elements.containerWidth,
      elements.containerLength,
      elements.containerHeight,
      elements.containerPayload,
      elements.longCargoWidthColumns,
      elements.longCargoLengthPositions,
      elements.longCargoMaxLayers,
      elements.longCargoAllowed,
      elements.allowStacking,
      elements.defaultTopLoadKg,
    ].forEach((input) => input.addEventListener("input", handleContainerInput));
    elements.longCargoAllowed.addEventListener(
      "change",
      handleContainerInput
    );
    elements.allowStacking.addEventListener(
      "change",
      handleContainerInput
    );
    elements.cargoRows.addEventListener("input", handleCargoInput);
    elements.cargoRows.addEventListener("change", handleCargoInput);
    elements.cargoRows.addEventListener("click", handleCargoClick);
    elements.addCargoButton.addEventListener("click", addCargoRow);
    elements.importListButton.addEventListener("click", openImportModal);
    elements.exportListButton.addEventListener("click", exportCargoList);
    elements.downloadTemplateButton.addEventListener("click", downloadTemplate);
    elements.exampleButton.addEventListener("click", loadExampleList);
    elements.importCloseButton.addEventListener("click", closeImportModal);
    elements.importCancelButton.addEventListener("click", closeImportModal);
    elements.importApplyButton.addEventListener("click", applyImport);
    elements.importTabs.addEventListener("click", handleImportTabClick);
    elements.importFileInput.addEventListener("change", handleImportFile);
    elements.dropZone.addEventListener("click", () =>
      elements.importFileInput.click()
    );
    elements.dropZone.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        elements.importFileInput.click();
      }
    });
    ["dragenter", "dragover"].forEach((type) =>
      elements.dropZone.addEventListener(type, (event) => {
        event.preventDefault();
        elements.dropZone.classList.add("dragover");
      })
    );
    elements.dropZone.addEventListener("dragleave", () => {
      elements.dropZone.classList.remove("dragover");
    });
    // 全页拖入：文件落到页面任何位置都能导入，也避免浏览器直接打开文件
    ["dragover", "drop"].forEach((type) =>
      document.addEventListener(type, (event) => {
        event.preventDefault();
        if (type === "drop") {
          elements.dropZone.classList.remove("dragover");
          if (elements.importModal.hidden) {
            openImportModal();
          }
          handleImportFile(event);
        }
      })
    );
    elements.parsePasteButton.addEventListener("click", handlePasteParse);
    elements.clipboardButton.addEventListener("click", handleClipboardParse);
    elements.aiParseButton.addEventListener("click", runAiImport);
    elements.importModal.addEventListener("click", (event) => {
      if (event.target === elements.importModal) {
        closeImportModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        const tag = String(
          (event.target && event.target.tagName) || ""
        ).toLowerCase();
        if (
          state.manualMode &&
          tag !== "input" &&
          tag !== "textarea" &&
          tag !== "select"
        ) {
          event.preventDefault();
          undoManual();
          return;
        }
      }
      if (event.key === "Escape" && !elements.importModal.hidden) {
        closeImportModal();
      }
      if (event.key === "Escape" && elements.shareModal && !elements.shareModal.hidden) {
        closeShareModal();
      }
    });
    elements.calculateButton.addEventListener("click", () => {
      invalidateManualCopies();
      calculate();
    });
    elements.installButton.addEventListener("click", installApp);
    elements.shareButton.addEventListener("click", sharePlan);
    if (elements.shareModal) {
      elements.shareModal.addEventListener("click", (event) => {
        if (event.target === elements.shareModal) {
          closeShareModal();
        }
      });
      elements.shareCloseButton.addEventListener("click", closeShareModal);
      elements.shareModalCloseButton.addEventListener("click", closeShareModal);
      elements.shareCopyButton.addEventListener("click", async () => {
        const link = elements.shareLinkArea.value;
        elements.shareLinkArea.focus();
        elements.shareLinkArea.select();
        let copied = false;
        try {
          copied = await copyText(link);
        } catch {
          copied = false;
        }
        if (!copied) {
          try {
            copied = document.execCommand("copy");
          } catch {
            copied = false;
          }
        }
        showToast(copied ? "链接已复制。" : "复制失败，请长按链接手动复制。");
      });
    }
    elements.resetButton.addEventListener("click", resetApp);
    elements.exportButton.addEventListener("click", exportCsv);
    elements.printButton.addEventListener("click", () => window.print());
    elements.containerTabs.addEventListener("click", handleTabClick);
    elements.viewResetButton.addEventListener("click", () =>
      renderer.setView(state.viewMode)
    );
    elements.fullscreenButton.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        elements.canvasWrap.requestFullscreen().catch(() => {
          showToast("当前浏览器未允许全屏。");
        });
      } else {
        document.exitFullscreen();
      }
    });
    elements.viewSwitch.addEventListener("click", (event) => {
      const button = event.target.closest("[data-view]");
      if (!button) {
        return;
      }
      state.viewMode = button.dataset.view;
      renderer.setView(state.viewMode);
      saveState();
    });
    elements.manualToggle.addEventListener("click", () =>
      setManualMode(!state.manualMode)
    );
    elements.manualAddButton.addEventListener("click", () =>
      setManualAddArmed(!renderer.addArmed)
    );
    elements.manualRotateButton.addEventListener("click", rotateSelectedManual);
    elements.manualRaiseButton.addEventListener("click", () =>
      nudgeSelectedManual("z", 1)
    );
    elements.manualLowerButton.addEventListener("click", () =>
      nudgeSelectedManual("z", -1)
    );
    elements.manualWidthMinus.addEventListener("click", () =>
      nudgeSelectedManual("x", -1)
    );
    elements.manualWidthPlus.addEventListener("click", () =>
      nudgeSelectedManual("x", 1)
    );
    elements.manualLengthMinus.addEventListener("click", () =>
      nudgeSelectedManual("y", -1)
    );
    elements.manualLengthPlus.addEventListener("click", () =>
      nudgeSelectedManual("y", 1)
    );
    elements.labelToggle.addEventListener("change", (event) => {
      state.showLabels = event.target.checked;
      if (renderer) {
        renderer.setShowLabels(state.showLabels);
      }
      saveState();
    });
    elements.manualDropButton.addEventListener("click", dropSelectedManual);
    elements.manualDeleteButton.addEventListener("click", deleteSelectedManual);
    elements.manualMoveButton.addEventListener("click", moveSelectedManualToContainer);
    elements.manualCollapseButton.addEventListener("click", () => {
      manualCollapsed = !manualCollapsed;
      applyManualCollapsed();
      refreshManualPanel();
    });
    elements.manualClearButton.addEventListener("click", clearManualItems);
    elements.manualImportButton.addEventListener("click", importPlanToManual);
    elements.manualAddBigButton.addEventListener("click", () =>
      addManualContainer("big")
    );
    elements.manualAddSmallButton.addEventListener("click", () =>
      addManualContainer("small")
    );
    elements.manualDeleteContainerButton.addEventListener(
      "click",
      deleteManualContainer
    );
    elements.manualUndoButton.addEventListener("click", undoManual);
    [
      elements.manualLength,
      elements.manualWidth,
      elements.manualHeight,
      elements.manualWeight,
    ].forEach((input) => {
      input.addEventListener("input", () => {
        if (state.manualMode && renderer.addArmed) {
          renderer.setManualDraft(manualBoxFromDraft(readManualDraft()));
        }
      });
    });
    if (elements.manualCargoSelect) {
      elements.manualCargoSelect.addEventListener("change", (event) => {
        manualCargoPick = event.target.value;
        applyCargoPick();
      });
    }
    document.addEventListener("keydown", (event) => {
      if (!state.manualMode || !elements.importModal.hidden) {
        return;
      }
      const tag = (event.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") {
        return;
      }
      if (event.key === "Escape") {
        if (renderer.addArmed) {
          setManualAddArmed(false);
        } else {
          renderer.selectManual(null);
          refreshManualPanel();
        }
        return;
      }
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        renderer.selectedManualId
      ) {
        event.preventDefault();
        deleteSelectedManual();
        return;
      }
      if (event.key === "r" || event.key === "R") {
        rotateSelectedManual();
        return;
      }
      if (!renderer.selectedManualId) {
        return;
      }
      if (event.shiftKey && event.key === "ArrowUp") {
        event.preventDefault();
        nudgeSelectedManual("z", 1);
        return;
      }
      if (event.shiftKey && event.key === "ArrowDown") {
        event.preventDefault();
        nudgeSelectedManual("z", -1);
        return;
      }
      if (event.key === "PageUp" || event.key === "PageDown") {
        event.preventDefault();
        nudgeSelectedManual("z", event.key === "PageUp" ? 1 : -1);
        return;
      }
      const arrowMoves = {
        ArrowLeft: ["x", -1],
        ArrowRight: ["x", 1],
        ArrowUp: ["y", -1],
        ArrowDown: ["y", 1],
      };
      const arrowMove = arrowMoves[event.key];
      if (arrowMove) {
        event.preventDefault();
        nudgeSelectedManual(arrowMove[0], arrowMove[1]);
      }
    });
    document.addEventListener("fullscreenchange", () => {
      window.setTimeout(() => renderer.resize(), 80);
    });
    window.addEventListener("resize", () => {
      renderer.resize();
    });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      elements.installButton.hidden = false;
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      elements.installButton.hidden = true;
      showToast("柜满载已安装到当前设备。");
    });
  }

  async function init() {
    if (pendingCompressedShare) {
      const shared = await decodeCompressedShare(pendingCompressedShare);
      pendingCompressedShare = "";
      if (shared) {
        Object.assign(state, shared, { result: null, manualMode: false });
      }
    }
    setContainerInputs();
    renderCargoRows();
    bindEvents();
    renderer = new ContainerRenderer(
      elements.canvas,
      elements.canvasWrap,
      elements.viewAngle
    );
    renderer.onManualAdd = (position) => addManualAt(position);
    renderer.onManualSelectionChange = () => refreshManualPanel();
    renderer.onManualDragStart = () => {
      dragStartSnapshot = snapshotManualState();
    };
    renderer.onManualChange = () => {
      if (dragStartSnapshot) {
        if (
          JSON.stringify(dragStartSnapshot) !==
          JSON.stringify(snapshotManualState())
        ) {
          pushManualHistory(dragStartSnapshot);
        }
        dragStartSnapshot = null;
      }
      refreshManualPanel();
      saveState();
    };
    renderer.setShowLabels(state.showLabels === true);
    if (elements.labelToggle) {
      elements.labelToggle.checked = state.showLabels === true;
    }
    renderer.setView(state.viewMode || "iso");
    showEmpty();

    // A first calculation makes the initial screen immediately useful.
    calculate({ preserveExtras: true });
    if (openedSharedPlan) {
      trimSharedResultToManualPlan();
      refreshResultDisplay();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
      // 分享时正在看的柜必须原样打开，不能因为别的柜有微调就跳到那一柜
      const tabCount =
        state.result && state.result.containers
          ? state.result.containers.length
          : 0;
      const sharedTab = Number(sharedPlanActiveTab);
      if (
        Number.isFinite(sharedTab) &&
        sharedTab >= 0 &&
        sharedTab < tabCount &&
        sharedTab !== state.activeTab
      ) {
        state.activeTab = sharedTab;
        renderActiveContainer();
      }
      saveState();
      const list = manualItems();
      const overridden =
        state.manualOverride[String(state.activeTab)] === true;
      const totalUnits = state.rows.reduce(
        (sum, row) => sum + (Number(row.quantity) || 0),
        0
      );
      const summary = `${state.rows.length} 项 / ${formatInteger(totalUnits)} 件`;
      if (list.length || overridden) {
        setManualMode(true);
        if (renderer && list.length) {
          renderer.selectManual(list[0].id);
        }
        showToast(`已打开分享方案（${summary}，含手动微调位置），可继续拖动调整。`);
      } else {
        showToast(`已打开分享方案（${summary}），可继续修改或重新计算。`);
      }
    }
    if (sharedPlanFailed) {
      showToast(sharedPlanFailed);
    }
    window.addEventListener("hashchange", () => {
      if (/(?:^#|&)(?:plan|zplan)=/.test(window.location.hash)) {
        window.location.reload();
      }
    });
    registerServiceWorker();
    window.setTimeout(() => renderer.resize(), 180);
  }


  init();
})();
