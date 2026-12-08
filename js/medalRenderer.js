// Medal.png 準拠の高精度レリーフ・法線マップ金属シェーダー＆金型キャビティ描画
import { tempToBlackbody } from './metals.js?v=20261208b';

/**
 * Medal.png (512x512座標系) の正確な幾何学形状をパス描画する
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} size 描画サイズ（正方形）
 * @param {number} strokeScale 線幅の微調整倍率
 */
export function drawMedalEmblemGeometry(ctx, size, strokeScale = 1.0) {
  const s = size / 512;
  ctx.save();
  ctx.scale(s, s);
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';

  // 外周リング (外径254, 内径242 -> 中心半径247.5, 線幅13)
  ctx.lineWidth = 13 * strokeScale;
  ctx.beginPath();
  ctx.arc(256, 256, 247.5, 0, Math.PI * 2);
  ctx.stroke();

  // 内周リング (中心半径217.5, 線幅12.5)
  ctx.lineWidth = 12.5 * strokeScale;
  ctx.beginPath();
  ctx.arc(256, 256, 217.5, 0, Math.PI * 2);
  ctx.stroke();

  // 内部要素を内周リングの内側〜外周リング内にクリップ
  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.clip();

  // 中央の垂直背骨ライン (x=256, 幅17)
  ctx.lineWidth = 17 * strokeScale;
  ctx.beginPath();
  ctx.moveTo(256, 6);
  ctx.lineTo(256, 506);
  ctx.stroke();

  // 内周リング内に収める要素
  ctx.beginPath();
  ctx.arc(256, 256, 222, 0, Math.PI * 2);
  ctx.clip();

  // 逆三角形 (頂点: 左上(79,129), 右上(433,129), 下(256,474))
  ctx.lineWidth = 13.5 * strokeScale;
  ctx.beginPath();
  ctx.moveTo(79, 129);
  ctx.lineTo(433, 129);
  ctx.lineTo(256, 474);
  ctx.closePath();
  ctx.stroke();

  // 中心ハブからの6本放射ライン (中心ハブ: (256, 260))
  const hubX = 256;
  const hubY = 260;

  // 上部内側スポーク2本: (197, 129) & (315, 129) -> ハブ
  ctx.lineWidth = 13 * strokeScale;
  ctx.beginPath();
  ctx.moveTo(197, 129);
  ctx.lineTo(hubX, hubY);
  ctx.moveTo(315, 129);
  ctx.lineTo(hubX, hubY);
  ctx.stroke();

  // 中段斜めスポーク2本: 三角形上角 (79, 129) & (433, 129) -> ハブ
  ctx.lineWidth = 13.5 * strokeScale;
  ctx.beginPath();
  ctx.moveTo(79, 129);
  ctx.lineTo(hubX, hubY);
  ctx.moveTo(433, 129);
  ctx.lineTo(hubX, hubY);
  ctx.stroke();

  // 下段斜めスポーク2本: ハブ -> 三角形左右辺 (183, 333) & (329, 333)
  ctx.lineWidth = 13 * strokeScale;
  ctx.beginPath();
  ctx.moveTo(hubX, hubY);
  ctx.lineTo(183, 333);
  ctx.moveTo(hubX, hubY);
  ctx.lineTo(329, 333);
  ctx.stroke();

  // 中心ハブの結合円
  ctx.beginPath();
  ctx.arc(hubX, hubY, 17 * strokeScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * 事前計算されたハイトマップ・法線マップを用いて、
 * リアルな3D金属レリーフ＆熱放射（黒体放射）を描画するレンダラー
 */
export class MedalReliefRenderer {
  constructor(resolution = 320) {
    this.size = resolution;
    this.offscreen = document.createElement('canvas');
    this.offscreen.width = resolution;
    this.offscreen.height = resolution;
    this.offCtx = this.offscreen.getContext('2d');
    this.imageData = this.offCtx.createImageData(resolution, resolution);

    // 事前計算バッファ
    const count = resolution * resolution;
    this.mask = new Uint8Array(count);       // 0=外部, 1=メダル本体
    this.emblem = new Float32Array(count);   // 0..1 レリーフの盛り上がり度
    this.nx = new Float32Array(count);       // 法線 X
    this.ny = new Float32Array(count);       // 法線 Y
    this.nz = new Float32Array(count);       // 法線 Z
    this.ao = new Float32Array(count);       // 窪みのアンビエントオクルージョン (0..1)
    this.grain = new Float32Array(count);    // 鋳肌の微細ノイズ (-1..1)
    this.radialDist = new Float32Array(count); // 中心距離 (0..1)

    this.buildHeightAndNormals();
  }

  buildHeightAndNormals() {
    const N = this.size;
    // 1. エンブレムのシャープなマスクを描画
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = N;
    rawCanvas.height = N;
    const rCtx = rawCanvas.getContext('2d');
    rCtx.clearRect(0, 0, N, N);
    rCtx.strokeStyle = '#ffffff';
    rCtx.fillStyle = '#ffffff';
    // わずかに余白を作って外周の面取りを綺麗に出す
    const pad = N * 0.04;
    rCtx.save();
    rCtx.translate(pad, pad);
    drawMedalEmblemGeometry(rCtx, N - pad * 2, 1.02);
    rCtx.restore();

    // 2. 面取り(ベベル)を作るためにソフトブラー版を2段階合成
    const blur1 = document.createElement('canvas');
    blur1.width = N;
    blur1.height = N;
    const b1 = blur1.getContext('2d');
    b1.filter = `blur(${(N / 160).toFixed(1)}px)`;
    b1.drawImage(rawCanvas, 0, 0);

    const blur2 = document.createElement('canvas');
    blur2.width = N;
    blur2.height = N;
    const b2 = blur2.getContext('2d');
    b2.filter = `blur(${(N / 64).toFixed(1)}px)`;
    b2.drawImage(rawCanvas, 0, 0);

    const rawPx = rCtx.getImageData(0, 0, N, N).data;
    const b1Px = b1.getImageData(0, 0, N, N).data;
    const b2Px = b2.getImageData(0, 0, N, N).data;

    const height = new Float32Array(N * N);
    const half = N * 0.5;
    const medalR = half * 0.92; // メダル円盤半径

    // 決定論的ハッシュで自然な鋳肌マイクロテクスチャを生成
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 4294967296) * 2 - 1;
    };

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const idx = y * N + x;
        const dx = (x + 0.5 - half) / medalR;
        const dy = (y + 0.5 - half) / medalR;
        const dist = Math.hypot(dx, dy);
        this.radialDist[idx] = dist;

        if (dist <= 1.0) {
          this.mask[idx] = 1;
          const a0 = rawPx[idx * 4 + 3] / 255;
          const a1 = b1Px[idx * 4 + 3] / 255;
          const a2 = b2Px[idx * 4 + 3] / 255;

          // クッキリしつつエッジに滑らかな面取りがあるレリーフ高さ
          const emb = Math.min(1, a0 * 0.55 + a1 * 0.45);
          this.emblem[idx] = emb;

          // メダル外周の丸み(ドーム状リム)
          const rimCurve = dist > 0.91 ? Math.cos(((dist - 0.91) / 0.09) * Math.PI * 0.5) : 1.0;

          // ベース盤面のわずかな曲面 + レリーフ隆起
          const dome = Math.sqrt(Math.max(0, 1 - dist * dist * 0.08));
          const g = rand();
          this.grain[idx] = g;

          // 窪みAO: レリーフのすぐ際（b2が高くa0が低い場所）が暗くなる
          const crevice = Math.max(0, a2 - a0 * 0.85);
          this.ao[idx] = Math.max(0.32, 1.0 - crevice * 0.95);

          height[idx] = (0.36 * dome + emb * 0.52) * rimCurve;
        } else {
          this.mask[idx] = 0;
          height[idx] = 0;
        }
      }
    }

    // 3. Sobel 勾配から法線ベクトルを算出
    const strength = N * 0.032;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const idx = y * N + x;
        if (!this.mask[idx]) continue;

        const tl = height[(y - 1) * N + (x - 1)];
        const tc = height[(y - 1) * N + x];
        const tr = height[(y - 1) * N + (x + 1)];
        const ml = height[y * N + (x - 1)];
        const mr = height[y * N + (x + 1)];
        const bl = height[(y + 1) * N + (x - 1)];
        const bc = height[(y + 1) * N + x];
        const br = height[(y + 1) * N + (x + 1)];

        const gx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
        const gy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
        const gz = 1.0;
        const invLen = 1 / Math.hypot(gx, gy, gz);

        this.nx[idx] = -gx * invLen;
        this.ny[idx] = -gy * invLen;
        this.nz[idx] = gz * invLen;
      }
    }
  }

  /**
   * 金属マテリアル・表面仕上げ・傾き・温度・品質スコアに応じてメダルをレンダリング
   * @returns {HTMLCanvasElement} レンダリング済みのオフスクリーンキャンバス
   */
  render({
    metal,
    finish = 'polished',
    tiltX = -0.35, // -1..1
    tiltY = -0.45, // -1..1
    tempC = 25,
    qualityScore = 95,
    fillRatio = 1.0, // 注湯中の充填率 (0..1)
  }) {
    const N = this.size;
    const data = this.imageData.data;
    const mat = metal.finishes[finish] || metal.finishes.polished;
    const [bR, bG, bB] = mat.base;
    const [hR, hG, hB] = mat.highlight;
    const [sR, sG, sB] = mat.shadow;
    const roughness = mat.roughness;
    const specPower = 12 + (1 - roughness) * 76;
    const specAmp = mat.specular;
    const isAntiqued = finish === 'antiqued';
    const isIridescent = Boolean(mat.iridescent);

    // 品質が低い場合の鋳肌ざらつき増加
    const defectNoise = Math.max(0, (90 - qualityScore) / 90) * 0.22;
    const grainAmp = (finish === 'raw' ? 0.14 : finish === 'antiqued' ? 0.09 : 0.03) + defectNoise;

    // 主光源・補助リムライトベクトル
    const l1x = tiltX * 0.95 - 0.25;
    const l1y = tiltY * 0.95 - 0.35;
    const l1z = 0.88;
    const l1Len = Math.hypot(l1x, l1y, l1z);
    const L1x = l1x / l1Len;
    const L1y = l1y / l1Len;
    const L1z = l1z / l1Len;

    // ハーフベクトル (視線=(0,0,1))
    const H1x = L1x;
    const H1y = L1y;
    const H1z = L1z + 1.0;
    const H1Len = Math.hypot(H1x, H1y, H1z);
    const h1x = H1x / H1Len;
    const h1y = H1y / H1Len;
    const h1z = H1z / H1Len;

    // 逆サイドからの環境反射ライト
    const L2x = -L1x * 0.8;
    const L2y = -L1y * 0.6 + 0.3;
    const L2z = 0.55;
    const l2Len = Math.hypot(L2x, L2y, L2z);
    const l2nx = L2x / l2Len;
    const l2ny = L2y / l2Len;
    const l2nz = L2z / l2Len;

    // 熱放射チェック
    const isHot = tempC > 430;
    const half = N * 0.5;
    const fillCutY = N * (1 - fillRatio);

    for (let y = 0; y < N; y++) {
      const rowOff = y * N;
      for (let x = 0; x < N; x++) {
        const idx = rowOff + x;
        const p = idx * 4;

        if (!this.mask[idx] || y < fillCutY) {
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = 0;
          continue;
        }

        const g = this.grain[idx];
        const emb = this.emblem[idx];
        // 微細な鋳肌による法線ゆらぎ
        const nx = this.nx[idx] + g * grainAmp * 0.45;
        const ny = this.ny[idx] - g * grainAmp * 0.45;
        const nz = this.nz[idx];

        // 拡散・環境反射
        const ndl1 = Math.max(0, nx * L1x + ny * L1y + nz * L1z);
        const ndl2 = Math.max(0, nx * l2nx + ny * l2ny + nz * l2nz);
        const ndh1 = Math.max(0, nx * h1x + ny * h1y + nz * h1z);

        // 金属らしい異方性（放射状ヘアライン風）反射バンド
        const dx = x - half;
        const dy = y - half;
        const angle = Math.atan2(dy, dx);
        const aniso = Math.pow(Math.abs(Math.sin(angle * 2 + tiltX * 2.2 - tiltY * 1.4)), 3.2) * (1 - roughness * 0.7) * 0.32;

        const spec = Math.pow(ndh1, specPower) * specAmp;
        const broadSpec = Math.pow(ndh1, 6.0) * specAmp * 0.28;

        // いぶし仕上げ時は窪み・盤面を暗く、凸レリーフ頂面を明るく磨いたコントラストにする
        let ao = this.ao[idx];
        if (isAntiqued) {
          ao = ao * (0.62 + emb * 0.45);
        }

        // 凸レリーフの頂面は少し明るく抜ける
        const reliefBoost = 0.88 + emb * 0.22;
        const diff = (0.28 + ndl1 * 0.68 + ndl2 * 0.24 + aniso) * ao * reliefBoost;

        // ベース色からシャドウ〜ハイライトへ補間
        const shadeT = Math.max(0, Math.min(1, diff));
        let r = sR + (bR - sR) * Math.min(1, shadeT * 1.35);
        let gr = sG + (bG - sG) * Math.min(1, shadeT * 1.35);
        let b = sB + (bB - sB) * Math.min(1, shadeT * 1.35);

        // ハイライト＆鏡面反射の加算
        const hiMix = Math.min(1, spec + broadSpec + Math.max(0, shadeT - 0.75) * 0.9);
        r = r + (hR - r) * hiMix + spec * 75;
        gr = gr + (hG - gr) * hiMix + spec * 75;
        b = b + (hB - b) * hiMix + spec * 75;

        // チタン焼き入れの玉虫色（ヒートブルー・パープル・ゴールド干渉色）
        if (isIridescent) {
          const dist = this.radialDist[idx];
          const phase = dist * 5.2 + nx * 1.6 + ny * 1.2 + tiltX * 1.5;
          r += Math.sin(phase) * 28;
          gr += Math.sin(phase + 2.1) * 18;
          b += Math.sin(phase + 4.1) * 44;
        }

        // 鋳肌の微細明暗
        const grainDelta = g * grainAmp * 34;
        r += grainDelta;
        gr += grainDelta;
        b += grainDelta;

        // 黒体放射による赤熱・白熱オーバーレイ（外周はやや早く冷える演出）
        if (isHot) {
          const localTemp = tempC - this.radialDist[idx] * 95 + (1 - emb) * 35;
          const bb = tempToBlackbody(localTemp);
          if (bb.a > 0.01) {
            const glow = bb.a;
            r = r * (1 - glow * 0.72) + bb.r * glow * 1.15;
            gr = gr * (1 - glow * 0.72) + bb.g * glow * 1.15;
            b = b * (1 - glow * 0.72) + bb.b * glow * 1.15;
          }
        }

        // 外周アンチエイリアス
        const edgeDist = this.radialDist[idx];
        const alpha = edgeDist > 0.985 ? Math.max(0, (1.0 - edgeDist) / 0.015) : 1.0;

        data[p] = Math.max(0, Math.min(255, r));
        data[p + 1] = Math.max(0, Math.min(255, gr));
        data[p + 2] = Math.max(0, Math.min(255, b));
        data[p + 3] = Math.round(alpha * 255);
      }
    }

    this.offCtx.putImageData(this.imageData, 0, 0);
    return this.offscreen;
  }
}

