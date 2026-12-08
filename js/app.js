// メダル鋳造メーカー メインアプリケーション制御・タングステン＆合金合成・熱力学シミュレーション
import {
  METALS,
  ALLOY_PRESETS,
  buildMaterialFromRecipe,
  getMedalWeightGrams,
  getDemoldTemp,
} from './metals.js?v=20261208b';
import { audio } from './audio.js?v=20261208b';
import { FoundryStage } from './furnaceCanvas.js?v=20261208b';

const STORAGE_KEY = 'medal_casting_collection_v1';
const AMBIENT_TEMP = 25;
const MAX_ALLOY_METALS = 4;

// アプリ全体のリアクティブ状態
const state = {
  stage: 'select', // 'select' | 'furnace' | 'pour' | 'cool' | 'inspect'
  selectMode: 'pure', // 'pure' | 'alloy'
  recipe: [{ id: 'silver', ratio: 100 }],
  metal: buildMaterialFromRecipe([{ id: 'silver', ratio: 100 }]),
  ingotsCharged: false,

  // 溶鉱炉・温度パラメータ
  tempC: AMBIENT_TEMP,
  burnerPower: 0, // 0..1
  autoTemp: false,
  argonShield: false,
  meltProgress: 0, // 0..1
  overheatPenalty: 0,
  oxidationPenalty: 0,

  // 注湯パラメータ
  pourTilt: 0, // 0..1
  isHoldingPour: false,
  pourRate: 0, // 0..1
  moldFill: 0, // 0..1
  pourTempSum: 0,
  pourTempWeight: 0,
  pourStability: 100, // 0..100

  // 冷却パラメータ
  coolingMode: 'air', // 'air' | 'quench'
  solidProgress: 0, // 0..1
  coolStartTemp: 1000,

  // 完成・鑑賞パラメータ
  finish: 'polished', // 'raw' | 'polished' | 'antiqued'
  inspectTiltX: -0.28,
  inspectTiltY: -0.34,
  qualityScore: 95,
  qualityPreview: 95,
  scoreDetail: { temp: 45, flow: 35, process: 20, grade: 'S', title: '' },
  currentGalleryId: null,
};

let collection = [];
let toastTimer = null;

function getMinTemp() {
  return state.metal.minDisplayTemp ?? AMBIENT_TEMP;
}

function getMaxTemp() {
  return state.metal.maxFurnaceTemp || 1950;
}

// DOM参照
const el = {
  canvas: document.getElementById('foundry-canvas'),
  toast: document.getElementById('stage-toast'),
  stepPills: document.querySelectorAll('.step-pill'),
  btnSound: document.getElementById('btn-sound'),
  btnReset: document.getElementById('btn-reset'),

  // テレメトリー
  teleDot: document.getElementById('tele-metal-dot'),
  teleName: document.getElementById('tele-metal-name'),
  telePhase: document.getElementById('tele-phase-badge'),
  teleTemp: document.getElementById('tele-temp'),
  teleHint: document.getElementById('tele-target-hint'),
  pyroOptimal: document.getElementById('pyro-optimal-band'),
  pyroOverheat: document.getElementById('pyro-overheat-band'),
  pyroMeltMarker: document.getElementById('pyro-melt-marker'),
  pyroMeltLabel: document.getElementById('pyro-melt-label'),
  pyroFill: document.getElementById('pyro-fill'),
  pyroNeedle: document.getElementById('pyro-needle'),
  pyroScale: document.getElementById('pyro-scale'),

  // 各ステップパネル
  panels: {
    select: document.getElementById('panel-select'),
    furnace: document.getElementById('panel-furnace'),
    pour: document.getElementById('panel-pour'),
    cool: document.getElementById('panel-cool'),
    inspect: document.getElementById('panel-inspect'),
  },

  // Step 1
  btnModePure: document.getElementById('btn-mode-pure'),
  btnModeAlloy: document.getElementById('btn-mode-alloy'),
  selectDesc: document.getElementById('select-desc'),
  metalGrid: document.getElementById('metal-grid'),
  alloyPanel: document.getElementById('alloy-panel'),
  alloyPresetRow: document.getElementById('alloy-preset-row'),
  recipeList: document.getElementById('recipe-list'),
  btnEqualRatio: document.getElementById('btn-equal-ratio'),
  detailName: document.getElementById('detail-name'),
  detailDiff: document.getElementById('detail-diff'),
  detailFormula: document.getElementById('detail-formula'),
  detailPlasma: document.getElementById('detail-plasma'),
  detailCryo: document.getElementById('detail-cryo'),
  detailDesc: document.getElementById('detail-desc'),
  specMpLabel: document.getElementById('spec-mp-label'),
  specMp: document.getElementById('spec-mp'),
  specOpt: document.getElementById('spec-opt'),
  specDensity: document.getElementById('spec-density'),
  specWeight: document.getElementById('spec-weight'),
  btnCharge: document.getElementById('btn-charge'),

  // Step 2
  tiWarning: document.getElementById('titanium-warning'),
  shieldWarningText: document.getElementById('shield-warning-text'),
  burnerSlider: document.getElementById('burner-slider'),
  burnerValue: document.getElementById('burner-value'),
  presetBtns: document.querySelectorAll('.btn-preset'),
  chkAutoTemp: document.getElementById('chk-auto-temp'),
  chkArgon: document.getElementById('chk-argon'),
  meltPercent: document.getElementById('melt-percent'),
  meltBar: document.getElementById('melt-bar'),
  furnaceStatus: document.getElementById('furnace-status-text'),
  btnToPour: document.getElementById('btn-to-pour'),

  // Step 3
  btnHoldPour: document.getElementById('btn-hold-pour'),
  tiltSlider: document.getElementById('tilt-slider'),
  tiltValue: document.getElementById('tilt-value'),
  pourPercent: document.getElementById('pour-percent'),
  pourBar: document.getElementById('pour-bar'),
  pourTempVal: document.getElementById('pour-temp-val'),
  pourStabilityVal: document.getElementById('pour-stability-val'),
  btnToCool: document.getElementById('btn-to-cool'),

  // Step 4
  coolDesc: document.getElementById('cool-desc'),
  btnCoolAir: document.getElementById('btn-cool-air'),
  btnCoolQuench: document.getElementById('btn-cool-quench'),
  coolAirIcon: document.getElementById('cool-air-icon'),
  coolAirTitle: document.getElementById('cool-air-title'),
  coolAirDesc: document.getElementById('cool-air-desc'),
  coolQuenchIcon: document.getElementById('cool-quench-icon'),
  coolQuenchTitle: document.getElementById('cool-quench-title'),
  coolQuenchDesc: document.getElementById('cool-quench-desc'),
  solidPercent: document.getElementById('solid-percent'),
  solidBar: document.getElementById('solid-bar'),
  coolTempText: document.getElementById('cool-temp-text'),
  coolBar: document.getElementById('cool-bar'),
  btnDemold: document.getElementById('btn-demold'),

  // Step 5
  resultGrade: document.getElementById('result-grade'),
  resultTitle: document.getElementById('result-title'),
  resultSubtitle: document.getElementById('result-subtitle'),
  scoreTemp: document.getElementById('score-temp'),
  scoreFlow: document.getElementById('score-flow'),
  scoreProcess: document.getElementById('score-process'),
  finishBtns: document.querySelectorAll('.finish-btn'),
  btnFinishAntiqued: document.getElementById('btn-finish-antiqued'),
  btnDownload: document.getElementById('btn-download'),
  btnNewCast: document.getElementById('btn-new-cast'),

  // Gallery
  galleryGrid: document.getElementById('gallery-grid'),
  galleryCount: document.getElementById('gallery-count'),
  btnClearGallery: document.getElementById('btn-clear-gallery'),
};

