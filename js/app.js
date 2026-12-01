// メダル鋳造メーカー メインアプリケーション制御・熱力学シミュレーション・コレクション管理
import { METALS, getMetalById, getMedalWeightGrams } from './metals.js';
import { audio } from './audio.js';
import { FoundryStage } from './furnaceCanvas.js';

const STORAGE_KEY = 'medal_casting_collection_v1';
const MAX_TEMP = 1950;
const AMBIENT_TEMP = 25;

// アプリ全体のリアクティブ状態
const state = {
  stage: 'select', // 'select' | 'furnace' | 'pour' | 'cool' | 'inspect'
  metal: getMetalById('silver'),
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

  // 各ステップパネル
  panels: {
    select: document.getElementById('panel-select'),
    furnace: document.getElementById('panel-furnace'),
    pour: document.getElementById('panel-pour'),
    cool: document.getElementById('panel-cool'),
    inspect: document.getElementById('panel-inspect'),
  },

  // Step 1
  metalGrid: document.getElementById('metal-grid'),
  detailName: document.getElementById('detail-name'),
  detailDiff: document.getElementById('detail-diff'),
  detailDesc: document.getElementById('detail-desc'),
  specMp: document.getElementById('spec-mp'),
  specOpt: document.getElementById('spec-opt'),
  specDensity: document.getElementById('spec-density'),
  specWeight: document.getElementById('spec-weight'),
  btnCharge: document.getElementById('btn-charge'),

  // Step 2
  tiWarning: document.getElementById('titanium-warning'),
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
  btnCoolAir: document.getElementById('btn-cool-air'),
  btnCoolQuench: document.getElementById('btn-cool-quench'),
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

// ==================== 金属選定UI構築 ====================
function buildMetalGrid() {
  el.metalGrid.innerHTML = '';
  METALS.forEach((m) => {
    const btn = document.createElement('button');
    btn.className = `metal-card${m.id === state.metal.id ? ' selected' : ''}`;
    btn.dataset.metalId = m.id;
    btn.innerHTML = `
      <div class="ingot-badge" style="background: linear-gradient(135deg, #ffffff 0%, ${m.badgeColor} 55%, #64748b 100%);">
        <small>${m.atomicNumber}</small>
        ${m.symbol}
      </div>
      <div class="metal-card-info">
        <strong>${m.name}</strong>
        <span>融点 ${m.meltingPoint}°C</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      audio.playSwitchClick();
      selectMetal(m.id);
    });
    el.metalGrid.appendChild(btn);
  });
}

function selectMetal(metalId) {
  state.metal = getMetalById(metalId);
  document.querySelectorAll('.metal-card').forEach((c) => {
    c.classList.toggle('selected', c.dataset.metalId === metalId);
  });

  const m = state.metal;
  el.detailName.innerHTML = `${m.name} <small>${m.en} (${m.symbol})</small>`;
  el.detailDiff.textContent = `難易度：${m.difficulty}`;
  el.detailDesc.textContent = m.description;
  el.specMp.textContent = `${m.meltingPoint}°C`;
  el.specOpt.textContent = `${m.optimalMin}–${m.optimalMax}°C`;
  el.specDensity.textContent = `${m.density.toFixed(2)} g/cm³`;
  el.specWeight.textContent = `${getMedalWeightGrams(m).toFixed(1)} g`;

  updatePyrometerZones();
}

function updatePyrometerZones() {
  const m = state.metal;
  const toPct = (t) => Math.max(0, Math.min(100, ((t - AMBIENT_TEMP) / (MAX_TEMP - AMBIENT_TEMP)) * 100));

  el.teleDot.style.background = m.badgeColor;
  el.teleName.textContent = `${m.name} (${m.symbol})`;
  el.teleHint.textContent = `融点 ${m.meltingPoint}°C / 適温 ${m.optimalMin}–${m.optimalMax}°C`;

  const mpPct = toPct(m.meltingPoint);
  el.pyroMeltMarker.style.left = `${mpPct}%`;
  el.pyroMeltLabel.textContent = `融点 ${m.meltingPoint}°C`;

  const optLeft = toPct(m.optimalMin);
  const optWidth = toPct(m.optimalMax) - optLeft;
  el.pyroOptimal.style.left = `${optLeft}%`;
  el.pyroOptimal.style.width = `${optWidth}%`;

  const overLeft = toPct(m.overheatTemp);
  el.pyroOverheat.style.left = `${overLeft}%`;
  el.pyroOverheat.style.width = `${100 - overLeft}%`;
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
    state.coolStartTemp = Math.max(state.tempC, state.metal.meltingPoint + 40);
    state.solidProgress = state.tempC < state.metal.meltingPoint ? 1 : 0;
    state.coolingMode = 'air';
    el.btnCoolAir.classList.add('active');
    el.btnCoolQuench.classList.remove('active');
    el.btnDemold.disabled = true;
    showToast('金型内で冷却・硬化中です（水冷クエンチで急冷も可能）');
  } else if (nextStage === 'inspect') {
    audio.stopLoops();
    stage.resetDemold();
    el.btnFinishAntiqued.textContent =
      state.metal.id === 'titanium' ? '焼き入れ虹色' : 'いぶし仕上げ';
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

  setStage('select');
}

// ==================== 熱力学・鋳造物理ステップ ====================
function stepSimulation(dt) {
  const m = state.metal;

  if (state.stage === 'furnace') {
    // 適温オートPID制御
    if (state.autoTemp) {
      const target = (m.optimalMin + m.optimalMax) * 0.5;
      const err = target - state.tempC;
      let desiredPower = 0;
      if (err > 180) desiredPower = 1.0;
      else if (err > 20) desiredPower = 0.25 + (err / 180) * 0.75;
      else if (err > -15) {
        // 平衡維持に必要なバーナー出力
        desiredPower = Math.max(0.05, Math.min(1, (target - AMBIENT_TEMP) / (MAX_TEMP - AMBIENT_TEMP) * 1.01));
      } else {
        desiredPower = 0.0;
      }
      state.burnerPower += (desiredPower - state.burnerPower) * Math.min(1, dt * 4.5);
      el.burnerSlider.value = String(Math.round(state.burnerPower * 100));
      el.burnerValue.textContent = `${Math.round(state.burnerPower * 100)}%`;
    }

    // 炉内温度の加減速計算
    const targetTemp = AMBIENT_TEMP + state.burnerPower * (MAX_TEMP - AMBIENT_TEMP);
    const diff = targetTemp - state.tempC;
    const isMeltingNow = state.tempC >= m.meltingPoint && state.meltProgress < 1 && diff > 0;
    // 潜熱吸収中は温度上昇が一時的に緩やかになるリアルな挙動
    const rate = diff >= 0 ? (isMeltingNow ? 0.26 : 0.62) * m.heatGainMult : 0.24;
    state.tempC += diff * rate * dt;
    state.tempC = Math.max(AMBIENT_TEMP, Math.min(MAX_TEMP, state.tempC));

    // 融解進捗（融点到達後に潜熱を吸収して液化）
    if (state.tempC >= m.meltingPoint) {
      const superheatBoost = 1 + Math.max(0, (state.tempC - m.meltingPoint) / 260);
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

    // 音声更新
    audio.updateFurnaceLoop(state.burnerPower > 0.02, state.burnerPower, state.tempC);

    // UI更新
    const pct = Math.round(state.meltProgress * 100);
    el.meltPercent.textContent = `${pct}%`;
    el.meltBar.style.width = `${pct}%`;

    const canPour = state.meltProgress >= 1 && state.tempC >= m.meltingPoint - 10;
    el.btnToPour.disabled = !canPour;

    if (state.tempC >= m.overheatTemp) {
      el.furnaceStatus.textContent = `⚠️ 過熱警告 (${Math.round(state.tempC)}°C)！火力を下げて適正温度帯(${m.optimalMin}–${m.optimalMax}°C)に戻してください。`;
      el.furnaceStatus.style.color = '#f87171';
    } else if (canPour && state.tempC >= m.optimalMin && state.tempC <= m.optimalMax) {
      el.furnaceStatus.textContent = `✅ 融解完了・理想的な注湯温度です！今すぐ金型へ注げます。`;
      el.furnaceStatus.style.color = '#4ade80';
    } else if (canPour) {
      el.furnaceStatus.textContent = `🔶 融解完了！可能であれば ${m.optimalMin}–${m.optimalMax}°C に整えてから注ぐと最高品質になります。`;
      el.furnaceStatus.style.color = '#fbbf24';
    } else if (state.tempC >= m.meltingPoint) {
      el.furnaceStatus.textContent = `🔥 融点(${m.meltingPoint}°C)に到達！潜熱を吸収して融解中です…`;
      el.furnaceStatus.style.color = '#fbbf24';
    } else {
      el.furnaceStatus.textContent = `火力を上げて融点 ${m.meltingPoint}°C 以上に加熱してください。`;
      el.furnaceStatus.style.color = '#94a3b8';
    }
  } else if (state.stage === 'pour') {
    // 長押しボタン／スペースキー操作時の傾斜補間
    if (state.isHoldingPour && state.moldFill < 1) {
      const targetTilt = 0.68; // 理想的な安定湯流れになる角度
      state.pourTilt += (targetTilt - state.pourTilt) * Math.min(1, dt * 4.5);
      el.tiltSlider.value = String(Math.round(state.pourTilt * 100));
    } else if (!state.isHoldingPour && state.moldFill >= 1) {
      state.pourTilt += (0 - state.pourTilt) * Math.min(1, dt * 5);
      el.tiltSlider.value = String(Math.round(state.pourTilt * 100));
    }

    el.tiltValue.textContent = `${Math.round(state.pourTilt * 68)}°`;

    // 放熱（坩堝を炉から出したため穏やかに温度が下がる）
    if (state.moldFill < 1) {
      state.tempC = Math.max(m.meltingPoint - 40, state.tempC - dt * 5.2);
    }

    // 注湯流量計算
    if (state.pourTilt > 0.20 && state.moldFill < 1) {
      state.pourRate = (state.pourTilt - 0.20) / 0.80;
      const fillDelta = state.pourRate * 0.34 * dt;
      state.moldFill = Math.min(1, state.moldFill + fillDelta);

      // 注湯時平均温度の記録
      state.pourTempSum += state.tempC * fillDelta;
      state.pourTempWeight += fillDelta;

      // 速すぎる注湯による乱流・気泡ペナルティ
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
    const baseCool = (isQuench ? 0.62 : 0.20) * m.coolingRate;

    // 凝固点付近での潜熱放出プラトー
    if (state.tempC <= m.meltingPoint + 12 && state.solidProgress < 1) {
      const solidSpeed = (isQuench ? 0.85 : 0.34) * m.coolingRate;
      state.solidProgress = Math.min(1, state.solidProgress + solidSpeed * dt);
      // 凝固中は温度低下が緩やかに
      state.tempC = Math.max(m.meltingPoint - 28, state.tempC - (state.tempC - AMBIENT_TEMP) * baseCool * 0.16 * dt);
    } else {
      const delta = (state.tempC - AMBIENT_TEMP) * baseCool * dt + (isQuench ? 45 : 14) * dt;
      state.tempC = Math.max(AMBIENT_TEMP, state.tempC - delta);
    }

    const solidPct = Math.round(state.solidProgress * 100);
    el.solidPercent.textContent = `${solidPct}%`;
    el.solidBar.style.width = `${solidPct}%`;
    el.coolTempText.textContent = `${Math.round(state.tempC)}°C`;

    const coolProgress = Math.max(
      0,
      Math.min(1, (state.coolStartTemp - state.tempC) / Math.max(1, state.coolStartTemp - 75))
    );
    el.coolBar.style.width = `${Math.round(coolProgress * 100)}%`;

    const readyToDemold = state.solidProgress >= 1 && state.tempC <= 85;
    if (readyToDemold && el.btnDemold.disabled) {
      el.btnDemold.disabled = false;
      showToast('🎉 硬化完了！金型を開いてメダルを取り出せます');
    }
  }

  updateTelemetryUI();
}

function updateTelemetryUI() {
  const m = state.metal;
  const pct = Math.max(0, Math.min(100, ((state.tempC - AMBIENT_TEMP) / (MAX_TEMP - AMBIENT_TEMP)) * 100));
  el.teleTemp.textContent = `${Math.round(state.tempC)}°C`;
  el.pyroFill.style.width = `${pct}%`;
  el.pyroNeedle.style.left = `${pct}%`;

  // 相状態バッジ
  el.telePhase.className = 'phase-badge';
  if (state.stage === 'inspect') {
    el.telePhase.textContent = '完成・硬化済';
    el.telePhase.classList.add('optimal');
  } else if (state.stage === 'cool') {
    if (state.tempC <= 85 && state.solidProgress >= 1) {
      el.telePhase.textContent = '硬化完了';
      el.telePhase.classList.add('optimal');
    } else if (state.solidProgress < 1 && state.tempC <= m.meltingPoint + 15) {
      el.telePhase.textContent = '凝固・結晶化中';
      el.telePhase.classList.add('melting');
    } else {
      el.telePhase.textContent = '冷却中';
    }
  } else if (state.tempC >= m.overheatTemp) {
    el.telePhase.textContent = '過熱注意';
    el.telePhase.classList.add('danger');
  } else if (state.meltProgress >= 1 && state.tempC >= m.optimalMin && state.tempC <= m.optimalMax) {
    el.telePhase.textContent = '融解完了・適温';
    el.telePhase.classList.add('optimal');
  } else if (state.meltProgress >= 1) {
    el.telePhase.textContent = '液体（溶湯）';
    el.telePhase.classList.add('melting');
  } else if (state.tempC >= m.meltingPoint) {
    el.telePhase.textContent = `融解中 ${Math.round(state.meltProgress * 100)}%`;
    el.telePhase.classList.add('melting');
  } else {
    el.telePhase.textContent = state.ingotsCharged ? '固体（加熱中）' : '固体（待機）';
  }
}

// ==================== 品質評価・脱型 ====================
function evaluateAndCompleteCast() {
  const m = state.metal;
  const avgPourTemp = state.pourTempWeight > 0 ? state.pourTempSum / state.pourTempWeight : m.optimalMin;

  // 1. 注湯温度スコア (0..45)
  let tempScore = 45;
  if (avgPourTemp < m.optimalMin) {
    const diff = m.optimalMin - avgPourTemp;
    tempScore = Math.max(15, Math.round(45 - diff * 0.25));
  } else if (avgPourTemp > m.optimalMax) {
    const diff = avgPourTemp - m.optimalMax;
    tempScore = Math.max(15, Math.round(45 - diff * 0.16));
  }

  // 2. 湯流れ安定度スコア (0..35)
  const flowScore = Math.round((state.pourStability / 100) * 35);

  // 3. 冷却・酸化防止プロセススコア (0..20)
  let procScore = 20 - Math.round(state.overheatPenalty * 0.45) - Math.round(state.oxidationPenalty * 0.7);
  procScore = Math.max(4, Math.min(20, procScore));

  const total = Math.max(0, Math.min(100, tempScore + flowScore + procScore));
  let grade = 'C';
  let title = '実用鋳造メダル';
  if (total >= 90) {
    grade = 'S';
    title = '特級・匠の極上メダル';
  } else if (total >= 78) {
    grade = 'A';
    title = '一級・精密鋳造メダル';
  } else if (total >= 62) {
    grade = 'B';
    title = '良級・標準鋳造メダル';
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

  // デフォルト仕上げ（チタンの水冷なら焼き入れ虹色をデフォルト演出にしても映える）
  state.finish = m.id === 'titanium' && state.coolingMode === 'quench' ? 'antiqued' : 'polished';

  renderResultSummary();
  saveToCollection();
  audio.playMedalChime(m.id);
  setStage('inspect');
}

function renderResultSummary() {
  const m = state.metal;
  const d = state.scoreDetail;
  const weight = getMedalWeightGrams(m).toFixed(1);

  el.resultGrade.textContent = d.grade;
  el.resultTitle.textContent = d.title;
  el.resultSubtitle.textContent = `${m.name} (${m.symbol}) • ${weight} g • 総合スコア ${state.qualityScore}/100`;

  el.scoreTemp.textContent = `${d.temp} / 45 pt (平均 ${d.avgPourTemp}°C)`;
  el.scoreFlow.textContent = `${d.flow} / 35 pt`;
  el.scoreProcess.textContent = `${d.process} / 20 pt (${state.coolingMode === 'quench' ? '水冷急冷' : '自然空冷'})`;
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
    // 容量制限時は古い項目を減らして再保存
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
  const uniqueMetals = new Set(collection.map((c) => c.metalId));
  el.galleryCount.textContent = `鋳造済み金属: ${uniqueMetals.size} / ${METALS.length}種`;

  if (collection.length === 0) {
    el.galleryGrid.innerHTML =
      '<div class="gallery-empty">まだ鋳造されたメダルがありません。溶鉱炉で金属を溶かし、最初のメダルを鋳造しましょう！</div>';
    return;
  }

  const finishName = (mId, fin) => {
    if (fin === 'raw') return '鋳肌';
    if (fin === 'polished') return '鏡面研磨';
    return mId === 'titanium' ? '焼き入れ虹色' : 'いぶし';
  };

  el.galleryGrid.innerHTML = '';
  collection.forEach((item) => {
    const m = getMetalById(item.metalId);
    const card = document.createElement('div');
    card.className = 'gallery-item';
    card.innerHTML = `
      <span class="gallery-grade">${item.scoreDetail?.grade || 'A'}</span>
      <img src="${item.thumb}" alt="${m.name}メダル" />
      <div class="gallery-item-title">${m.name} (${m.symbol})</div>
      <div class="gallery-item-meta">${finishName(m.id, item.finish)} • ${getMedalWeightGrams(m).toFixed(1)}g<br/>${item.qualityScore}pt (${item.createdAt})</div>
    `;
    card.addEventListener('click', () => {
      audio.playSwitchClick();
      state.metal = m;
      state.finish = item.finish;
      state.qualityScore = item.qualityScore;
      state.scoreDetail = item.scoreDetail || { temp: 40, flow: 32, process: 18, grade: 'A', title: '鋳造メダル', avgPourTemp: m.optimalMin };
      state.coolingMode = item.coolingMode || 'air';
      state.currentGalleryId = item.id;
      state.tempC = AMBIENT_TEMP;
      updatePyrometerZones();
      renderResultSummary();
      setStage('inspect');
      stage.demoldProgress = 1; // ギャラリー鑑賞時は型開きをスキップして即表示
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    el.galleryGrid.appendChild(card);
  });
}

// ==================== イベントバインド ====================
function bindEvents() {
  // 音声ミュート
  let muted = false;
  el.btnSound.addEventListener('click', () => {
    muted = !muted;
    audio.setMuted(muted);
    el.btnSound.textContent = muted ? '🔇 効果音 OFF' : '🔊 効果音 ON';
  });

  // リセット
  el.btnReset.addEventListener('click', () => {
    audio.playSwitchClick();
    resetAll();
  });

  // STEP 1 -> STEP 2（インゴット投入）
  el.btnCharge.addEventListener('click', () => {
    state.ingotsCharged = true;
    state.tempC = AMBIENT_TEMP;
    state.meltProgress = 0;
    state.overheatPenalty = 0;
    state.oxidationPenalty = 0;
    // チタンは自動でアラート表示（Arシールドはユーザーが手動ONまたは気づきやすく）
    stage.triggerIngotDrop();
    const pitch = state.metal.density < 5 ? 1.28 : state.metal.density > 12 ? 0.78 : 1.0;
    audio.playIngotDrop(pitch);
    setStage('furnace');
    showToast(`${state.metal.name}インゴットを坩堝に投入！バーナーに点火してください`);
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
      showToast(`🎯 ${state.metal.name}の適正鋳造温度(${Math.round((state.metal.optimalMin + state.metal.optimalMax) / 2)}°C)へ自動制御中`);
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

  // STEP 3: 注湯操作（ボタン長押し・タッチ・Spaceキー・スライダー）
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
    if (state.coolingMode !== 'quench' && state.tempC > 140) {
      audio.playQuenchHiss();
      stage.triggerQuenchBurst();
      showToast('💨 ジュワァー！！水冷クエンチで急冷硬化中！');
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

  // キャンバス上のマウス・タッチで完成メダルの3D角度をインタラクティブ操作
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

  // 履歴クリア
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
selectMetal('silver');
loadCollection();
bindEvents();
setStage('select');
requestAnimationFrame(loop);