/**
 * 金型キャビティ内に彫られた Medal.png の溝と、注ぎ込まれた溶湯の充填・冷却を描画する
 */
export function drawMoldCavityEmblem(ctx, cx, cy, radius, {
  fillRatio = 0,
  tempC = 25,
  metal = null,
  time = 0,
  isMolten = true,
}) {
  const size = radius * 2;
  ctx.save();
  ctx.translate(cx - radius, cy - radius);

  // 1. 金型円形キャビティの窪みベース（黒鉛・耐熱鋼の質感）
  const bgGrad = ctx.createRadialGradient(radius * 0.75, radius * 0.7, radius * 0.1, radius, radius, radius * 1.05);
  bgGrad.addColorStop(0, '#2c313a');
  bgGrad.addColorStop(0.75, '#1d2027');
  bgGrad.addColorStop(1, '#12141a');
  ctx.beginPath();
  ctx.arc(radius, radius, radius * 0.99, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // 2. 金型に彫り込まれた Medal.png の陰刻（凹みライン）
  ctx.save();
  // 上辺にわずかな影、下辺にハイライトを入れて「彫り込み」感を出す
  ctx.translate(1.2, 1.5);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  drawMedalEmblemGeometry(ctx, size, 1.0);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#0d0f13';
  ctx.fillStyle = '#0d0f13';
  drawMedalEmblemGeometry(ctx, size, 1.0);
  ctx.restore();

  // 3. 注ぎ込まれた溶湯（または硬化途中の金属）の充填クリップ描画
  if (fillRatio > 0.005) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(radius, radius, radius * 0.985, 0, Math.PI * 2);
    ctx.clip();

    // 下から上へ波打ちながら充填される液面ライン
    const surfaceY = size * (1.0 - fillRatio);
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, surfaceY);
    const waveAmp = fillRatio < 0.98 && isMolten ? 4.5 : 0;
    for (let x = 0; x <= size; x += 8) {
      const wy = surfaceY + Math.sin(x * 0.06 + time * 9.0) * waveAmp;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.clip();

    // 金属固有のベースカラー + 黒体放射の合成
    const bb = tempToBlackbody(tempC);
    const baseRgb = metal ? metal.finishes.raw.base : [180, 185, 195];
    const glow = Math.min(1, bb.a * 1.15);
    const r = Math.round(baseRgb[0] * (1 - glow * 0.78) + bb.r * glow);
    const g = Math.round(baseRgb[1] * (1 - glow * 0.78) + bb.g * glow);
    const b = Math.round(baseRgb[2] * (1 - glow * 0.78) + bb.b * glow);

    const fillGrad = ctx.createRadialGradient(radius, radius, radius * 0.1, radius, radius, radius);
    fillGrad.addColorStop(0, `rgb(${Math.min(255, r + 35)}, ${Math.min(255, g + 28)}, ${Math.min(255, b + 18)})`);
    fillGrad.addColorStop(0.75, `rgb(${r}, ${g}, ${b})`);
    fillGrad.addColorStop(1, `rgb(${Math.max(0, r - 45)}, ${Math.max(0, g - 45)}, ${Math.max(0, b - 40)})`);
    ctx.fillStyle = fillGrad;
    ctx.fillRect(0, 0, size, size);

    // 溝（Medal.png 紋様）部分がより熱を帯びて／浮かび上がって見える表現
    ctx.save();
    if (tempC > 460) {
      ctx.shadowColor = `rgba(${bb.r}, ${bb.g}, ${bb.b}, ${(bb.a * 0.85).toFixed(2)})`;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = `rgba(${Math.min(255, bb.r + 35)}, ${Math.min(255, bb.g + 40)}, ${Math.min(255, bb.b + 30)}, ${(0.35 + bb.a * 0.55).toFixed(2)})`;
      ctx.fillStyle = ctx.strokeStyle;
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    }
    drawMedalEmblemGeometry(ctx, size, 0.92);
    ctx.restore();

    // 液面のメニスカス（注湯中のみ：高温時は白熱、低温液体金属は銀白鏡面ハイライト）
    if (fillRatio < 0.99 && isMolten) {
      ctx.strokeStyle =
        tempC > 430
          ? `rgba(255, 248, 210, ${(0.5 + bb.a * 0.5).toFixed(2)})`
          : 'rgba(240, 248, 255, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const wy = surfaceY + Math.sin(x * 0.06 + time * 9.0) * waveAmp;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  // 4. 金型の内壁ベゼルリング
  ctx.beginPath();
  ctx.arc(radius, radius, radius * 0.99, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#3b424f';
  ctx.stroke();

  ctx.restore();
}