const stage = new FoundryStage(el.canvas);

// ==================== トースト通知 ====================
function showToast(msg, durationMs = 2600) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add('hidden');
  }, durationMs);
}

// ==================== 金属選定・合金配合UI ====================
function buildMetalGrid() {
  el.metalGrid.innerHTML = '';
  METALS.forEach((m) => {
    const btn = document.createElement('button');
    btn.className = 'metal-card';
    btn.dataset.metalId = m.id;
    btn.innerHTML = `
      <div class="ingot-badge" style="background: linear-gradient(135deg, #ffffff 0%, ${m.badgeColor} 55%, #475569 100%);">
        <small>${m.atomicNumber}</small>
        ${m.symbol}
      </div>
      <div class="metal-card-info">
        <strong>${m.name}</strong>
        <span>融点 ${m.meltingPoint}°C</span>
      </div>
      <span class="card-check"></span>
    `;
    btn.addEventListener('click', () => {
      audio.playSwitchClick();
      onMetalCardClick(m.id);
    });
    el.metalGrid.appendChild(btn);
  });
}

function buildAlloyPresets() {
  el.alloyPresetRow.innerHTML = '';
  ALLOY_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-chip';
    btn.title = preset.formula;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      audio.playSwitchClick();
      state.selectMode = 'alloy';
      state.recipe = preset.recipe.map((r) => ({ ...r }));
      syncSelectModeUI();
      syncMaterialFromRecipe();
      showToast(`⚗️ ${preset.label}（${preset.formula}）の配合をセットしました`);
    });
    el.alloyPresetRow.appendChild(btn);
  });
}

function onMetalCardClick(metalId) {
  if (state.selectMode === 'pure') {
    state.recipe = [{ id: metalId, ratio: 100 }];
    syncMaterialFromRecipe();
    return;
  }

  // 合金モード: トグル追加・削除（最大4種）
  const idx = state.recipe.findIndex((r) => r.id === metalId);
  if (idx >= 0) {
    if (state.recipe.length <= 1) {
      showToast('最低1種類の金属を選択してください');
      return;
    }
    state.recipe.splice(idx, 1);
    normalizeRecipePercentages();
  } else {
    if (state.recipe.length >= MAX_ALLOY_METALS) {
      showToast(`合金の配合は最大${MAX_ALLOY_METALS}種類までです`);
      return;
    }
    // 新規追加時は25%程度を割り当てて再正規化
    const newShare = Math.round(100 / (state.recipe.length + 1));
    const scale = (100 - newShare) / 100;
    state.recipe = state.recipe.map((r) => ({ id: r.id, ratio: Math.max(5, Math.round(r.ratio * scale)) }));
    state.recipe.push({ id: metalId, ratio: newShare });
    normalizeRecipePercentages();
  }
  syncMaterialFromRecipe();
}

function normalizeRecipePercentages() {
  const sum = state.recipe.reduce((s, r) => s + r.ratio, 0) || 1;
  state.recipe.forEach((r) => {
    r.ratio = Math.max(1, Math.round((r.ratio / sum) * 100));
  });
  const diff = 100 - state.recipe.reduce((s, r) => s + r.ratio, 0);
  if (state.recipe.length > 0 && diff !== 0) {
    state.recipe[0].ratio = Math.max(1, state.recipe[0].ratio + diff);
  }
}

function setSelectMode(mode) {
  if (state.selectMode === mode) return;
  state.selectMode = mode;

  if (mode === 'pure') {
    const primary = state.recipe[0]?.id || 'silver';
    state.recipe = [{ id: primary, ratio: 100 }];
  } else if (state.recipe.length < 2) {
    // 合金モードへ切替時、現在選択中の金属と相性の良いパートナーを自動追加
    const primary = state.recipe[0]?.id || 'copper';
    const pairMap = {
      mercury: ['silver', 50],
      tin: ['copper', 88],
      lead: ['tin', 63],
      copper: ['tin', 12],
      zinc: ['copper', 70],
      gold: ['copper', 25],
      silver: ['copper', 8],
      manganese: ['iron', 85],
      nickel: ['copper', 75],
      cobalt: ['chromium', 30],
      iron: ['chromium', 18],
      titanium: ['aluminum', 40],
      zirconium: ['titanium', 50],
      chromium: ['iron', 80],
      vanadium: ['iron', 85],
      molybdenum: ['iron', 85],
      tantalum: ['tungsten', 30],
      tungsten: ['iron', 75],
      aluminum: ['titanium', 60],
    };
    const [partnerId, partnerPct] = pairMap[primary] || ['copper', 30];
    state.recipe = [
      { id: primary, ratio: 100 - partnerPct },
      { id: partnerId, ratio: partnerPct },
    ];
  }

  syncSelectModeUI();
  syncMaterialFromRecipe();
}

function syncSelectModeUI() {
  const isAlloy = state.selectMode === 'alloy';
  el.btnModePure.classList.toggle('active', !isAlloy);
  el.btnModeAlloy.classList.toggle('active', isAlloy);
  el.alloyPanel.classList.toggle('hidden', !isAlloy);
  el.selectDesc.textContent = isAlloy
    ? '複数の金属（2〜4種）をクリックで追加し、配合比率スライダーで自由に合金メダルを調合できます。'
    : `${METALS.length}種類の金属から選び、坩堝へ投入します。超高温金属はプラズマアーク炉、水銀（-39°C）は液体窒素クライオ冷凍が自動稼働します。`;
}

