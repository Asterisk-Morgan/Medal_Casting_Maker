// 溶鉱炉・坩堝・注湯ストリーム・金型冷却・完成メダル3D鑑賞の統合Canvasレンダラー
import { tempToBlackbody, getDemoldTemp } from './metals.js?v=20261208b';
import { drawMoldCavityEmblem, MedalReliefRenderer } from './medalRenderer.js?v=20261208b';

export class FoundryStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.logicalW = 760;
    this.logicalH = 520;
    this.medalRenderer = new MedalReliefRenderer(320);

    // パーティクル群
    this.sparks = [];
    this.embers = [];
    this.steam = [];
    this.bubbles = [];
    this.ingotDropAnim = 0; // 0..1 インゴット落下演出
    this.demoldProgress = 0; // 0..1 型開きアニメーション
    this.lastMedalKey = '';
    this.cachedMedalCanvas = null;

    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.logicalW * dpr);
    this.canvas.height = Math.round(this.logicalH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  triggerIngotDrop() {
    this.ingotDropAnim = 0.001;
  }

  triggerQuenchBurst() {
    for (let i = 0; i < 42; i++) {
      this.steam.push({
        x: 380 + (Math.random() - 0.5) * 190,
        y: 290 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 95,
        vy: -75 - Math.random() * 140,
        r: 14 + Math.random() * 28,
        alpha: 0.55 + Math.random() * 0.35,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.9,
      });
    }
  }

  resetDemold() {
    this.demoldProgress = 0;
  }

  spawnSpark(x, y, vx, vy, color = '#ffcf70', size = 2.4) {
    if (this.sparks.length > 140) return;
    this.sparks.push({
      x,
      y,
      vx,
      vy,
      color,
      size,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.65,
    });
  }

  spawnEmber(x, y, tempC) {
    if (this.embers.length > 80) return;
    const bb = tempToBlackbody(Math.max(tempC, 900));
    this.embers.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 28,
      vy: -35 - Math.random() * 65,
      size: 1.5 + Math.random() * 2.5,
      color: `rgb(${bb.r}, ${bb.g}, ${bb.b})`,
      life: 0,
      maxLife: 0.8 + Math.random() * 1.1,
    });
  }

  spawnSteam(x, y, intensity = 1) {
    if (this.steam.length > 110) return;
    this.steam.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 32 * intensity,
      vy: -38 - Math.random() * 55 * intensity,
      r: 10 + Math.random() * 18,
      alpha: 0.28 + Math.random() * 0.25,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.9,
    });
  }

  updateParticles(dt, state) {
    // インゴット落下アニメ
    if (this.ingotDropAnim > 0 && this.ingotDropAnim < 1) {
      this.ingotDropAnim = Math.min(1, this.ingotDropAnim + dt * 2.6);
    }

    // 脱型アニメ
    if (state.stage === 'inspect' && this.demoldProgress < 1) {
      this.demoldProgress = Math.min(1, this.demoldProgress + dt * 1.35);
    }

    // 火花更新
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // 火の粉更新
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const p = this.embers[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.embers.splice(i, 1);
        continue;
      }
      p.x += (p.vx + Math.sin(p.life * 7 + i) * 14) * dt;
      p.y += p.vy * dt;
    }

    // 蒸気・煙更新
    for (let i = this.steam.length - 1; i >= 0; i--) {
      const p = this.steam[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.steam.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 24 * dt;
    }

    // ステージ固有パーティクル発生
    if ((state.stage === 'furnace' || state.stage === 'select') && state.burnerPower > 0.08) {
      if (Math.random() < state.burnerPower * 0.55) {
        this.spawnEmber(310 + (Math.random() - 0.5) * 160, 395, Math.max(state.tempC, 950));
      }
      // 高温（鉄・チタンなど）や過熱時の火花・ヒューム
      if (state.tempC > 1300 && Math.random() < 0.25) {
        this.spawnSpark(
          310 + (Math.random() - 0.5) * 90,
          290,
          (Math.random() - 0.5) * 120,
          -90 - Math.random() * 140,
          '#fff3c4',
          2.1
        );
      }
      if (state.tempC > state.metal.overheatTemp && Math.random() < 0.45) {
        this.spawnSteam(310 + (Math.random() - 0.5) * 80, 210, 0.85);
      }
    }

    if (state.stage === 'pour' && state.pourRate > 0.05) {
      const rate = state.pourRate;
      const splashProb = rate > 0.72 ? 0.85 : 0.35;
      if (Math.random() < splashProb) {
        const isGlowing = state.tempC >= 460;
        const bb = tempToBlackbody(Math.max(state.tempC, 950));
        const base = state.metal.finishes.polished.highlight;
        const splashColor = isGlowing
          ? `rgb(${bb.r}, ${bb.g}, ${bb.b})`
          : `rgb(${base[0]}, ${base[1]}, ${base[2]})`;
        this.spawnSpark(
          432 + (Math.random() - 0.5) * 16,
          215 + (1 - state.moldFill) * 160,
          (Math.random() - 0.5) * (90 + rate * 170),
          -50 - Math.random() * (80 + rate * 130),
          splashColor,
          2 + Math.random() * 1.8
        );
      }
      if (state.tempC >= 380 && Math.random() < 0.18) {
        this.spawnSteam(432 + (Math.random() - 0.5) * 40, 195, 0.6);
      }
    }

    if (state.stage === 'cool') {
      if (state.metal.isCryogenic) {
        // クライオ冷却時は極低温の白い冷気ミストが立ち昇る
        const mistProb = state.coolingMode === 'quench' ? 0.65 : 0.25;
        if (Math.random() < mistProb) {
          this.spawnSteam(380 + (Math.random() - 0.5) * 200, 290 + (Math.random() - 0.5) * 90, state.coolingMode === 'quench' ? 1.15 : 0.55);
        }
      } else if (state.coolingMode === 'quench' && state.tempC > 110 && Math.random() < 0.7) {
        this.spawnSteam(380 + (Math.random() - 0.5) * 180, 255 + (Math.random() - 0.5) * 80, 1.25);
      } else if (state.tempC > 260 && Math.random() < 0.12) {
        this.spawnSteam(380 + (Math.random() - 0.5) * 130, 220, 0.45);
      }
    }
  }

  render(state, dt, time) {
    this.updateParticles(dt, state);
    const ctx = this.ctx;
    const W = this.logicalW;
    const H = this.logicalH;

    // 工房背景グラデーション（温度による環境照り返し）
    const bb = tempToBlackbody(state.tempC);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0e1116');
    bg.addColorStop(0.65, '#151922');
    bg.addColorStop(1, '#0b0d12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 溶鉱炉・溶湯からの環境アンビエントグロー
    if (bb.a > 0.02 && state.stage !== 'inspect') {
      const gx = state.stage === 'furnace' || state.stage === 'select' ? 310 : 400;
      const gy = state.stage === 'furnace' || state.stage === 'select' ? 305 : 275;
      const amb = ctx.createRadialGradient(gx, gy, 20, gx, gy, 330);
      amb.addColorStop(0, `rgba(${bb.r}, ${bb.g}, ${bb.b}, ${(bb.a * 0.28).toFixed(3)})`);
      amb.addColorStop(0.6, `rgba(${bb.r}, ${Math.round(bb.g * 0.5)}, 0, ${(bb.a * 0.1).toFixed(3)})`);
      amb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, W, H);
    }

    // 工場床面ライン
    ctx.fillStyle = '#191d26';
    ctx.fillRect(0, 446, W, H - 446);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 446);
    ctx.lineTo(W, 446);
    ctx.stroke();

    // ステージ別描画
    if (state.stage === 'select' || state.stage === 'furnace') {
      this.drawFurnaceScene(ctx, state, time);
    } else if (state.stage === 'pour') {
      this.drawPourScene(ctx, state, time);
    } else if (state.stage === 'cool') {
      this.drawCoolScene(ctx, state, time);
    } else if (state.stage === 'inspect') {
      this.drawInspectScene(ctx, state, time);
    }

    // パーティクル前面描画
    this.drawParticles(ctx);
  }

  // ==================== STAGE 1 & 2: 溶鉱炉・坩堝 ====================
  drawFurnaceScene(ctx, state, time) {
    const fx = 310; // 溶鉱炉中心X
    const fy = 446; // 床Y
    const bb = tempToBlackbody(state.tempC);

    // 右側に待機中の金型台を小さく見せる
    this.drawWaitingMoldBench(ctx, 615, 360, state.metal);

    // --- 溶鉱炉の外殻（耐火鋼板＋リベット） ---
    ctx.save();
    // 煙突ダクト
    ctx.fillStyle = '#20252f';
    ctx.fillRect(fx - 54, 18, 108, 72);
    ctx.strokeStyle = '#363e4e';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx - 54, 18, 108, 72);

    // 炉本体シルエット
    const shellGrad = ctx.createLinearGradient(fx - 170, 0, fx + 170, 0);
    shellGrad.addColorStop(0, '#1e232c');
    shellGrad.addColorStop(0.25, '#343b48');
    shellGrad.addColorStop(0.5, '#2a303b');
    shellGrad.addColorStop(0.8, '#1d222b');
    shellGrad.addColorStop(1, '#14181f');

    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.roundRect(fx - 164, 84, 328, 362, [28, 28, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = '#475164';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 炉体補強バンド & リベット
    [118, 258, 412].forEach((by) => {
      ctx.fillStyle = '#252b36';
      ctx.fillRect(fx - 168, by, 336, 16);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.strokeRect(fx - 168, by, 336, 16);
      for (let rx = fx - 150; rx <= fx + 150; rx += 30) {
        ctx.fillStyle = '#535e73';
        ctx.beginPath();
        ctx.arc(rx, by + 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // --- カットアウェイ耐火煉瓦チャンバー ---
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx - 126, 114, 252, 304, [18, 18, 8, 8]);
    ctx.clip();

    // 炉内背景（温度で赤熱する耐火煉瓦）
    const chamberGrad = ctx.createRadialGradient(fx, 360, 20, fx, 280, 200);
    const brickGlowR = Math.round(32 + bb.r * bb.a * 0.55);
    const brickGlowG = Math.round(28 + bb.g * bb.a * 0.42);
    const brickGlowB = Math.round(32 + bb.b * bb.a * 0.25);
    chamberGrad.addColorStop(0, `rgb(${Math.min(255, brickGlowR + 45)}, ${Math.min(255, brickGlowG + 20)}, ${brickGlowB})`);
    chamberGrad.addColorStop(1, `rgb(${Math.max(16, brickGlowR - 20)}, ${Math.max(15, brickGlowG - 18)}, ${Math.max(20, brickGlowB - 12)})`);
    ctx.fillStyle = chamberGrad;
    ctx.fillRect(fx - 126, 114, 252, 304);

    // 耐火煉瓦パターン
    ctx.strokeStyle = `rgba(0, 0, 0, 0.36)`;
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 15; row++) {
      const y = 114 + row * 21;
      ctx.beginPath();
      ctx.moveTo(fx - 126, y);
      ctx.lineTo(fx + 126, y);
      ctx.stroke();
      const offset = (row % 2) * 20;
      for (let bx = fx - 126 + offset; bx < fx + 126; bx += 40) {
        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx, y + 21);
        ctx.stroke();
      }
    }

    // --- バーナー火炎（左右・下部からの強熱ジェット） ---
    if (state.burnerPower > 0.02) {
      const pwr = state.burnerPower;
      const flameH = 40 + pwr * 125;
      const flicker = Math.sin(time * 28) * 8 + Math.cos(time * 43) * 5;

      // 外炎（オレンジ〜黄白）
      const flameGrad = ctx.createRadialGradient(fx, 414, 8, fx, 414 - flameH * 0.4, flameH);
      flameGrad.addColorStop(0, 'rgba(255, 252, 230, 0.96)');
      flameGrad.addColorStop(0.28, pwr > 0.72 ? 'rgba(135, 210, 255, 0.88)' : 'rgba(255, 196, 70, 0.9)');
      flameGrad.addColorStop(0.62, 'rgba(255, 102, 20, 0.68)');
      flameGrad.addColorStop(1, 'rgba(255, 40, 0, 0)');

      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(fx - 95, 420);
      ctx.quadraticCurveTo(fx - 75, 400 - flameH * 0.8, fx + flicker * 0.4, 412 - flameH - flicker * 0.35);
      ctx.quadraticCurveTo(fx + 75, 400 - flameH * 0.8, fx + 95, 420);
      ctx.closePath();
      ctx.fill();

      // 左右の送風バーナー炎
      [-1, 1].forEach((dir) => {
        const jx = fx + dir * 124;
        const jy = 376;
        const jLen = 42 + pwr * 68 + Math.sin(time * 34 + dir) * 6;
        const jg = ctx.createLinearGradient(jx, jy, jx - dir * jLen, jy);
        jg.addColorStop(0, 'rgba(170, 232, 255, 0.95)');
        jg.addColorStop(0.45, 'rgba(255, 178, 52, 0.85)');
        jg.addColorStop(1, 'rgba(255, 65, 0, 0)');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.moveTo(jx, jy - 10);
        ctx.lineTo(jx - dir * jLen, jy);
        ctx.lineTo(jx, jy + 10);
        ctx.closePath();
        ctx.fill();
      });
    }

    // 耐火台座
    ctx.fillStyle = '#2d292a';
    ctx.fillRect(fx - 56, 376, 112, 44);
    ctx.strokeStyle = 'rgba(255,140,60,0.22)';
    ctx.strokeRect(fx - 56, 376, 112, 44);

    // --- 坩堝（るつぼ：黒鉛製） ---
    this.drawCrucibleWithMetal(ctx, fx, 310, state, time);

    // タングステン等・超高温プラズマアーク電極＆アーク放電演出
    if (state.metal.isUltraHighTemp) {
      [-30, 30].forEach((offsetX, idx) => {
        const ex = fx + offsetX;
        // 上部から降下する黒鉛プラズマ電極
        const elecGrad = ctx.createLinearGradient(ex - 7, 114, ex + 7, 114);
        elecGrad.addColorStop(0, '#1e2430');
        elecGrad.addColorStop(0.5, '#525e75');
        elecGrad.addColorStop(1, '#171b24');
        ctx.fillStyle = elecGrad;
        ctx.fillRect(ex - 7, 114, 14, 108);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(ex - 7, 114, 14, 108);

        // 電極先端の白熱
        if (state.burnerPower > 0.1) {
          const tipGlow = ctx.createRadialGradient(ex, 222, 1, ex, 222, 22);
          tipGlow.addColorStop(0, 'rgba(224, 246, 255, 0.95)');
          tipGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
          tipGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = tipGlow;
          ctx.beginPath();
          ctx.arc(ex, 222, 22, 0, Math.PI * 2);
          ctx.fill();
        }

        // プラズマアーク放電（高出力・高温時）
        if (state.burnerPower > 0.25 && state.tempC > 950) {
          ctx.save();
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 16;
          ctx.strokeStyle = state.tempC > 2200 ? '#e0f2fe' : '#7dd3fc';
          ctx.lineWidth = 2.4 + state.burnerPower * 1.6;
          ctx.beginPath();
          ctx.moveTo(ex, 222);
          const targetX = fx + (idx === 0 ? -12 : 12) + Math.sin(time * 47 + idx * 3) * 14;
          const targetY = 278;
          for (let step = 1; step <= 4; step++) {
            const t = step / 5;
            const jx = ex + (targetX - ex) * t + Math.sin(time * 65 + step * 7 + idx) * 9;
            const jy = 222 + (targetY - 222) * t;
            ctx.lineTo(jx, jy);
          }
          ctx.lineTo(targetX, targetY);
          ctx.stroke();
          ctx.restore();
        }
      });

      ctx.fillStyle = '#bae6fd';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('PLASMA ARC 3900°C', fx - 114, 134);
    }

    // Ar不活性ガスシールド（チタン・タングステン用・またはON時）
    if (state.argonShield) {
      const shGrad = ctx.createLinearGradient(fx, 130, fx, 385);
      shGrad.addColorStop(0, 'rgba(72, 214, 255, 0.05)');
      shGrad.addColorStop(0.5, 'rgba(72, 214, 255, 0.16)');
      shGrad.addColorStop(1, 'rgba(72, 214, 255, 0.06)');
      ctx.fillStyle = shGrad;
      ctx.fillRect(fx - 120, 125, 240, 260);
      ctx.strokeStyle = 'rgba(108, 228, 255, 0.55)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(fx - 114, 130, 228, 248);
      ctx.setLineDash([]);

      ctx.fillStyle = '#7ce8ff';
      ctx.font = '600 11px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('Ar INERT SHIELD ACTIVE', fx + 106, 148);
    }

    ctx.restore(); // チャンバークリップ解除

    // 覗き窓の耐熱ガラス枠
    ctx.strokeStyle = '#5d677a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(fx - 126, 114, 252, 304, [18, 18, 8, 8]);
    ctx.stroke();

    // 左右送風パイプ
    [-1, 1].forEach((dir) => {
      const px = fx + dir * 164;
      ctx.fillStyle = '#2d3442';
      ctx.fillRect(dir < 0 ? px - 42 : px, 364, 42, 24);
      ctx.strokeStyle = '#4e596e';
      ctx.lineWidth = 2;
      ctx.strokeRect(dir < 0 ? px - 42 : px, 364, 42, 24);
    });

    // 炉上部の温度デジタル表示プレート
    ctx.fillStyle = '#0e1118';
    ctx.beginPath();
    ctx.roundRect(fx - 76, 36, 152, 40, 6);
    ctx.fill();
    ctx.strokeStyle = state.tempC > state.metal.overheatTemp ? '#ff4d4f' : '#4a5568';
    ctx.lineWidth = 2;
    ctx.stroke();

    const tempColor =
      state.tempC >= state.metal.overheatTemp
        ? '#ff5a5f'
        : state.tempC >= state.metal.optimalMin && state.tempC <= state.metal.optimalMax
        ? '#4ade80'
        : state.tempC >= state.metal.meltingPoint
        ? '#fbbf24'
        : '#f8fafc';
    ctx.fillStyle = tempColor;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(state.tempC)}°C`, fx, 57);

    ctx.restore();
  }

  drawCrucibleWithMetal(ctx, cx, cy, state, time) {
    const metal = state.metal;
    const bb = tempToBlackbody(state.tempC);
    const melt = state.meltProgress; // 0..1

    // 坩堝外形（台形カップ）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 64);
    ctx.lineTo(cx + 72, cy - 64);
    ctx.lineTo(cx + 52, cy + 68);
    ctx.lineTo(cx - 52, cy + 68);
    ctx.closePath();

    // 坩堝外壁（黒鉛 + 赤熱）
    const cruGrad = ctx.createLinearGradient(cx - 72, cy, cx + 72, cy);
    const crR = Math.round(44 + bb.r * bb.a * 0.42);
    const crG = Math.round(46 + bb.g * bb.a * 0.25);
    const crB = Math.round(52 + bb.b * bb.a * 0.12);
    cruGrad.addColorStop(0, `rgb(${Math.max(18, crR - 18)}, ${Math.max(18, crG - 18)}, ${Math.max(22, crB - 18)})`);
    cruGrad.addColorStop(0.5, `rgb(${crR + 18}, ${crG + 14}, ${crB + 12})`);
    cruGrad.addColorStop(1, `rgb(${Math.max(14, crR - 22)}, ${Math.max(14, crG - 22)}, ${Math.max(18, crB - 22)})`);
    ctx.fillStyle = cruGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 坩堝内部カットアウェイ（中身が見える断面）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy - 54);
    ctx.lineTo(cx + 56, cy - 54);
    ctx.lineTo(cx + 41, cy + 56);
    ctx.lineTo(cx - 41, cy + 56);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#14161c';
    ctx.fillRect(cx - 60, cy - 60, 120, 125);

    if (state.ingotsCharged) {
      // 1. 融解した溶湯プール (meltProgress または低融点成分の先行融解に応じて上昇)
      const comps = metal.components && metal.components.length ? metal.components : [{ metal, fraction: 1 }];
      let partialAlloyPool = 0;
      if (metal.isAlloy) {
        comps.forEach((c) => {
          if (state.tempC >= c.metal.meltingPoint) {
            const excess = Math.min(1, (state.tempC - c.metal.meltingPoint) / 140);
            partialAlloyPool += c.fraction * (0.35 + excess * 0.65);
          }
        });
      }
      const visualMelt = Math.max(melt, partialAlloyPool * 0.72);

      if (visualMelt > 0.01) {
        const poolH = 14 + visualMelt * 74;
        const poolY = cy + 56 - poolH;
        const base = metal.finishes.polished.base;
        // 低温金属(水銀・錫・鉛)は金属本来の鏡面液体色、460°C以上は黒体放射の赤熱・白熱へ滑らかに遷移
        const glowAmt = state.tempC < 450 ? 0 : Math.max(0.28, bb.a);
        const mr = Math.round(base[0] * (1 - glowAmt * 0.72) + Math.max(bb.r, 235) * glowAmt);
        const mg = Math.round(base[1] * (1 - glowAmt * 0.72) + Math.max(bb.g, 130) * glowAmt);
        const mb = Math.round(base[2] * (1 - glowAmt * 0.72) + Math.max(bb.b, 35) * glowAmt);

        const poolGrad = ctx.createLinearGradient(cx, poolY, cx, cy + 56);
        poolGrad.addColorStop(0, `rgb(${Math.min(255, mr + 45)}, ${Math.min(255, mg + 42)}, ${Math.min(255, mb + 28)})`);
        poolGrad.addColorStop(0.4, `rgb(${mr}, ${mg}, ${mb})`);
        poolGrad.addColorStop(1, `rgb(${Math.max(40, mr - 55)}, ${Math.max(20, mg - 60)}, ${Math.max(10, mb - 45)})`);

        ctx.fillStyle = poolGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 60, cy + 60);
        for (let x = cx - 60; x <= cx + 60; x += 6) {
          const wave = Math.sin(x * 0.14 + time * 7.5) * (2.5 + visualMelt * 2.0);
          ctx.lineTo(x, poolY + wave);
        }
        ctx.lineTo(cx + 60, cy + 60);
        ctx.closePath();
        ctx.fill();

        // 合金融解時のマーブル対流リボン
        if (metal.isAlloy && comps.length >= 2) {
          const c2 = comps[1].metal.finishes.polished.base;
          ctx.strokeStyle = `rgba(${Math.min(255, c2[0] + 60)}, ${Math.min(255, c2[1] + 40)}, ${Math.min(255, c2[2] + 30)}, 0.42)`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          for (let x = cx - 44; x <= cx + 44; x += 6) {
            const sw = poolY + poolH * 0.45 + Math.sin(x * 0.12 - time * 5.2) * 7;
            if (x === cx - 44) ctx.moveTo(x, sw);
            else ctx.lineTo(x, sw);
          }
          ctx.stroke();
        }

        // 溶湯表面の泡・対流ハイライト
        ctx.strokeStyle = 'rgba(255, 250, 225, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = cx - 56; x <= cx + 56; x += 6) {
          const wave = Math.sin(x * 0.14 + time * 7.5) * (2.5 + visualMelt * 2.0);
          if (x === cx - 56) ctx.moveTo(x, poolY + wave);
          else ctx.lineTo(x, poolY + wave);
        }
        ctx.stroke();

        // 気泡アニメーション
        for (let b = 0; b < 4; b++) {
          const phase = (time * 1.6 + b * 0.37) % 1;
          const bx = cx - 28 + b * 19 + Math.sin(time * 3 + b) * 4;
          const by = cy + 50 - phase * (poolH - 6);
          const br = 2 + Math.sin(phase * Math.PI) * 3.2;
          ctx.fillStyle = 'rgba(255, 255, 235, 0.5)';
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. 固体インゴット（合金時は各構成金属のインゴットを色・元素記号別で描画し、低融点から先に融解！）
      if (melt < 0.98) {
        const dropOffset = this.ingotDropAnim > 0 && this.ingotDropAnim < 1
          ? -110 * Math.pow(1 - this.ingotDropAnim, 2)
          : 0;

        // 配合構成に応じて最大4つのインゴットスロットを割り当て
        const slots =
          comps.length === 1
            ? [
                { m: comps[0].metal, x: cx - 18, y: cy + 32, rot: -0.22, delay: 1.0 },
                { m: comps[0].metal, x: cx + 16, y: cy + 28, rot: 0.25, delay: 1.15 },
                { m: comps[0].metal, x: cx - 2, y: cy + 6, rot: -0.06, delay: 1.35 },
              ]
            : comps.length === 2
            ? [
                { m: comps[0].metal, x: cx - 19, y: cy + 32, rot: -0.2, delay: 1.0 },
                { m: comps[1].metal, x: cx + 18, y: cy + 28, rot: 0.24, delay: 1.15 },
                { m: comps[0].metal, x: cx - 2, y: cy + 5, rot: -0.05, delay: 1.32 },
              ]
            : comps.slice(0, 4).map((c, idx) => {
                const pos = [
                  { x: cx - 20, y: cy + 34, rot: -0.22 },
                  { x: cx + 19, y: cy + 31, rot: 0.22 },
                  { x: cx - 14, y: cy + 8, rot: 0.14 },
                  { x: cx + 15, y: cy + 4, rot: -0.16 },
                ][idx];
                return { m: c.metal, ...pos, delay: 1.0 + idx * 0.14 };
              });

        slots.forEach((ing) => {
          // 各構成金属ごとの個別融解度（低融点金属が先に小さくなり、全体melt=1で完全溶解）
          let compMelt = melt;
          if (metal.isAlloy && state.tempC >= ing.m.meltingPoint) {
            const localMelt = Math.min(0.92, (state.tempC - ing.m.meltingPoint) / 180);
            compMelt = Math.max(melt, localMelt);
          }
          const solidScale = Math.max(0, 1 - compMelt * 0.96);
          if (solidScale <= 0.04) return;

          const sinkY = compMelt * 34;
          const base = ing.m.finishes.raw.base;
          const hi = ing.m.finishes.polished.highlight;
          const glow = bb.a;
          const ir = Math.round(base[0] * (1 - glow * 0.65) + bb.r * glow);
          const ig = Math.round(base[1] * (1 - glow * 0.65) + bb.g * glow);
          const ib = Math.round(base[2] * (1 - glow * 0.65) + bb.b * glow);

          ctx.save();
          ctx.translate(ing.x, ing.y + sinkY + dropOffset * ing.delay);
          ctx.rotate(ing.rot);
          ctx.scale(solidScale, solidScale);

          const g = ctx.createLinearGradient(-22, -12, 22, 12);
          g.addColorStop(0, `rgb(${Math.min(255, ir + 35)}, ${Math.min(255, ig + 35)}, ${Math.min(255, ib + 35)})`);
          g.addColorStop(0.5, `rgb(${ir}, ${ig}, ${ib})`);
          g.addColorStop(1, `rgb(${Math.max(15, ir - 42)}, ${Math.max(15, ig - 42)}, ${Math.max(15, ib - 42)})`);

          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.roundRect(-24, -12, 48, 24, 4);
          ctx.fill();
          ctx.strokeStyle = `rgba(${hi[0]}, ${hi[1]}, ${hi[2]}, 0.45)`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = glow > 0.6 ? 'rgba(60,15,0,0.65)' : 'rgba(20,24,32,0.78)';
          ctx.font = '700 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ing.m.symbol, 0, 1);
          ctx.restore();
        });
      }
    } else {
      // 未投入メッセージ
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('空の坩堝', cx, cy + 4);
    }

    ctx.restore(); // 内部クリップ解除

    // 坩堝リムの縁取り
    ctx.strokeStyle = '#606878';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 74, cy - 64);
    ctx.lineTo(cx + 74, cy - 64);
    ctx.stroke();

    ctx.restore();
  }

  drawWaitingMoldBench(ctx, cx, cy, metal) {
    ctx.save();
    // 鋳造作業台
    ctx.fillStyle = '#212631';
    ctx.fillRect(cx - 95, cy + 56, 190, 30);
    ctx.fillStyle = '#181c24';
    ctx.fillRect(cx - 82, cy + 86, 16, 40);
    ctx.fillRect(cx + 66, cy + 86, 16, 40);

    // 待機中の精密金型ブロック（小さなプレビュー）
    ctx.fillStyle = '#2c3340';
    ctx.beginPath();
    ctx.roundRect(cx - 72, cy - 72, 144, 128, 10);
    ctx.fill();
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 金型内部の Medal.png キャビティ小プレビュー
    drawMoldCavityEmblem(ctx, cx, cy - 8, 48, {
      fillRatio: 0,
      tempC: 25,
      metal,
      time: 0,
      isMolten: false,
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('メダル金型（待機中）', cx, cy + 75);
    ctx.restore();
  }

  // ==================== STAGE 3: 金型への注湯 ====================
  drawPourScene(ctx, state, time) {
    const isGlowing = state.tempC >= 460;
    const bb = tempToBlackbody(Math.max(state.tempC, 650));
    const metal = state.metal;
    const baseRgb = metal.finishes.polished.base;
    const hiRgb = metal.finishes.polished.highlight;
    const streamR = isGlowing ? bb.r : baseRgb[0];
    const streamG = isGlowing ? bb.g : baseRgb[1];
    const streamB = isGlowing ? bb.b : baseRgb[2];
    const coreColor = isGlowing
      ? 'rgba(255, 250, 224, 0.92)'
      : `rgba(${hiRgb[0]}, ${hiRgb[1]}, ${hiRgb[2]}, 0.95)`;
    const tilt = state.pourTilt; // 0..1
    const moldCx = 445;
    const moldCy = 315;
    const moldR = 110;

    // 1. 金型台座
    ctx.fillStyle = '#232834';
    ctx.fillRect(moldCx - 165, 434, 330, 14);

    // 2. 金型外枠（耐熱鋼ダイス）
    ctx.save();
    const blockGrad = ctx.createLinearGradient(moldCx - 145, 175, moldCx + 145, 434);
    blockGrad.addColorStop(0, '#373f4e');
    blockGrad.addColorStop(0.5, '#272d38');
    blockGrad.addColorStop(1, '#1b2028');
    ctx.fillStyle = blockGrad;
    ctx.beginPath();
    ctx.roundRect(moldCx - 144, 186, 288, 248, 14);
    ctx.fill();
    ctx.strokeStyle = '#535f75';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 金型上部の湯口（漏斗状スプルー）
    ctx.fillStyle = '#202630';
    ctx.beginPath();
    ctx.moveTo(moldCx - 42, 162);
    ctx.lineTo(moldCx + 42, 162);
    ctx.lineTo(moldCx + 15, 206);
    ctx.lineTo(moldCx - 15, 206);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#58647a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 四隅の固定ボルト
    [
      [moldCx - 122, 208],
      [moldCx + 122, 208],
      [moldCx - 122, 412],
      [moldCx + 122, 412],
    ].forEach(([bx, by]) => {
      ctx.fillStyle = '#475266';
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a1f28';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // 3. 金型内の Medal.png キャビティ＆溶湯充填
    drawMoldCavityEmblem(ctx, moldCx, moldCy, moldR, {
      fillRatio: state.moldFill,
      tempC: state.tempC,
      metal,
      time,
      isMolten: true,
    });

    // 湯口内の流下する溶湯
    if (state.pourRate > 0.03) {
      const streamW = 4 + state.pourRate * 10;
      const surfaceY = moldCy + moldR - state.moldFill * moldR * 2;
      ctx.save();
      ctx.shadowColor = `rgba(${streamR}, ${streamG}, ${streamB}, ${isGlowing ? 0.9 : 0.65})`;
      ctx.shadowBlur = isGlowing ? 14 : 8;
      ctx.strokeStyle = `rgb(${Math.min(255, streamR + 30)}, ${Math.min(255, streamG + 35)}, ${Math.min(255, streamB + 25)})`;
      ctx.lineWidth = streamW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(moldCx, 178);
      ctx.lineTo(moldCx, Math.max(206, surfaceY + 6));
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 4. 傾けられた坩堝とトング（左上）
    const pivotX = 278;
    const pivotY = 128;
    const angle = tilt * 1.18; // 最大約68度傾斜

    // 溶湯の放物線ストリーム（坩堝注ぎ口 -> 湯口中心）
    if (state.pourRate > 0.02) {
      const spoutLocalX = 60;
      const spoutLocalY = -52;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const sx = pivotX + spoutLocalX * cos - spoutLocalY * sin;
      const sy = pivotY + spoutLocalX * sin + spoutLocalY * cos;

      const targetX = moldCx;
      const targetY = 186;
      const streamWidth = 5 + state.pourRate * 11;

      ctx.save();
      ctx.shadowColor = `rgba(${streamR}, ${streamG}, ${streamB}, ${isGlowing ? 0.95 : 0.7})`;
      ctx.shadowBlur = isGlowing ? 18 : 10;
      // 外側グロー
      ctx.strokeStyle = `rgba(${streamR}, ${streamG}, ${streamB}, 0.88)`;
      ctx.lineWidth = streamWidth + 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + (targetX - sx) * 0.65, sy - 6, targetX, targetY);
      ctx.stroke();

      // 鏡面・白熱コア
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = Math.max(2.5, streamWidth * 0.45);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + (targetX - sx) * 0.65, sy - 6, targetX, targetY);
      ctx.stroke();
      ctx.restore();
    }

    // 坩堝本体（回転）
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);

    // 鋳造トングのアーム
    ctx.strokeStyle = '#637086';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-165, -8);
    ctx.lineTo(-56, -8);
    ctx.stroke();

    // 坩堝ボディ
    ctx.beginPath();
    ctx.moveTo(-60, -52);
    ctx.lineTo(60, -52);
    ctx.lineTo(44, 56);
    ctx.lineTo(-44, 56);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-60, 0, 60, 0);
    cg.addColorStop(0, '#2a2e38');
    cg.addColorStop(0.5, '#464246');
    cg.addColorStop(1, '#22252e');
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = isGlowing ? `rgba(${bb.r}, ${bb.g}, ${bb.b}, 0.45)` : 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 坩堝内の残溶湯レベル
    const remain = Math.max(0.05, 1 - state.moldFill * 0.88);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-48, -44);
    ctx.lineTo(48, -44);
    ctx.lineTo(35, 46);
    ctx.lineTo(-35, 46);
    ctx.closePath();
    ctx.clip();

    // 水平を保つように逆回転して溶湯面を描画
    ctx.rotate(-angle);
    const liqY = 38 - remain * 70;
    ctx.fillStyle = isGlowing
      ? `rgb(${Math.max(230, bb.r)}, ${Math.max(125, bb.g)}, ${Math.max(30, bb.b)})`
      : `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
    ctx.fillRect(-90, liqY, 180, 140);
    ctx.restore();

    ctx.restore();

    // 充填率＆流量インジケータ（キャンバス左側）
    ctx.save();
    ctx.fillStyle = 'rgba(15, 19, 27, 0.82)';
    ctx.beginPath();
    ctx.roundRect(28, 308, 210, 110, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('金型充填率', 44, 334);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(state.moldFill * 100)}%`, 222, 336);

    // 充填バー
    ctx.fillStyle = '#1e2430';
    ctx.beginPath();
    ctx.roundRect(44, 348, 178, 10, 5);
    ctx.fill();
    ctx.fillStyle = state.moldFill >= 0.99 ? '#4ade80' : '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(44, 348, 178 * Math.min(1, state.moldFill), 10, 5);
    ctx.fill();

    // 湯流れ速度評価
    const flowLabel =
      state.pourRate < 0.03
        ? '待機中（傾けて注湯）'
        : state.pourRate > 0.72
        ? '速すぎ注意！（気泡リスク）'
        : '安定注湯（理想的な湯流れ）';
    const flowCol =
      state.pourRate < 0.03 ? '#94a3b8' : state.pourRate > 0.72 ? '#f87171' : '#4ade80';
    ctx.fillStyle = flowCol;
    ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(flowLabel, 44, 386);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 11px monospace';
    ctx.fillText(`溶湯温度: ${Math.round(state.tempC)}°C`, 44, 406);
    ctx.restore();
  }

  // ==================== STAGE 4: 冷却・硬化 ====================
  drawCoolScene(ctx, state, time) {
    const cx = 380;
    const cy = 258;
    const R = 136;
    const metal = state.metal;
    const isCryo = Boolean(metal.isCryogenic);
    const demoldTemp = getDemoldTemp(metal);
    const bb = tempToBlackbody(state.tempC);

    // 冷却槽（水冷時は青い冷却水トレイ、クライオ時は液体窒素／ドライアイス低温槽）
    if (state.coolingMode === 'quench' || isCryo) {
      const waterGrad = ctx.createLinearGradient(0, 392, 0, 446);
      if (isCryo) {
        waterGrad.addColorStop(0, state.coolingMode === 'quench' ? 'rgba(125, 211, 252, 0.55)' : 'rgba(186, 230, 253, 0.35)');
        waterGrad.addColorStop(1, 'rgba(12, 74, 110, 0.85)');
      } else {
        waterGrad.addColorStop(0, 'rgba(38, 146, 214, 0.45)');
        waterGrad.addColorStop(1, 'rgba(14, 68, 118, 0.75)');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(150, 396, 460, 50);
      ctx.strokeStyle = isCryo ? 'rgba(224, 242, 254, 0.75)' : 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 150; x <= 610; x += 12) {
        const y = 396 + Math.sin(x * 0.05 + time * 8) * 2.5;
        if (x === 150) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 精密金型ハウジング
    const housingGrad = ctx.createLinearGradient(cx - 180, cy - 175, cx + 180, cy + 175);
    housingGrad.addColorStop(0, isCryo ? '#384b61' : '#3a4252');
    housingGrad.addColorStop(0.5, isCryo ? '#223042' : '#252b36');
    housingGrad.addColorStop(1, '#1a1f28');
    ctx.fillStyle = housingGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 176, cy - 172, 352, 344, 18);
    ctx.fill();
    ctx.strokeStyle = isCryo ? '#7dd3fc' : state.coolingMode === 'quench' ? '#38bdf8' : '#525e75';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // クランプボルト
    [
      [cx - 150, cy - 146],
      [cx + 150, cy - 146],
      [cx - 150, cy + 146],
      [cx + 150, cy + 146],
    ].forEach(([bx, by]) => {
      ctx.fillStyle = '#535f75';
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // 金型内部で冷えて硬化していくメダル（法線マップシェーダーでリアルタイム描画！）
    const medalImg = this.medalRenderer.render({
      metal,
      finish: 'raw',
      tiltX: Math.sin(time * 0.6) * 0.12 - 0.25,
      tiltY: -0.35,
      tempC: state.tempC,
      qualityScore: state.qualityPreview || 92,
      fillRatio: 1.0,
    });

    // キャビティの影
    ctx.fillStyle = '#0d0f14';
    ctx.beginPath();
    ctx.arc(cx, cy, R + 6, 0, Math.PI * 2);
    ctx.fill();

    // 赤熱の外部グロー（クライオ低温時は氷青グロー）
    if (bb.a > 0.05) {
      ctx.save();
      ctx.shadowColor = `rgba(${bb.r}, ${bb.g}, ${bb.b}, ${(bb.a * 0.9).toFixed(2)})`;
      ctx.shadowBlur = 28;
      ctx.drawImage(medalImg, cx - R, cy - R, R * 2, R * 2);
      ctx.restore();
    } else if (isCryo && state.tempC < 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(125, 211, 252, 0.72)';
      ctx.shadowBlur = 24;
      ctx.drawImage(medalImg, cx - R, cy - R, R * 2, R * 2);
      ctx.restore();
    } else {
      ctx.drawImage(medalImg, cx - R, cy - R, R * 2, R * 2);
    }

    // 凝固点通過時の結晶化シマー演出
    const nearFreeze = Math.abs(state.tempC - metal.meltingPoint) < 85 && state.solidProgress > 0 && state.solidProgress < 1;
    if (nearFreeze) {
      ctx.save();
      ctx.strokeStyle = isCryo ? 'rgba(186, 230, 253, 0.75)' : 'rgba(255, 240, 180, 0.55)';
      ctx.lineWidth = 3;
      const ringR = R * (1 - state.solidProgress * 0.85);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(8, ringR), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 上部ステータスオーバーレイ
    ctx.fillStyle = 'rgba(13, 17, 24, 0.84)';
    ctx.beginPath();
    ctx.roundRect(cx - 155, 20, 310, 44, 22);
    ctx.fill();
    ctx.strokeStyle = isCryo ? 'rgba(125, 211, 252, 0.35)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const phaseText =
      state.tempC > metal.meltingPoint + 15
        ? isCryo
          ? 'クライオ予冷中'
          : '液相冷却中'
        : state.solidProgress < 1
        ? `${isCryo ? '凍結・結晶化中' : '凝固・結晶化中'} (${Math.round(state.solidProgress * 100)}%)`
        : state.tempC > demoldTemp
        ? isCryo
          ? '極低温安定化中（まもなく脱型可能）'
          : '固相冷却中（まもなく脱型可能）'
        : isCryo
        ? '凍結完了！脱型できます'
        : '硬化完了！脱型できます';

    ctx.fillStyle = state.tempC <= demoldTemp && state.solidProgress >= 1 ? '#4ade80' : '#f8fafc';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${phaseText}  |  ${Math.round(state.tempC)}°C`, cx, 42);
  }

  // ==================== STAGE 5: 脱型・完成メダル3D鑑賞 ====================
  drawInspectScene(ctx, state, time) {
    const cx = 380;
    const cy = 248;
    const R = 166;
    const metal = state.metal;

    // 背景スポットライト
    const spot = ctx.createRadialGradient(cx, cy - 30, 30, cx, cy, 320);
    spot.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
    spot.addColorStop(0.55, 'rgba(148, 163, 184, 0.04)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, this.logicalW, this.logicalH);

    // 展示台座の影
    const shadowGrad = ctx.createRadialGradient(cx, 442, 10, cx, 442, 160);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 442, 155, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D 傾きパラメータ（マウス追従＋微細な自動ゆらぎ）
    const tx = state.inspectTiltX + Math.sin(time * 0.9) * 0.05;
    const ty = state.inspectTiltY + Math.cos(time * 0.7) * 0.04;

    // 3D厚みエッジ（背面にわずかにオフセットした金属側面円盤を描画）
    const rim = (metal.finishes[state.finish] || metal.finishes.polished).rim;
    const edgeSteps = 10;
    for (let i = edgeSteps; i >= 1; i--) {
      const ox = -tx * i * 1.15;
      const oy = -ty * i * 1.15 + i * 0.45;
      const shade = 0.45 + (1 - i / edgeSteps) * 0.45;
      ctx.fillStyle = `rgb(${Math.round(rim[0] * shade)}, ${Math.round(rim[1] * shade)}, ${Math.round(rim[2] * shade)})`;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, R * (1 - Math.abs(tx) * 0.08), R * (1 - Math.abs(ty) * 0.08), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 法線マップ金属メダルのレンダリング（キャッシュ最適化）
    const renderKey = `${metal.id}|${state.finish}|${tx.toFixed(2)}|${ty.toFixed(2)}|${Math.round(state.qualityScore)}`;
    if (renderKey !== this.lastMedalKey) {
      this.cachedMedalCanvas = this.medalRenderer.render({
        metal,
        finish: state.finish,
        tiltX: tx,
        tiltY: ty,
        tempC: 25,
        qualityScore: state.qualityScore,
        fillRatio: 1.0,
      });
      this.lastMedalKey = renderKey;
    }

    // 軽やかな透視スケーリングで3Dチルト感を強調
    ctx.save();
    ctx.translate(cx, cy);
    const scaleX = 1 - Math.abs(tx) * 0.085;
    const scaleY = 1 - Math.abs(ty) * 0.085;
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(this.cachedMedalCanvas, -R, -R, R * 2, R * 2);
    ctx.restore();

    // 脱型直後の左右に開く金型ハーフの演出
    if (this.demoldProgress < 0.99) {
      const ease = 1 - Math.pow(1 - this.demoldProgress, 3);
      const slide = ease * 360;
      const alpha = 1 - ease;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#252c38';
      ctx.strokeStyle = '#58647c';
      ctx.lineWidth = 3;
      // 左ハーフ
      ctx.fillRect(cx - 180 - slide, cy - 178, 180, 356);
      ctx.strokeRect(cx - 180 - slide, cy - 178, 180, 356);
      // 右ハーフ
      ctx.fillRect(cx + slide, cy - 178, 180, 356);
      ctx.strokeRect(cx + slide, cy - 178, 180, 356);
      ctx.restore();
    }

    // 操作ヒント
    ctx.fillStyle = 'rgba(226, 232, 240, 0.62)';
    ctx.font = '500 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('カーソルを動かすとメダルの金属光沢・レリーフ陰影を確認できます', cx, 485);
  }

  drawParticles(ctx) {
    // 蒸気・煙
    this.steam.forEach((p) => {
      const t = p.life / p.maxLife;
      const a = p.alpha * (1 - t);
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(226, 236, 246, ${a.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(226, 236, 246, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 火の粉
    this.embers.forEach((p) => {
      const a = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 火花
    this.sparks.forEach((p) => {
      const a = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
      ctx.stroke();
      ctx.restore();
    });
  }

  /**
   * 高解像度メダルPNGデータを生成（ダウンロード・コレクション保存用）
   */
  exportMedalDataURL(metal, finish, qualityScore, size = 512) {
    const highRes = new MedalReliefRenderer(size);
    const rendered = highRes.render({
      metal,
      finish,
      tiltX: -0.32,
      tiltY: -0.38,
      tempC: 25,
      qualityScore,
      fillRatio: 1.0,
    });
    return rendered.toDataURL('image/png');
  }
}
