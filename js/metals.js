// 金属マスタデータ・タングステン対応・合金合成エンジン・黒体放射カラー計算
export const MEDAL_VOLUME_CM3 = 18.0; // 直径約60mm・厚さ約6.4mm相当のメダル体積

export const METALS = [
  {
    id: 'zinc',
    name: '亜鉛',
    en: 'Zinc',
    symbol: 'Zn',
    atomicNumber: 30,
    meltingPoint: 420,
    optimalMin: 450,
    optimalMax: 515,
    overheatTemp: 640,
    boilingPoint: 907,
    density: 7.14,
    latentHeatSec: 3.0,
    heatGainMult: 1.15,
    coolingRate: 1.15,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '初級',
    badgeColor: '#9eb3c2',
    description: '420°Cの低温で素早く融解するダイカストの定番金属。青みを帯びた落ち着いた銀灰色に仕上がります。銅と混ぜると黄金色の真鍮になります。',
    finishes: {
      raw: {
        base: [148, 162, 174],
        highlight: [215, 228, 238],
        shadow: [62, 72, 82],
        rim: [176, 190, 202],
        roughness: 0.42,
        specular: 0.55,
      },
      polished: {
        base: [174, 190, 204],
        highlight: [244, 250, 255],
        shadow: [78, 92, 106],
        rim: [204, 218, 232],
        roughness: 0.16,
        specular: 0.88,
      },
      antiqued: {
        base: [110, 122, 134],
        highlight: [192, 205, 216],
        shadow: [38, 46, 54],
        rim: [146, 160, 172],
        roughness: 0.34,
        specular: 0.62,
      },
    },
  },
  {
    id: 'aluminum',
    name: 'アルミニウム',
    en: 'Aluminum',
    symbol: 'Al',
    atomicNumber: 13,
    meltingPoint: 660,
    optimalMin: 700,
    optimalMax: 775,
    overheatTemp: 920,
    boilingPoint: 2470,
    density: 2.70,
    latentHeatSec: 3.6,
    heatGainMult: 1.05,
    coolingRate: 1.38,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '初級',
    badgeColor: '#d0dae3',
    description: '軽量で熱伝導率が高く扱いやすい現代の代表金属。660°Cで融解し冷却もスムーズ。銅・亜鉛・チタンとの合金素材としても優秀です。',
    finishes: {
      raw: {
        base: [188, 196, 204],
        highlight: [242, 246, 250],
        shadow: [92, 98, 106],
        rim: [210, 218, 224],
        roughness: 0.36,
        specular: 0.65,
      },
      polished: {
        base: [210, 218, 226],
        highlight: [255, 255, 255],
        shadow: [112, 120, 130],
        rim: [232, 238, 244],
        roughness: 0.12,
        specular: 0.95,
      },
      antiqued: {
        base: [146, 154, 164],
        highlight: [224, 232, 240],
        shadow: [58, 64, 72],
        rim: [176, 184, 194],
        roughness: 0.32,
        specular: 0.68,
      },
    },
  },
  {
    id: 'silver',
    name: '銀',
    en: 'Silver',
    symbol: 'Ag',
    atomicNumber: 47,
    meltingPoint: 962,
    optimalMin: 1010,
    optimalMax: 1095,
    overheatTemp: 1230,
    boilingPoint: 2162,
    density: 10.49,
    latentHeatSec: 4.1,
    heatGainMult: 1.0,
    coolingRate: 1.48,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '中級',
    badgeColor: '#eef2f7',
    description: '962°Cで融解する貴金属。全金属中最高の可視光反射率と熱伝導率を誇り、澄み切った白銀の輝きとずっしりとした重みを持ちます。',
    finishes: {
      raw: {
        base: [204, 208, 214],
        highlight: [252, 253, 255],
        shadow: [104, 108, 118],
        rim: [226, 230, 236],
        roughness: 0.28,
        specular: 0.80,
      },
      polished: {
        base: [224, 228, 234],
        highlight: [255, 255, 255],
        shadow: [122, 128, 140],
        rim: [246, 248, 252],
        roughness: 0.08,
        specular: 1.0,
      },
      antiqued: {
        base: [154, 156, 162],
        highlight: [245, 247, 250],
        shadow: [42, 44, 52],
        rim: [198, 202, 210],
        roughness: 0.24,
        specular: 0.82,
      },
    },
  },
  {
    id: 'gold',
    name: '金',
    en: 'Gold',
    symbol: 'Au',
    atomicNumber: 79,
    meltingPoint: 1064,
    optimalMin: 1110,
    optimalMax: 1195,
    overheatTemp: 1340,
    boilingPoint: 2856,
    density: 19.32,
    latentHeatSec: 4.3,
    heatGainMult: 0.98,
    coolingRate: 1.25,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '中級',
    badgeColor: '#f4c542',
    description: '1064°Cで融解する王道の貴金属。圧倒的な比重（19.32 g/cm³）と永遠の山吹色の光沢。銅や銀と合わせてピンク・ホワイトゴールドも鋳造できます。',
    finishes: {
      raw: {
        base: [208, 166, 62],
        highlight: [255, 234, 148],
        shadow: [102, 72, 16],
        rim: [228, 186, 82],
        roughness: 0.28,
        specular: 0.82,
      },
      polished: {
        base: [228, 184, 66],
        highlight: [255, 248, 198],
        shadow: [118, 82, 18],
        rim: [248, 208, 96],
        roughness: 0.09,
        specular: 1.0,
      },
      antiqued: {
        base: [168, 128, 44],
        highlight: [248, 216, 118],
        shadow: [58, 38, 8],
        rim: [204, 162, 62],
        roughness: 0.26,
        specular: 0.78,
      },
    },
  },
  {
    id: 'copper',
    name: '銅',
    en: 'Copper',
    symbol: 'Cu',
    atomicNumber: 29,
    meltingPoint: 1085,
    optimalMin: 1140,
    optimalMax: 1230,
    overheatTemp: 1380,
    boilingPoint: 2562,
    density: 8.96,
    latentHeatSec: 4.4,
    heatGainMult: 0.96,
    coolingRate: 1.36,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '中級',
    badgeColor: '#d97b4c',
    description: '1085°Cで融解する赤銅色の伝統金属。亜鉛と混ぜれば真鍮、金と混ぜればピンクゴールドなど、合金づくりの要となる万能金属です。',
    finishes: {
      raw: {
        base: [186, 108, 72],
        highlight: [246, 184, 144],
        shadow: [82, 38, 22],
        rim: [208, 128, 90],
        roughness: 0.34,
        specular: 0.74,
      },
      polished: {
        base: [212, 126, 86],
        highlight: [255, 216, 188],
        shadow: [98, 46, 24],
        rim: [234, 152, 112],
        roughness: 0.11,
        specular: 0.96,
      },
      antiqued: {
        base: [132, 74, 52],
        highlight: [218, 148, 112],
        shadow: [42, 22, 18],
        rim: [168, 98, 68],
        roughness: 0.32,
        specular: 0.68,
      },
    },
  },
  {
    id: 'iron',
    name: '鉄',
    en: 'Iron',
    symbol: 'Fe',
    atomicNumber: 26,
    meltingPoint: 1538,
    optimalMin: 1585,
    optimalMax: 1670,
    overheatTemp: 1775,
    boilingPoint: 2862,
    density: 7.87,
    latentHeatSec: 5.2,
    heatGainMult: 0.92,
    coolingRate: 0.88,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '上級',
    badgeColor: '#7a828c',
    description: '1538°Cの高温を必要とする溶鉱炉の主役。白熱する湯から火花が舞い、硬化後は無骨で力強い黒鉄・鋼の質感に仕上がります。',
    finishes: {
      raw: {
        base: [96, 102, 110],
        highlight: [168, 176, 186],
        shadow: [32, 36, 42],
        rim: [122, 128, 138],
        roughness: 0.46,
        specular: 0.56,
      },
      polished: {
        base: [134, 142, 152],
        highlight: [228, 236, 245],
        shadow: [46, 52, 60],
        rim: [166, 174, 186],
        roughness: 0.16,
        specular: 0.88,
      },
      antiqued: {
        base: [66, 70, 78],
        highlight: [142, 150, 164],
        shadow: [18, 20, 26],
        rim: [94, 100, 112],
        roughness: 0.40,
        specular: 0.62,
      },
    },
  },
  {
    id: 'titanium',
    name: 'チタン',
    en: 'Titanium',
    symbol: 'Ti',
    atomicNumber: 22,
    meltingPoint: 1668,
    optimalMin: 1715,
    optimalMax: 1800,
    overheatTemp: 1885,
    boilingPoint: 3287,
    density: 4.51,
    latentHeatSec: 5.8,
    heatGainMult: 0.88,
    coolingRate: 0.70,
    maxFurnaceTemp: 1950,
    requiresShield: true,
    difficulty: '特級',
    badgeColor: '#8e97b0',
    description: '1668°Cの超高融点を誇る航空宇宙グレードの金属。Ar（アルゴン）不活性ガスシールド推奨。焼き入れ仕上げで虹色のヒートブルーが浮かびます。',
    finishes: {
      raw: {
        base: [132, 138, 150],
        highlight: [204, 212, 224],
        shadow: [50, 54, 64],
        rim: [158, 166, 178],
        roughness: 0.38,
        specular: 0.68,
      },
      polished: {
        base: [156, 164, 178],
        highlight: [240, 246, 255],
        shadow: [62, 68, 82],
        rim: [188, 196, 212],
        roughness: 0.14,
        specular: 0.92,
      },
      antiqued: {
        base: [110, 126, 172],
        highlight: [198, 216, 255],
        shadow: [48, 38, 88],
        rim: [148, 134, 198],
        roughness: 0.20,
        specular: 0.90,
        iridescent: true,
      },
    },
  },
  {
    id: 'tungsten',
    name: 'タングステン',
    en: 'Tungsten',
    symbol: 'W',
    atomicNumber: 74,
    meltingPoint: 3422,
    optimalMin: 3485,
    optimalMax: 3630,
    overheatTemp: 3760,
    boilingPoint: 5555,
    density: 19.25,
    latentHeatSec: 6.6,
    heatGainMult: 0.84,
    coolingRate: 0.86,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '極級',
    badgeColor: '#5c6678',
    description: '全純金属中で最高となる3422°Cの超絶融点と、金に匹敵する19.25 g/cm³の超重量を誇る希少金属。プラズマアーク超高温炉とAr不活性ガスシールドを稼働させて鋳造します。',
    finishes: {
      raw: {
        base: [78, 84, 96],
        highlight: [158, 168, 184],
        shadow: [22, 26, 34],
        rim: [108, 116, 130],
        roughness: 0.40,
        specular: 0.66,
      },
      polished: {
        base: [106, 114, 128],
        highlight: [232, 240, 255],
        shadow: [30, 36, 48],
        rim: [146, 156, 174],
        roughness: 0.10,
        specular: 0.98,
      },
      antiqued: {
        base: [52, 58, 72],
        highlight: [164, 180, 208],
        shadow: [12, 16, 24],
        rim: [84, 96, 118],
        roughness: 0.26,
        specular: 0.78,
      },
    },
  },
];