function renderRecipeList() {
  if (state.selectMode !== 'alloy') return;
  el.recipeList.innerHTML = '';

  state.recipe.forEach((entry, idx) => {
    const m = METALS.find((x) => x.id === entry.id) || METALS[0];
    const row = document.createElement('div');
    row.className = 'recipe-row';
    row.innerHTML = `
      <div class="recipe-metal" title="${m.name}">
        <span class="recipe-dot" style="background:${m.badgeColor}"></span>
        <span>${m.name}</span>
      </div>
      <input type="range" class="recipe-slider" min="5" max="95" value="${entry.ratio}" />
      <span class="recipe-pct">${entry.ratio}%</span>
      <button type="button" class="recipe-remove" title="配合から除外" ${state.recipe.length <= 1 ? 'disabled' : ''}>×</button>
    `;

    const slider = row.querySelector('.recipe-slider');
    slider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (state.recipe.length === 1) {
        entry.ratio = 100;
      } else {
        const others = state.recipe.filter((_, i) => i !== idx);
        const otherSum = others.reduce((s, o) => s + o.ratio, 0) || 1;
        const remain = Math.max(others.length * 5, 100 - val);
        entry.ratio = 100 - remain;
        others.forEach((o) => {
          o.ratio = Math.max(5, Math.round((o.ratio / otherSum) * remain));
        });
        normalizeRecipePercentages();
      }
      syncMaterialFromRecipe(true); // スライダー操作中はフォーカスを保ったまま数値更新
    });

    const btnDel = row.querySelector('.recipe-remove');
    btnDel.addEventListener('click', () => {
      if (state.recipe.length <= 1) return;
      audio.playSwitchClick();
      state.recipe.splice(idx, 1);
      normalizeRecipePercentages();
      syncMaterialFromRecipe();
    });

    el.recipeList.appendChild(row);
  });
}

function syncMaterialFromRecipe(skipRebuildSliders = false) {
  state.metal = buildMaterialFromRecipe(state.recipe);
  const m = state.metal;

  // カードの選択状態と配合%表示を更新
  const ratioMap = Object.fromEntries(state.recipe.map((r) => [r.id, r.ratio]));
  document.querySelectorAll('.metal-card').forEach((card) => {
    const id = card.dataset.metalId;
    const active = id in ratioMap;
    card.classList.toggle('selected', active);
    const badge = card.querySelector('.card-check');
    if (badge) {
      badge.textContent = active ? (state.selectMode === 'alloy' ? `${ratioMap[id]}%` : '✓') : '';
    }
  });

  if (skipRebuildSliders) {
    // 既存スライダーの数値のみ同期（ドラッグ途切れ防止）
    const rows = el.recipeList.querySelectorAll('.recipe-row');
    state.recipe.forEach((r, i) => {
      if (!rows[i]) return;
      const sl = rows[i].querySelector('.recipe-slider');
      const pc = rows[i].querySelector('.recipe-pct');
      if (sl && document.activeElement !== sl) sl.value = String(r.ratio);
      if (pc) pc.textContent = `${r.ratio}%`;
    });
  } else {
    renderRecipeList();
  }

  // 詳細スペックボックス更新
  el.detailName.innerHTML = `${m.name} <small>${m.en} (${m.symbol})</small>`;
  el.detailDiff.textContent = `難易度：${m.difficulty}`;
  el.detailFormula.classList.toggle('hidden', !m.isAlloy);
  el.detailFormula.textContent = m.formulaText;
  el.detailPlasma.classList.toggle('hidden', !m.isUltraHighTemp);
  if (el.detailCryo) {
    el.detailCryo.classList.toggle('hidden', !m.isCryogenic);
  }
  el.detailDesc.textContent = m.description;
  el.specMpLabel.textContent = m.isAlloy ? '完全融解点（液相線）' : '融点';
  el.specMp.textContent = `${m.meltingPoint}°C`;
  el.specOpt.textContent = `${m.optimalMin}–${m.optimalMax}°C`;
  el.specDensity.textContent = `${m.density.toFixed(2)} g/cm³`;
  el.specWeight.textContent = `${getMedalWeightGrams(m).toFixed(1)} g`;

  el.btnCharge.textContent = m.isAlloy
    ? `🔥 ${m.components.length}種の金属を坩堝に投入して合金鋳造へ`
    : m.meltingPoint <= AMBIENT_TEMP
    ? `💧 液体${m.name}を坩堝へ注ぎ込んで鋳造へ`
    : `🔥 ${m.name}インゴットを坩堝に投入して溶鉱炉へ`;

  updatePyrometerZones();
}

function updatePyrometerZones() {
  const m = state.metal;
  const minT = getMinTemp();
  const maxT = getMaxTemp();
  const toPct = (t) => Math.max(0, Math.min(100, ((t - minT) / (maxT - minT)) * 100));

  el.teleDot.style.background = m.badgeColor;
  el.teleName.textContent = m.isAlloy ? `${m.name} (${m.formulaText})` : `${m.name} (${m.symbol})`;
  el.teleHint.textContent = `${m.isAlloy ? '液相線' : '融点'} ${m.meltingPoint}°C / 適温 ${m.optimalMin}–${m.optimalMax}°C`;

  const mpPct = toPct(m.meltingPoint);
  el.pyroMeltMarker.style.left = `${mpPct}%`;
  el.pyroMeltLabel.textContent = `融点 ${m.meltingPoint}°C`;

  const optLeft = toPct(m.optimalMin);
  const optWidth = Math.max(2, toPct(m.optimalMax) - optLeft);
  el.pyroOptimal.style.left = `${optLeft}%`;
  el.pyroOptimal.style.width = `${optWidth}%`;

  const overLeft = toPct(m.overheatTemp);
  el.pyroOverheat.style.left = `${overLeft}%`;
  el.pyroOverheat.style.width = `${Math.max(2, 100 - overLeft)}%`;

  // 温度目盛りを炉レンジ（クライオ / 通常1950°C / プラズマ3900°C）に合わせて切替
  const ticks = m.isCryogenic
    ? ['-200°C', '-50°C', '100°C', '250°C', '400°C']
    : maxT > 2500
    ? ['25°C', '1000°C', '2000°C', '3000°C', '3900°C']
    : ['25°C', '500°C', '1000°C', '1500°C', '1950°C'];
  el.pyroScale.innerHTML = ticks.map((t) => `<span>${t}</span>`).join('');
}

// ==================== ステージ遷移 ====================
const STAGE_ORDER = ['select', 'furnace', 'pour', 'cool', 'inspect'];

function setStage(nextStage) {
  state.stage = nextStage;
  const idx = STAGE_ORDER.indexOf(nextStage);

  el.stepPills.forEach((pill) => {
    const pIdx = STAGE_ORDER.indexOf(pill.dataset.step);
    pill.classList.toggle('active', pIdx === idx);
    pill.classList.toggle('done', pIdx < idx);
  });

  Object.entries(el.panels).forEach(([key, panel]) => {
    panel.classList.toggle('hidden', key !== nextStage);
  });

  el.canvas.style.cursor = nextStage === 'inspect' ? 'grab' : 'default';

  if (nextStage === 'furnace') {
    el.tiWarning.classList.toggle('hidden', !state.metal.requiresShield);
    if (state.metal.requiresShield) {
      const shieldNames = (state.metal.components || [])
        .filter((c) => c.metal.requiresShield)
        .map((c) => c.metal.name)
        .join('・');
      el.shieldWarningText.textContent = `${shieldNames || state.metal.name}を含むため高温酸化リスクがあります。下の「Ar不活性ガスシールド」をONにして融解してください。`;
    }
    el.btnToPour.disabled = state.meltProgress < 1;
  } else if (nextStage === 'pour') {
    audio.updateFurnaceLoop(false, 0, state.tempC);
    state.pourTilt = 0;
    state.isHoldingPour = false;
    state.pourRate = 0;
    state.moldFill = 0;
    state.pourTempSum = 0;
    state.pourTempWeight = 0;
    state.pourStability = 100;
    el.tiltSlider.value = '0';
    el.tiltValue.textContent = '0°';
    el.btnToCool.disabled = true;
    showToast('坩堝をゆっくり傾けて金型に注湯してください');
  } else if (nextStage === 'cool') {
    audio.updatePourLoop(false, 0);
    const demoldTemp = getDemoldTemp(state.metal);
    const isCryo = Boolean(state.metal.isCryogenic);
    state.coolStartTemp = isCryo
      ? Math.max(state.tempC, AMBIENT_TEMP)
      : Math.max(state.tempC, state.metal.meltingPoint + 40);
    state.solidProgress = state.tempC < state.metal.meltingPoint ? 1 : 0;
    state.coolingMode = 'air';
    el.btnCoolAir.classList.add('active');
    el.btnCoolQuench.classList.remove('active');
    el.btnDemold.disabled = true;

    if (isCryo) {
      el.coolDesc.textContent = `凝固点(${state.metal.meltingPoint}°C)を下回ると極低温凍結が始まります。${demoldTemp}°C以下まで冷凍すると安全に脱型できます。`;
      el.coolAirIcon.textContent = '🧊';
      el.coolAirTitle.textContent = 'ドライアイス冷却 (-78°C)';
      el.coolAirDesc.textContent = '歪みの少ない安定した極低温結晶に凍結';
      el.coolQuenchIcon.textContent = '❄️';
      el.coolQuenchTitle.textContent = '液体窒素クライオ (-196°C)';
      el.coolQuenchDesc.textContent = '冷気ミストとともに一気に超低温凍結';
      showToast('🧊 クライオ冷却室へ移動！ドライアイスまたは液体窒素で凍結させてください');
    } else {
      el.coolDesc.textContent = `溶湯が凝固点を下回ると結晶化・硬化が始まります。${demoldTemp}°C以下まで冷却すると安全に脱型できます。`;
      el.coolAirIcon.textContent = '🌬️';
      el.coolAirTitle.textContent = '自然空冷（徐冷）';
      el.coolAirDesc.textContent = '歪みが少なく安定した結晶組織に硬化';
      el.coolQuenchIcon.textContent = '💧';
      el.coolQuenchTitle.textContent = '水冷クエンチ（急冷）';
      el.coolQuenchDesc.textContent = '激しい蒸気とともに一気に硬化・高硬度化';
      showToast('金型内で冷却・硬化中です（水冷クエンチで急冷も可能）');
    }
  } else if (nextStage === 'inspect') {
    audio.stopLoops();
    stage.resetDemold();
    const hasIridescent = Boolean(state.metal.finishes?.antiqued?.iridescent);
    el.btnFinishAntiqued.textContent = hasIridescent ? '焼き入れ虹色' : 'いぶし仕上げ';
    updateFinishButtons();
  }
}

function resetAll() {
  audio.stopLoops();
  state.ingotsCharged = false;
  state.tempC = AMBIENT_TEMP;
  state.burnerPower = 0;
  state.autoTemp = false;
  state.argonShield = false;
  state.meltProgress = 0;
  state.overheatPenalty = 0;
  state.oxidationPenalty = 0;
  state.moldFill = 0;
  state.solidProgress = 0;
  state.currentGalleryId = null;

  el.burnerSlider.value = '0';
  el.burnerValue.textContent = '0%';
  el.chkAutoTemp.checked = false;
  el.chkArgon.checked = false;
  el.meltBar.style.width = '0%';
  el.meltPercent.textContent = '0%';

  syncSelectModeUI();
  syncMaterialFromRecipe();
  setStage('select');
}