// ワンクリックで試せる実在の名門合金プリセット
export const ALLOY_PRESETS = [
  {
    id: 'brass',
    label: '真鍮（黄銅）',
    formula: 'Cu 70% + Zn 30%',
    recipe: [
      { id: 'copper', ratio: 70 },
      { id: 'zinc', ratio: 30 },
    ],
  },
  {
    id: 'rose_gold',
    label: 'ピンクゴールド',
    formula: 'Au 75% + Cu 25%',
    recipe: [
      { id: 'gold', ratio: 75 },
      { id: 'copper', ratio: 25 },
    ],
  },
  {
    id: 'sterling_silver',
    label: 'スターリングシルバー',
    formula: 'Ag 92% + Cu 8%',
    recipe: [
      { id: 'silver', ratio: 92 },
      { id: 'copper', ratio: 8 },
    ],
  },
  {
    id: 'electrum',
    label: 'エレクトラム（琥珀金）',
    formula: 'Au 55% + Ag 45%',
    recipe: [
      { id: 'gold', ratio: 55 },
      { id: 'silver', ratio: 45 },
    ],
  },
  {
    id: 'ti_al',
    label: 'チタンアルミナイド',
    formula: 'Ti 60% + Al 40%',
    recipe: [
      { id: 'titanium', ratio: 60 },
      { id: 'aluminum', ratio: 40 },
    ],
  },
  {
    id: 'tungsten_steel',
    label: 'タングステン鋼',
    formula: 'Fe 80% + W 20%',
    recipe: [
      { id: 'iron', ratio: 80 },
      { id: 'tungsten', ratio: 20 },
    ],
  },
];