// ==================== 熱力学・鋳造物理ステップ ====================
function stepSimulation(dt) {
  const m = state.metal;
  const maxT = getMaxTemp();

  if (state.stage === 'furnace') {
    // 適温オートPID制御（全温度帯で目標温度の平衡火力を基準に滑らかに追従）
    if (state.autoTemp) {
      const target = (m.optimalMin + m.optimalMax) * 0.5;
      const err = target - state.tempC;
      const tol = maxT > 2500 ? 280 : 180;
      const eqPower = Math.max(0, Math.min(1, (target - AMBIENT_TEMP) / (maxT - AMBIENT_TEMP)));
      let desiredPower = 0;
      if (err > tol) desiredPower = 1.0;
      else if (err > 15) desiredPower = Math.min(1, eqPower + (err / tol) * (1 - eqPower) + 0.04);
      else if (err > -20) desiredPower = eqPower;
      else desiredPower = Math.max(0, eqPower * Math.max(0, 1 + err / tol));
      state.burnerPower += (desiredPower - state.burnerPower) * Math.min(1, dt * 4.5);
      el.burnerSlider.value = String(Math.round(state.burnerPower * 100));
      el.burnerValue.textContent = `${Math.round(state.burnerPower * 100)}%`;
    }

    // 炉内温度の加減速計算（プラズマアーク超高温炉でも快適な昇温速度）
    const targetTemp = AMBIENT_TEMP + state.burnerPower * (maxT - AMBIENT_TEMP);
    const diff = targetTemp - state.tempC;
    const isMeltingNow = state.tempC >= m.meltingPoint && state.meltProgress < 1 && diff > 0;
    const rate = diff >= 0 ? (isMeltingNow ? 0.28 : 0.65) * m.heatGainMult : 0.24;
    state.tempC += diff * rate * dt;
    state.tempC = Math.max(AMBIENT_TEMP, Math.min(maxT, state.tempC));

    // 融解進捗（融点到達後に潜熱を吸収して液化）
    if (state.tempC >= m.meltingPoint) {
      const superheatBoost = 1 + Math.max(0, (state.tempC - m.meltingPoint) / (maxT > 2500 ? 400 : 260));
      const prev = state.meltProgress;
      state.meltProgress = Math.min(1, state.meltProgress + (dt / m.latentHeatSec) * superheatBoost);
      if (prev < 1 && state.meltProgress >= 1) {
        showToast(`✨ ${m.name}が完全に融解しました！適温で金型へ注湯しましょう`);
        audio.playIngotDrop(1.4);
      }
    } else if (state.meltProgress > 0 && state.meltProgress < 1) {
      state.meltProgress = Math.max(0, state.meltProgress - dt * 0.12);
    }

    // 過熱・酸化ペナルティ蓄積
    if (state.tempC > m.overheatTemp) {
      state.overheatPenalty = Math.min(25, state.overheatPenalty + dt * 3.8);
    }
    if (m.requiresShield && !state.argonShield && state.tempC > 750) {
      state.oxidationPenalty = Math.min(18, state.oxidationPenalty + dt * 2.5);
    }

    audio.updateFurnaceLoop(state.burnerPower > 0.02, state.burnerPower, state.tempC);

    const pct = Math.round(state.meltProgress * 100);
    el.meltPercent.textContent = `${pct}%`;
    el.meltBar.style.width = `${pct}%`;

    const canPour = state.meltProgress >= 1 && state.tempC >= m.meltingPoint - 15;
    el.btnToPour.disabled = !canPour;

    if (state.tempC >= m.overheatTemp) {
      el.furnaceStatus.textContent = m.isCryogenic
        ? `⚠️ 蒸気発生警告 (${Math.round(state.tempC)}°C)！火力を0%に下げて常温(${m.optimalMin}–${m.optimalMax}°C)に戻してください。`
        : `⚠️ 過熱警告 (${Math.round(state.tempC)}°C)！火力を下げて適正温度帯(${m.optimalMin}–${m.optimalMax}°C)に戻してください。`;
      el.furnaceStatus.style.color = '#f87171';
    } else if (canPour && state.tempC >= m.optimalMin && state.tempC <= m.optimalMax) {
      el.furnaceStatus.textContent =
        m.meltingPoint <= AMBIENT_TEMP
          ? `✅ 常温で完全液化済み！加熱不要のまま今すぐ金型へ注げます。`
          : `✅ 完全融解・理想的な注湯温度です！今すぐ金型へ注げます。`;
      el.furnaceStatus.style.color = '#4ade80';
    } else if (canPour) {
      el.furnaceStatus.textContent = `🔶 融解完了！可能であれば ${m.optimalMin}–${m.optimalMax}°C に整えてから注ぐと最高品質になります。`;
      el.furnaceStatus.style.color = '#fbbf24';
    } else if (state.tempC >= m.meltingPoint) {
      el.furnaceStatus.textContent = `🔥 融点(${m.meltingPoint}°C)に到達！潜熱を吸収して均一に融解中です…`;
      el.furnaceStatus.style.color = '#fbbf24';
    } else if (m.isAlloy && state.tempC >= m.solidusTemp) {
      el.furnaceStatus.textContent = `⚗️ 低融点金属から部分融解中…完全液化点 ${m.meltingPoint}°C まで昇温してください。`;
      el.furnaceStatus.style.color = '#fbbf24';
    } else {
      el.furnaceStatus.textContent = `火力を上げて ${m.meltingPoint}°C 以上に加熱してください。`;
      el.furnaceStatus.style.color = '#94a3b8';
    }
  } else if (state.stage === 'pour') {
    if (state.isHoldingPour && state.moldFill < 1) {
      const targetTilt = 0.68;
      state.pourTilt += (targetTilt - state.pourTilt) * Math.min(1, dt * 4.5);
      el.tiltSlider.value = String(Math.round(state.pourTilt * 100));
    } else if (!state.isHoldingPour && state.moldFill >= 1) {
      state.pourTilt += (0 - state.pourTilt) * Math.min(1, dt * 5);
      el.tiltSlider.value = String(Math.round(state.pourTilt * 100));
    }

    el.tiltValue.textContent = `${Math.round(state.pourTilt * 68)}°`;

    // 放熱（常温以下には下がらない。超高温金属は少し多めに放熱）
    if (state.moldFill < 1 && state.tempC > AMBIENT_TEMP) {
      const dropRate = maxT > 2500 ? 9.5 : 5.2;
      const minPourTemp = m.isCryogenic ? AMBIENT_TEMP : Math.max(AMBIENT_TEMP, m.meltingPoint - 40);
      state.tempC = Math.max(minPourTemp, state.tempC - dt * dropRate);
    }

    if (state.pourTilt > 0.20 && state.moldFill < 1) {
      state.pourRate = (state.pourTilt - 0.20) / 0.80;
      const fillDelta = state.pourRate * 0.34 * dt;
      state.moldFill = Math.min(1, state.moldFill + fillDelta);

      state.pourTempSum += state.tempC * fillDelta;
      state.pourTempWeight += fillDelta;

      if (state.pourRate > 0.72) {
        const excess = (state.pourRate - 0.72) / 0.28;
        state.pourStability = Math.max(45, state.pourStability - dt * 22 * excess);
      }

      if (state.moldFill >= 1) {
        state.pourRate = 0;
        state.isHoldingPour = false;
        el.btnHoldPour.classList.remove('pouring');
        el.btnToCool.disabled = false;
        showToast('✅ 金型への充填が100%完了しました！冷却・硬化工程へ進んでください');
        audio.playSwitchClick();
      }
    } else {
      state.pourRate = 0;
    }

    audio.updatePourLoop(state.pourRate > 0.03, state.pourRate);

    const fillPct = Math.round(state.moldFill * 100);
    el.pourPercent.textContent = `${fillPct}%`;
    el.pourBar.style.width = `${fillPct}%`;
    el.pourTempVal.textContent = `${Math.round(state.tempC)}°C`;
    el.pourStabilityVal.textContent = `${Math.round(state.pourStability)}%`;
  } else if (state.stage === 'cool') {
    const isQuench = state.coolingMode === 'quench';
    const isCryo = Boolean(m.isCryogenic);
    const targetFloor = isCryo ? (isQuench ? -196 : -78) : AMBIENT_TEMP;
    const demoldTemp = getDemoldTemp(m);
    const highTempBoost = maxT > 2500 ? 1.35 : 1.0;
    const baseCool = (isQuench ? 0.65 : 0.22) * m.coolingRate * highTempBoost;

    if (state.tempC <= m.meltingPoint + 15 && state.solidProgress < 1) {
      const solidSpeed = (isQuench ? 0.85 : 0.36) * m.coolingRate;
      state.solidProgress = Math.min(1, state.solidProgress + solidSpeed * dt);
      const freezeDrop = (state.tempC - targetFloor) * baseCool * (isCryo ? 0.22 : 0.16) * dt;
      state.tempC = Math.max(Math.max(targetFloor, m.meltingPoint - 32), state.tempC - freezeDrop);
    } else {
      const linearStep = isCryo ? (isQuench ? 36 : 14) : isQuench ? 48 : 16;
      const delta = (state.tempC - targetFloor) * baseCool * dt + linearStep * dt;
      state.tempC = Math.max(targetFloor, state.tempC - delta);
    }

    const solidPct = Math.round(state.solidProgress * 100);
    el.solidPercent.textContent = `${solidPct}%`;
    el.solidBar.style.width = `${solidPct}%`;
    el.coolTempText.textContent = `${Math.round(state.tempC)}°C`;

    const coolTargetDisplay = isCryo ? demoldTemp : demoldTemp - 10;
    const coolProgress = Math.max(
      0,
      Math.min(1, (state.coolStartTemp - state.tempC) / Math.max(1, state.coolStartTemp - coolTargetDisplay))
    );
    el.coolBar.style.width = `${Math.round(coolProgress * 100)}%`;

    const readyToDemold = state.solidProgress >= 1 && state.tempC <= demoldTemp;
    if (readyToDemold && el.btnDemold.disabled) {
      el.btnDemold.disabled = false;
      showToast(
        isCryo
          ? '❄️ 極低温凍結完了！金型を開いて凍結メダルを取り出せます'
          : '🎉 硬化完了！金型を開いてメダルを取り出せます'
      );
    }
  }

  updateTelemetryUI();
}

function updateTelemetryUI() {
  const m = state.metal;
  const minT = getMinTemp();
  const maxT = getMaxTemp();
  const demoldTemp = getDemoldTemp(m);
  const pct = Math.max(0, Math.min(100, ((state.tempC - minT) / (maxT - minT)) * 100));
  el.teleTemp.textContent = `${Math.round(state.tempC)}°C`;
  el.pyroFill.style.width = `${pct}%`;
  el.pyroNeedle.style.left = `${pct}%`;

  el.telePhase.className = 'phase-badge';
  if (state.stage === 'inspect') {
    el.telePhase.textContent = m.isCryogenic ? '完成・極低温凍結' : '完成・硬化済';
    el.telePhase.classList.add('optimal');
  } else if (state.stage === 'cool') {
    if (state.tempC <= demoldTemp && state.solidProgress >= 1) {
      el.telePhase.textContent = m.isCryogenic ? '凍結完了' : '硬化完了';
      el.telePhase.classList.add('optimal');
    } else if (state.solidProgress < 1 && state.tempC <= m.meltingPoint + 18) {
      el.telePhase.textContent = m.isCryogenic ? '凍結・結晶化中' : '凝固・結晶化中';
      el.telePhase.classList.add('melting');
    } else {
      el.telePhase.textContent = m.isCryogenic ? 'クライオ冷却中' : '冷却中';
    }
  } else if (state.tempC >= m.overheatTemp) {
    el.telePhase.textContent = m.isCryogenic ? '蒸気警告' : '過熱注意';
    el.telePhase.classList.add('danger');
  } else if (state.meltProgress >= 1 && state.tempC >= m.optimalMin && state.tempC <= m.optimalMax) {
    el.telePhase.textContent = m.meltingPoint <= AMBIENT_TEMP ? '常温液体・適温' : '融解完了・適温';
    el.telePhase.classList.add('optimal');
  } else if (state.meltProgress >= 1) {
    el.telePhase.textContent = '液体（溶湯）';
    el.telePhase.classList.add('melting');
  } else if (state.tempC >= m.meltingPoint) {
    el.telePhase.textContent = `融解中 ${Math.round(state.meltProgress * 100)}%`;
    el.telePhase.classList.add('melting');
  } else if (m.isAlloy && state.tempC >= m.solidusTemp) {
    el.telePhase.textContent = '固液共存（部分融解）';
    el.telePhase.classList.add('melting');
  } else {
    el.telePhase.textContent =
      m.meltingPoint <= AMBIENT_TEMP
        ? '液体（待機）'
        : state.ingotsCharged
        ? '固体（加熱中）'
        : '固体（待機）';
  }
}

// ==================== 品質評価・脱型 ====================
function evaluateAndCompleteCast() {
  const m = state.metal;
  const avgPourTemp = state.pourTempWeight > 0 ? state.pourTempSum / state.pourTempWeight : m.optimalMin;

  let tempScore = 45;
  if (avgPourTemp < m.optimalMin) {
    const diff = m.optimalMin - avgPourTemp;
    tempScore = Math.max(15, Math.round(45 - diff * 0.22));
  } else if (avgPourTemp > m.optimalMax) {
    const diff = avgPourTemp - m.optimalMax;
    tempScore = Math.max(15, Math.round(45 - diff * 0.14));
  }

  const flowScore = Math.round((state.pourStability / 100) * 35);

  let procScore = 20 - Math.round(state.overheatPenalty * 0.45) - Math.round(state.oxidationPenalty * 0.7);
  procScore = Math.max(4, Math.min(20, procScore));

  const total = Math.max(0, Math.min(100, tempScore + flowScore + procScore));
  let grade = 'C';
  let title = m.isAlloy ? '実用合金メダル' : '実用鋳造メダル';
  if (total >= 90) {
    grade = 'S';
    title = m.isAlloy ? '特級・匠の極上合金メダル' : '特級・匠の極上メダル';
  } else if (total >= 78) {
    grade = 'A';
    title = m.isAlloy ? '一級・精密合金メダル' : '一級・精密鋳造メダル';
  } else if (total >= 62) {
    grade = 'B';
    title = m.isAlloy ? '良級・標準合金メダル' : '良級・標準鋳造メダル';
  }

  state.qualityScore = total;
  state.scoreDetail = {
    temp: tempScore,
    flow: flowScore,
    process: procScore,
    grade,
    title,
    avgPourTemp: Math.round(avgPourTemp),
  };

  const hasIridescent = Boolean(m.finishes?.antiqued?.iridescent);
  state.finish = hasIridescent && state.coolingMode === 'quench' ? 'antiqued' : 'polished';

  renderResultSummary();
  saveToCollection();
  const primaryId = m.components?.[0]?.id || m.id;
  audio.playMedalChime(primaryId);
  setStage('inspect');
}