export function getMetalById(id) {
  return METALS.find((m) => m.id === id) || METALS[0];
}

export function getMedalWeightGrams(material) {
  return Math.round(material.density * MEDAL_VOLUME_CM3 * 10) / 10;
}

function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function blendRGB(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/**
 * 構成金属と配合比から実在の有名合金を判定し、固有名称・解説・色調補正を返す
 */
function matchFamousAlloy(components) {
  const map = Object.fromEntries(components.map((c) => [c.metal.id, c.fraction]));
  const ids = new Set(components.map((c) => c.metal.id));
  const count = components.length;

  // 2元合金の代表例
  if (count === 2) {
    if (ids.has('copper') && ids.has('zinc')) {
      return {
        name: '真鍮（黄銅）',
        en: 'Brass',
        description: '銅と亜鉛が溶け合った黄金色の伝統合金。純銅より融点が低く湯回りが良好で、アンティーク調の美しいメダルに仕上がります。',
        colorTint: { base: [212, 178, 78], highlight: [255, 240, 172], shadow: [96, 74, 22], rim: [232, 198, 96] },
        tintStrength: 0.72,
      };
    }
    if (ids.has('gold') && ids.has('copper')) {
      return {
        name: 'ピンクゴールド',
        en: 'Rose Gold',
        description: '金と銅を調和させた華やかな薔薇色の宝飾合金。純金より硬度が高く、温かみのある気品漂う光沢を放ちます。',
        colorTint: { base: [228, 158, 126], highlight: [255, 226, 206], shadow: [112, 62, 42], rim: [242, 178, 146] },
        tintStrength: 0.65,
      };
    }
    if (ids.has('gold') && ids.has('silver')) {
      const isElectrum = map.gold >= 0.35 && map.gold <= 0.75;
      return {
        name: isElectrum ? 'エレクトラム（琥珀金）' : 'ホワイトゴールド調合金',
        en: isElectrum ? 'Electrum' : 'Pale Gold Alloy',
        description: '古代リディアの最初の貨幣にも使われた金銀自然合金。白銀と黄金が溶け合った優美な淡金色に輝きます。',
        colorTint: { base: [226, 214, 152], highlight: [255, 250, 222], shadow: [116, 104, 62], rim: [240, 230, 178] },
        tintStrength: 0.55,
      };
    }
    if (ids.has('silver') && ids.has('copper')) {
      const isSterling = map.silver >= 0.80;
      return {
        name: isSterling ? 'スターリングシルバー' : '銀銅合金（四分一調）',
        en: isSterling ? 'Sterling Silver' : 'Shibuichi-style Ag-Cu',
        description: isSterling
          ? '銀に少量の銅を加えて強度と耐久性を高めた宝飾用純銀合金（SV925系）。澄んだ白銀の輝きを長く保ちます。'
          : '日本の伝統工芸「四分一（朧銀）」に通じる銀と銅の合金。いぶし仕上げで奥深い朧色の陰影が浮かびます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('copper') && ids.has('aluminum')) {
      return {
        name: 'アルミニウム青銅',
        en: 'Aluminum Bronze',
        description: '銅とアルミニウムの結合による高強度・耐食性の黄金色合金。船舶プロペラや硬貨にも使われる優れた鋳造性を誇ります。',
        colorTint: { base: [208, 162, 92], highlight: [255, 230, 176], shadow: [92, 64, 28], rim: [226, 182, 114] },
        tintStrength: 0.58,
      };
    }
    if (ids.has('zinc') && ids.has('aluminum')) {
      return {
        name: 'ザマック（亜鉛アルミ合金）',
        en: 'Zamak Alloy',
        description: '精密ダイカストの王様とも呼ばれる亜鉛・アルミニウム合金。低温で驚くほど綺麗に金型の細部まで流れ込みます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('titanium') && ids.has('aluminum')) {
      return {
        name: 'チタンアルミナイド',
        en: 'Titanium Aluminide',
        description: 'ジェットエンジンタービンにも採用される超軽量・耐熱の航空宇宙合金。羽のように軽く、洗練された銀灰色の輝きを持ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('tungsten')) {
      return {
        name: 'タングステン鋼（ハイス鋼系）',
        en: 'Tungsten Tool Steel',
        description: '鉄にタングステンを溶かし込んだ超硬質・耐熱の特殊合金鋼。重厚な黒銀の輝きと圧倒的な存在感を放ちます。',
        colorTint: { base: [88, 96, 112], highlight: [204, 216, 236], shadow: [24, 28, 38], rim: [128, 138, 158] },
        tintStrength: 0.45,
      };
    }
    if (ids.has('tungsten') && ids.has('copper')) {
      return {
        name: '銅タングステン重合金',
        en: 'Copper-Tungsten Alloy',
        description: 'ロケットノズルや高電圧電極に用いられる高熱伝導・高密度の複合重合金。赤銅の温かみとタングステンの重みが融合します。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('tungsten') && ids.has('gold')) {
      return {
        name: 'タングステン黄金重合金',
        en: 'Tungsten-Gold Superheavy Alloy',
        description: '密度19 g/cm³超の二大超重量金属を組み合わせた究極の重量級メダル合金。手にズシリと響く圧倒的質量を誇ります。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('titanium')) {
      return {
        name: 'フェロチタン合金',
        en: 'Ferrotitanium Alloy',
        description: '鉄の剛性とチタンの耐食性・軽量性を掛け合わせた高性能構造合金。クールなガンメタリック調に仕上がります。',
        colorTint: null,
        tintStrength: 0,
      };
    }
  }

  // 3元以上の有名系譜
  if (ids.has('gold') && ids.has('silver') && ids.has('copper')) {
    return {
      name: 'カラーゴールド三元合金',
      en: 'Tri-Metal Karat Gold',
      description: '金・銀・銅の三元配合による宝飾グレードのカラットゴールド。配合比によってシャンパンからシャンパーニュローズまで多彩に輝きます。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('aluminum') && ids.has('copper') && ids.has('zinc')) {
    return {
      name: '超々ジュラルミン系合金',
      en: 'Duralumin-class Alloy',
      description: 'アルミに銅と亜鉛を配合した航空機構造グレードの高強度軽合金。軽快な重量とシャープな鋳肌が魅力です。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('tungsten') && (ids.has('iron') || ids.has('copper') || ids.has('titanium'))) {
    return {
      name: 'タングステン多元重合金',
      en: 'Tungsten Heavy Multi-Alloy',
      description: 'タングステンを中核に複数金属を統合した特注の超耐熱・高密度重合金。プラズマアーク炉でしか生み出せない希少メダルです。',
      colorTint: null,
      tintStrength: 0,
    };
  }

  return null;
}

/**
 * 配合レシピ [{ id, ratio }, ...] から単体金属または合成合金マテリアルオブジェクトを構築する
 */
export function buildMaterialFromRecipe(recipe) {
  const valid = (recipe || [])
    .filter((entry) => entry && entry.ratio > 0)
    .map((entry) => ({ metal: getMetalById(entry.id), rawRatio: Number(entry.ratio) }));

  if (valid.length === 0) {
    return buildMaterialFromRecipe([{ id: 'silver', ratio: 100 }]);
  }

  // 同一金属が重複していれば合算
  const mergedMap = new Map();
  valid.forEach(({ metal, rawRatio }) => {
    const prev = mergedMap.get(metal.id);
    if (prev) prev.rawRatio += rawRatio;
    else mergedMap.set(metal.id, { metal, rawRatio });
  });

  const merged = [...mergedMap.values()];
  const totalRatio = merged.reduce((sum, c) => sum + c.rawRatio, 0) || 1;
  const components = merged
    .map((c) => ({
      id: c.metal.id,
      metal: c.metal,
      fraction: c.rawRatio / totalRatio,
      percent: Math.round((c.rawRatio / totalRatio) * 100),
    }))
    .sort((a, b) => b.fraction - a.fraction);

  // 合計100%に丸め誤差を補正
  const pctSum = components.reduce((s, c) => s + c.percent, 0);
  if (components.length > 0 && pctSum !== 100) {
    components[0].percent += 100 - pctSum;
  }

  // 単体金属の場合はベースマテリアルを拡張して返す
  if (components.length === 1) {
    const m = components[0].metal;
    return {
      ...m,
      isAlloy: false,
      recipe: [{ id: m.id, ratio: 100 }],
      components,
      solidusTemp: m.meltingPoint,
      formulaText: `${m.symbol} 100%`,
    };
  }

  // ===== 複数金属の物理合成 =====
  const weightedMP = components.reduce((s, c) => s + c.metal.meltingPoint * c.fraction, 0);
  const maxMP = Math.max(...components.map((c) => c.metal.meltingPoint));
  const minMP = Math.min(...components.map((c) => c.metal.meltingPoint));

  // 液相線温度: 混合による共晶融点降下（最大-6%）と、高融点金属の完全溶融負荷のバランス
  const hasTungsten = components.some((c) => c.id === 'tungsten');
  const liquidusRaw = hasTungsten
    ? weightedMP * 0.72 + maxMP * 0.28
    : weightedMP * 0.94 + maxMP * 0.04;
  const meltingPoint = Math.round(Math.max(minMP + 15, liquidusRaw));
  const solidusTemp = Math.round(minMP * 0.65 + weightedMP * 0.35);

  const span = meltingPoint > 2200 ? 140 : meltingPoint > 1200 ? 85 : 65;
  const optimalMin = Math.round(meltingPoint + (meltingPoint > 2200 ? 60 : 45));
  const optimalMax = Math.round(optimalMin + span);
  const overheatTemp = Math.round(optimalMax + (meltingPoint > 2200 ? 130 : 125));
  const isUltraHighTemp = overheatTemp > 1900;
  const maxFurnaceTemp = isUltraHighTemp ? 3900 : 1950;

  const density = components.reduce((s, c) => s + c.metal.density * c.fraction, 0);
  const latentHeatSec =
    components.reduce((s, c) => s + c.metal.latentHeatSec * c.fraction, 0) + 0.5;
  const heatGainMult = components.reduce((s, c) => s + c.metal.heatGainMult * c.fraction, 0);
  const coolingRate = components.reduce((s, c) => s + c.metal.coolingRate * c.fraction, 0);
  const requiresShield = components.some((c) => c.metal.requiresShield);

  // 仕上げカラーパレットの加重合成
  const blendFinish = (finishKey) => {
    const out = {
      base: [0, 0, 0],
      highlight: [0, 0, 0],
      shadow: [0, 0, 0],
      rim: [0, 0, 0],
      roughness: 0,
      specular: 0,
      iridescent: false,
    };
    components.forEach(({ metal, fraction }) => {
      const f = metal.finishes[finishKey];
      for (let i = 0; i < 3; i++) {
        out.base[i] += f.base[i] * fraction;
        out.highlight[i] += f.highlight[i] * fraction;
        out.shadow[i] += f.shadow[i] * fraction;
        out.rim[i] += f.rim[i] * fraction;
      }
      out.roughness += f.roughness * fraction;
      out.specular += f.specular * fraction;
      if (f.iridescent && fraction >= 0.25) out.iridescent = true;
    });
    out.base = out.base.map(Math.round);
    out.highlight = out.highlight.map(Math.round);
    out.shadow = out.shadow.map(Math.round);
    out.rim = out.rim.map(Math.round);
    return out;
  };

  const finishes = {
    raw: blendFinish('raw'),
    polished: blendFinish('polished'),
    antiqued: blendFinish('antiqued'),
  };

  // 有名合金の判定＆色調微補正
  const famous = matchFamousAlloy(components);
  if (famous && famous.colorTint && famous.tintStrength > 0) {
    const t = famous.tintStrength;
    ['raw', 'polished', 'antiqued'].forEach((k) => {
      const factor = k === 'antiqued' ? t * 0.7 : t;
      finishes[k].base = blendRGB(finishes[k].base, famous.colorTint.base, factor);
      finishes[k].highlight = blendRGB(finishes[k].highlight, famous.colorTint.highlight, factor);
      finishes[k].shadow = blendRGB(finishes[k].shadow, famous.colorTint.shadow, factor);
      finishes[k].rim = blendRGB(finishes[k].rim, famous.colorTint.rim, factor);
    });
  }

  const symbol = components.map((c) => c.metal.symbol).join('-');
  const formulaText = components.map((c) => `${c.metal.symbol} ${c.percent}%`).join(' + ');
  const defaultName = `${components.map((c) => c.metal.name).join('・')}合金`;

  const difficulty = isUltraHighTemp
    ? '極級'
    : meltingPoint >= 1550
    ? '特級'
    : meltingPoint >= 1150
    ? '上級'
    : '中級';

  return {
    id: `alloy_${components.map((c) => `${c.id}${c.percent}`).join('_')}`,
    isAlloy: true,
    name: famous ? famous.name : defaultName,
    en: famous ? famous.en : `${symbol} Custom Alloy`,
    symbol,
    atomicNumber: components[0].metal.atomicNumber,
    meltingPoint,
    solidusTemp,
    optimalMin,
    optimalMax,
    overheatTemp,
    boilingPoint: Math.round(Math.max(...components.map((c) => c.metal.boilingPoint))),
    density: Math.round(density * 100) / 100,
    latentHeatSec,
    heatGainMult,
    coolingRate,
    maxFurnaceTemp,
    isUltraHighTemp,
    requiresShield,
    difficulty,
    badgeColor: rgbToHex(finishes.polished.base),
    description: famous
      ? famous.description
      : `${formulaText} の配合によるオリジナル合金。低融点金属から段階的に融解し、複合金属ならではの独特な質感と重量を生み出します。`,
    finishes,
    components,
    recipe: components.map((c) => ({ id: c.id, ratio: c.percent })),
    formulaText,
  };
}

/**
 * 温度(°C)に応じた物理的な黒体放射カラー(r, g, b, intensity 0..1)を返す
 * タングステン溶融域（2200〜3900°C）の青白プラズマ白熱まで対応
 */
export function tempToBlackbody(tempC) {
  if (tempC < 420) {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  const t = Math.min(3900, Math.max(420, tempC));
  const stops = [
    [420, 80, 10, 0, 0.0],
    [540, 140, 20, 4, 0.32],
    [720, 210, 46, 8, 0.62],
    [920, 245, 98, 16, 0.82],
    [1150, 255, 162, 40, 0.93],
    [1420, 255, 218, 118, 0.98],
    [1750, 255, 246, 205, 1.0],
    [2400, 255, 254, 246, 1.0],
    [3200, 232, 246, 255, 1.0],
    [3900, 202, 232, 255, 1.0],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, r0, g0, b0, a0] = stops[i];
    const [t1, r1, g1, b1, a1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return {
        r: Math.round(r0 + (r1 - r0) * f),
        g: Math.round(g0 + (g1 - g0) * f),
        b: Math.round(b0 + (b1 - b0) * f),
        a: a0 + (a1 - a0) * f,
      };
    }
  }
  return { r: 202, g: 232, b: 255, a: 1 };
}

export function blackbodyCSS(tempC, alphaScale = 1) {
  const c = tempToBlackbody(tempC);
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${(c.a * alphaScale).toFixed(3)})`;
}