function renderResultSummary() {
  const m = state.metal;
  const d = state.scoreDetail;
  const weight = getMedalWeightGrams(m).toFixed(1);

  el.resultGrade.textContent = d.grade;
  el.resultTitle.textContent = d.title;
  el.resultSubtitle.textContent = m.isAlloy
    ? `${m.name} [${m.formulaText}] • ${weight} g • 総合 ${state.qualityScore}/100`
    : `${m.name} (${m.symbol}) • ${weight} g • 総合スコア ${state.qualityScore}/100`;

  el.scoreTemp.textContent = `${d.temp} / 45 pt (平均 ${d.avgPourTemp}°C)`;
  el.scoreFlow.textContent = `${d.flow} / 35 pt`;
  const coolLabel = m.isCryogenic
    ? state.coolingMode === 'quench'
      ? '液体窒素急冷'
      : 'ドライアイス冷却'
    : state.coolingMode === 'quench'
    ? '水冷急冷'
    : '自然空冷';
  el.scoreProcess.textContent = `${d.process} / 20 pt (${coolLabel})`;
}

function updateFinishButtons() {
  el.finishBtns.forEach((b) => {
    b.classList.toggle('active', b.dataset.finish === state.finish);
  });
}

// ==================== コレクション保存・表示 ====================
function loadCollection() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    collection = raw ? JSON.parse(raw) : [];
  } catch {
    collection = [];
  }
  renderGallery();
}

function persistCollection() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collection.slice(0, 24)));
  } catch {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collection.slice(0, 10)));
    } catch {}
  }
}

function saveToCollection() {
  const thumb = stage.exportMedalDataURL(state.metal, state.finish, state.qualityScore, 192);
  const id = `medal_${Date.now()}`;
  state.currentGalleryId = id;

  const entry = {
    id,
    metalId: state.metal.id,
    isAlloy: Boolean(state.metal.isAlloy),
    recipe: state.metal.recipe.map((r) => ({ ...r })),
    finish: state.finish,
    qualityScore: state.qualityScore,
    scoreDetail: { ...state.scoreDetail },
    coolingMode: state.coolingMode,
    thumb,
    createdAt: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
  };

  collection.unshift(entry);
  if (collection.length > 24) collection.pop();
  persistCollection();
  renderGallery();
}

function updateCurrentCollectionFinish() {
  if (!state.currentGalleryId) return;
  const item = collection.find((c) => c.id === state.currentGalleryId);
  if (!item) return;
  item.finish = state.finish;
  item.thumb = stage.exportMedalDataURL(state.metal, state.finish, state.qualityScore, 192);
  persistCollection();
  renderGallery();
}

function renderGallery() {
  const uniquePure = new Set(collection.filter((c) => !c.isAlloy).map((c) => c.metalId));
  const alloyCount = collection.filter((c) => c.isAlloy).length;
  el.galleryCount.textContent =
    alloyCount > 0
      ? `単体コンプ: ${uniquePure.size} / ${METALS.length}種 ・ 合金: ${alloyCount}個`
      : `鋳造済み金属: ${uniquePure.size} / ${METALS.length}種`;

  if (collection.length === 0) {
    el.galleryGrid.innerHTML =
      '<div class="gallery-empty">まだ鋳造されたメダルがありません。単体金属またはオリジナル合金で最初のメダルを鋳造しましょう！</div>';
    return;
  }

  const finishName = (mat, fin) => {
    if (fin === 'raw') return '鋳肌';
    if (fin === 'polished') return '鏡面研磨';
    return mat.finishes?.antiqued?.iridescent ? '焼き入れ虹色' : 'いぶし';
  };

  el.galleryGrid.innerHTML = '';
  collection.forEach((item) => {
    const recipe = item.recipe && item.recipe.length ? item.recipe : [{ id: item.metalId, ratio: 100 }];
    const mat = buildMaterialFromRecipe(recipe);

    const card = document.createElement('div');
    card.className = 'gallery-item';
    card.innerHTML = `
      <span class="gallery-grade">${item.scoreDetail?.grade || 'A'}</span>
      <img src="${item.thumb}" alt="${mat.name}メダル" />
      <div class="gallery-item-title">${mat.name}</div>
      <div class="gallery-item-meta">${mat.isAlloy ? mat.formulaText : mat.symbol} • ${finishName(mat, item.finish)}<br/>${getMedalWeightGrams(mat).toFixed(1)}g • ${item.qualityScore}pt (${item.createdAt})</div>
    `;
    card.addEventListener('click', () => {
      audio.playSwitchClick();
      state.recipe = recipe.map((r) => ({ ...r }));
      state.selectMode = mat.isAlloy ? 'alloy' : 'pure';
      state.metal = mat;
      state.finish = item.finish;
      state.qualityScore = item.qualityScore;
      state.scoreDetail = item.scoreDetail || {
        temp: 40,
        flow: 32,
        process: 18,
        grade: 'A',
        title: '鋳造メダル',
        avgPourTemp: mat.optimalMin,
      };
      state.coolingMode = item.coolingMode || 'air';
      state.currentGalleryId = item.id;
      state.tempC = mat.isCryogenic ? getDemoldTemp(mat) : AMBIENT_TEMP;
      updatePyrometerZones();
      renderResultSummary();
      setStage('inspect');
      stage.demoldProgress = 1;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    el.galleryGrid.appendChild(card);
  });
}

// ==================== イベントバインド ====================
function bindEvents() {
  let muted = false;
  el.btnSound.addEventListener('click', () => {
    muted = !muted;
    audio.setMuted(muted);
    el.btnSound.textContent = muted ? '🔇 効果音 OFF' : '🔊 効果音 ON';
  });

  el.btnReset.addEventListener('click', () => {
    audio.playSwitchClick();
    resetAll();
  });

  // STEP 1: 単体 / 合金モード切替・均等配分
  el.btnModePure.addEventListener('click', () => {
    audio.playSwitchClick();
    setSelectMode('pure');
  });

  el.btnModeAlloy.addEventListener('click', () => {
    audio.playSwitchClick();
    setSelectMode('alloy');
  });

  el.btnEqualRatio.addEventListener('click', () => {
    audio.playSwitchClick();
    const n = state.recipe.length;
    if (n === 0) return;
    const base = Math.floor(100 / n);
    state.recipe.forEach((r, i) => {
      r.ratio = base + (i === 0 ? 100 - base * n : 0);
    });
    syncMaterialFromRecipe();
  });

  // STEP 1 -> STEP 2（インゴット投入）
  el.btnCharge.addEventListener('click', () => {
    state.ingotsCharged = true;
    state.tempC = AMBIENT_TEMP;
    const isAlreadyLiquid = state.metal.meltingPoint <= AMBIENT_TEMP;
    state.meltProgress = isAlreadyLiquid ? 1 : 0;
    state.overheatPenalty = 0;
    state.oxidationPenalty = 0;
    stage.triggerIngotDrop();
    const pitch = state.metal.density < 5 ? 1.28 : state.metal.density > 12 ? 0.78 : 1.0;
    audio.playIngotDrop(pitch);
    setStage('furnace');
    if (isAlreadyLiquid) {
      showToast(`💧 ${state.metal.name}は常温(${AMBIENT_TEMP}°C)で既に液体です！加熱せずそのまま金型へ注湯できます`, 3400);
    } else {
      const modeNote = state.metal.isUltraHighTemp ? '（プラズマアーク超高温炉モード起動！）' : '';
      showToast(`${state.metal.name}を坩堝に投入！バーナーに点火してください${modeNote}`);
    }
  });

  // STEP 2: バーナー操作
  el.burnerSlider.addEventListener('input', (e) => {
    state.autoTemp = false;
    el.chkAutoTemp.checked = false;
    state.burnerPower = Number(e.target.value) / 100;
    el.burnerValue.textContent = `${e.target.value}%`;
  });

  el.presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playSwitchClick();
      state.autoTemp = false;
      el.chkAutoTemp.checked = false;
      const val = Number(btn.dataset.power);
      state.burnerPower = val / 100;
      el.burnerSlider.value = String(val);
      el.burnerValue.textContent = `${val}%`;
    });
  });

  el.chkAutoTemp.addEventListener('change', (e) => {
    audio.playSwitchClick();
    state.autoTemp = e.target.checked;
    if (state.autoTemp) {
      showToast(
        `🎯 ${state.metal.name}の適正鋳造温度(${Math.round((state.metal.optimalMin + state.metal.optimalMax) / 2)}°C)へ自動制御中`
      );
    }
  });

  el.chkArgon.addEventListener('change', (e) => {
    audio.playSwitchClick();
    state.argonShield = e.target.checked;
    if (state.argonShield) {
      showToast('🛡️ Ar（アルゴン）不活性ガスシールド起動 — 高温酸化を遮断します');
    }
  });

  el.btnToPour.addEventListener('click', () => {
    if (state.meltProgress < 1) return;
    audio.playSwitchClick();
    setStage('pour');
  });

  // STEP 3: 注湯操作
  const startPourHold = (e) => {
    if (e) e.preventDefault();
    if (state.stage !== 'pour' || state.moldFill >= 1) return;
    state.isHoldingPour = true;
    el.btnHoldPour.classList.add('pouring');
  };
  const endPourHold = () => {
    state.isHoldingPour = false;
    el.btnHoldPour.classList.remove('pouring');
  };

  el.btnHoldPour.addEventListener('mousedown', startPourHold);
  el.btnHoldPour.addEventListener('touchstart', startPourHold, { passive: false });
  window.addEventListener('mouseup', endPourHold);
  window.addEventListener('touchend', endPourHold);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && state.stage === 'pour' && !e.repeat) {
      e.preventDefault();
      startPourHold();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.stage === 'pour') {
      endPourHold();
    }
  });

  el.tiltSlider.addEventListener('input', (e) => {
    state.isHoldingPour = false;
    state.pourTilt = Number(e.target.value) / 100;
  });

  el.btnToCool.addEventListener('click', () => {
    audio.playSwitchClick();
    setStage('cool');
  });

  // STEP 4: 冷却モード切替・脱型
  el.btnCoolAir.addEventListener('click', () => {
    audio.playSwitchClick();
    state.coolingMode = 'air';
    el.btnCoolAir.classList.add('active');
    el.btnCoolQuench.classList.remove('active');
  });

  el.btnCoolQuench.addEventListener('click', () => {
    const isCryo = Boolean(state.metal.isCryogenic);
    if (state.coolingMode !== 'quench' && (isCryo ? state.tempC > -140 : state.tempC > 140)) {
      audio.playQuenchHiss();
      stage.triggerQuenchBurst();
      showToast(
        isCryo
          ? '❄️ シューーッ！！液体窒素クライオ(-196°C)で一気に凍結中！'
          : '💨 ジュワァー！！水冷クエンチで急冷硬化中！'
      );
    } else {
      audio.playSwitchClick();
    }
    state.coolingMode = 'quench';
    el.btnCoolQuench.classList.add('active');
    el.btnCoolAir.classList.remove('active');
  });

  el.btnDemold.addEventListener('click', () => {
    evaluateAndCompleteCast();
  });

  // STEP 5: 仕上げ切替・PNG保存・新規鋳造
  el.finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playSwitchClick();
      state.finish = btn.dataset.finish;
      updateFinishButtons();
      updateCurrentCollectionFinish();
    });
  });

  el.btnDownload.addEventListener('click', () => {
    audio.playSwitchClick();
    const dataUrl = stage.exportMedalDataURL(state.metal, state.finish, state.qualityScore, 640);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `medal_${state.metal.id}_${state.finish}.png`;
    a.click();
    showToast('💾 高解像度メダルPNG画像を保存しました');
  });

  el.btnNewCast.addEventListener('click', () => {
    audio.playSwitchClick();
    resetAll();
  });

  // キャンバス上のマウス・タッチで完成メダルの3D角度を操作
  const updateInspectTilt = (clientX, clientY) => {
    if (state.stage !== 'inspect') return;
    const rect = el.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    state.inspectTiltX = Math.max(-0.85, Math.min(0.85, nx * 0.85));
    state.inspectTiltY = Math.max(-0.85, Math.min(0.85, ny * 0.85));
  };

  el.canvas.addEventListener('mousemove', (e) => updateInspectTilt(e.clientX, e.clientY));
  el.canvas.addEventListener(
    'touchmove',
    (e) => {
      if (state.stage === 'inspect' && e.touches[0]) {
        e.preventDefault();
        updateInspectTilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: false }
  );

  el.btnClearGallery.addEventListener('click', () => {
    if (collection.length === 0) return;
    audio.playSwitchClick();
    collection = [];
    persistCollection();
    renderGallery();
  });

  window.addEventListener('resize', () => stage.resize());
}

// ==================== メインアニメーションループ ====================
let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  const timeSec = now / 1000;

  stepSimulation(dt);
  stage.render(state, dt, timeSec);
  requestAnimationFrame(loop);
}

// 初期化
buildMetalGrid();
buildAlloyPresets();
syncSelectModeUI();
syncMaterialFromRecipe();
loadCollection();
bindEvents();
setStage('select');
requestAnimationFrame(loop);
