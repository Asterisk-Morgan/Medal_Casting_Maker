// 金属マスタデータ（19種類）・クライオ＆プラズマアーク超高温対応・合金合成エンジン・黒体放射カラー計算
export const MEDAL_VOLUME_CM3 = 18.0; // 直径約60mm・厚さ約6.4mm相当のメダル体積

export const METALS = [
  {
    id: 'mercury',
    name: '水銀',
    en: 'Mercury',
    symbol: 'Hg',
    atomicNumber: 80,
    meltingPoint: -39,
    optimalMin: -15,
    optimalMax: 35,
    overheatTemp: 120,
    boilingPoint: 357,
    density: 13.53,
    latentHeatSec: 2.2,
    heatGainMult: 1.25,
    coolingRate: 1.22,
    maxFurnaceTemp: 400,
    minDisplayTemp: -200,
    isCryogenic: true,
    requiresShield: false,
    difficulty: '特殊',
    badgeColor: '#dce6f2',
    description: '融点-39°C、常温で唯一の液体金属。加熱不要のまま金型へ注湯し、ドライアイス(-78°C)や液体窒素(-196°C)のクライオ冷却で凍結させて鏡面の銀メダルに固めます。',
    finishes: {
      raw: {
        base: [194, 206, 218],
        highlight: [248, 252, 255],
        shadow: [90, 102, 118],
        rim: [216, 226, 238],
        roughness: 0.16,
        specular: 0.92,
      },
      polished: {
        base: [218, 228, 240],
        highlight: [255, 255, 255],
        shadow: [108, 122, 142],
        rim: [238, 246, 255],
        roughness: 0.05,
        specular: 1.0,
      },
      antiqued: {
        base: [152, 174, 198],
        highlight: [236, 248, 255],
        shadow: [62, 82, 108],
        rim: [192, 214, 236],
        roughness: 0.24,
        specular: 0.84,
      },
    },
  },
  {
    id: 'tin',
    name: '錫',
    en: 'Tin',
    symbol: 'Sn',
    atomicNumber: 50,
    meltingPoint: 232,
    optimalMin: 260,
    optimalMax: 320,
    overheatTemp: 450,
    boilingPoint: 2602,
    density: 7.31,
    latentHeatSec: 2.6,
    heatGainMult: 1.22,
    coolingRate: 1.24,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '初級',
    badgeColor: '#cfd8df',
    description: '232°Cの超低温で滑らかに融解する白銀の伝統金属。酒器やピューター工芸にも愛される穏やかな光沢を持ち、銅と混ぜれば名門の青銅（ブロンズ）になります。',
    finishes: {
      raw: {
        base: [176, 184, 190],
        highlight: [236, 240, 244],
        shadow: [80, 86, 94],
        rim: [198, 206, 212],
        roughness: 0.34,
        specular: 0.68,
      },
      polished: {
        base: [204, 212, 218],
        highlight: [252, 254, 255],
        shadow: [98, 106, 114],
        rim: [226, 232, 238],
        roughness: 0.13,
        specular: 0.92,
      },
      antiqued: {
        base: [128, 134, 140],
        highlight: [208, 214, 220],
        shadow: [44, 48, 54],
        rim: [160, 166, 174],
        roughness: 0.34,
        specular: 0.65,
      },
    },
  },
  {
    id: 'lead',
    name: '鉛',
    en: 'Lead',
    symbol: 'Pb',
    atomicNumber: 82,
    meltingPoint: 327,
    optimalMin: 360,
    optimalMax: 425,
    overheatTemp: 550,
    boilingPoint: 1749,
    density: 11.34,
    latentHeatSec: 2.8,
    heatGainMult: 1.2,
    coolingRate: 1.18,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '初級',
    badgeColor: '#768291',
    description: '327°Cで容易に融解する高比重（11.34 g/cm³）の重厚金属。手にずっしりと伝わる質量と青灰色の落ち着いた渋い質感が特徴。錫と合わせるとはんだ合金になります。',
    finishes: {
      raw: {
        base: [104, 112, 124],
        highlight: [166, 176, 190],
        shadow: [38, 42, 50],
        rim: [128, 136, 150],
        roughness: 0.48,
        specular: 0.48,
      },
      polished: {
        base: [130, 140, 154],
        highlight: [212, 222, 236],
        shadow: [50, 56, 68],
        rim: [158, 168, 184],
        roughness: 0.24,
        specular: 0.76,
      },
      antiqued: {
        base: [74, 80, 92],
        highlight: [148, 158, 172],
        shadow: [22, 26, 34],
        rim: [102, 110, 124],
        roughness: 0.44,
        specular: 0.52,
      },
    },
  },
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
    description: '1085°Cで融解する赤銅色の伝統金属。錫で青銅、亜鉛で真鍮、ニッケルで白銅、金でピンクゴールドと、あらゆる名門合金の要となる万能金属です。',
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
    id: 'manganese',
    name: 'マンガン',
    en: 'Manganese',
    symbol: 'Mn',
    atomicNumber: 25,
    meltingPoint: 1246,
    optimalMin: 1295,
    optimalMax: 1380,
    overheatTemp: 1520,
    boilingPoint: 2061,
    density: 7.44,
    latentHeatSec: 4.7,
    heatGainMult: 0.94,
    coolingRate: 0.96,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '上級',
    badgeColor: '#a69ba8',
    description: '1246°Cで融解する硬質な銀灰色の遷移金属。ほのかに紫灰・赤みを帯びた独特の金属光沢を持ち、鉄に加えると極めて強靭な高マンガン鋼となります。',
    finishes: {
      raw: {
        base: [134, 124, 136],
        highlight: [206, 196, 210],
        shadow: [50, 44, 54],
        rim: [162, 152, 166],
        roughness: 0.40,
        specular: 0.64,
      },
      polished: {
        base: [164, 152, 168],
        highlight: [242, 234, 246],
        shadow: [64, 56, 70],
        rim: [194, 182, 200],
        roughness: 0.16,
        specular: 0.88,
      },
      antiqued: {
        base: [96, 86, 100],
        highlight: [176, 164, 184],
        shadow: [30, 26, 36],
        rim: [128, 116, 136],
        roughness: 0.36,
        specular: 0.66,
      },
    },
  },
  {
    id: 'nickel',
    name: 'ニッケル',
    en: 'Nickel',
    symbol: 'Ni',
    atomicNumber: 28,
    meltingPoint: 1455,
    optimalMin: 1505,
    optimalMax: 1590,
    overheatTemp: 1720,
    boilingPoint: 2913,
    density: 8.91,
    latentHeatSec: 5.0,
    heatGainMult: 0.93,
    coolingRate: 1.02,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '上級',
    badgeColor: '#d4cfc0',
    description: '1455°Cで融解する耐食性・耐熱性に優れた硬貨の主役金属。かすかに淡い金色味を帯びた気品ある銀光沢。ステンレス鋼・白銅・形状記憶合金の要です。',
    finishes: {
      raw: {
        base: [178, 174, 162],
        highlight: [240, 236, 224],
        shadow: [78, 74, 66],
        rim: [204, 198, 186],
        roughness: 0.30,
        specular: 0.76,
      },
      polished: {
        base: [206, 202, 188],
        highlight: [255, 252, 242],
        shadow: [96, 92, 82],
        rim: [232, 226, 212],
        roughness: 0.10,
        specular: 0.96,
      },
      antiqued: {
        base: [134, 130, 118],
        highlight: [216, 210, 196],
        shadow: [44, 42, 36],
        rim: [168, 162, 148],
        roughness: 0.28,
        specular: 0.74,
      },
    },
  },
  {
    id: 'cobalt',
    name: 'コバルト',
    en: 'Cobalt',
    symbol: 'Co',
    atomicNumber: 27,
    meltingPoint: 1495,
    optimalMin: 1545,
    optimalMax: 1630,
    overheatTemp: 1760,
    boilingPoint: 2927,
    density: 8.90,
    latentHeatSec: 5.1,
    heatGainMult: 0.92,
    coolingRate: 0.95,
    maxFurnaceTemp: 1950,
    requiresShield: false,
    difficulty: '上級',
    badgeColor: '#8ba4c8',
    description: '1495°Cで融解する強磁性の耐熱レアメタル。クールな青みを秘めた鋭い鋼銀色に輝き、クロムやモリブデンと合わせると最高級の耐熱超合金になります。',
    finishes: {
      raw: {
        base: [128, 144, 168],
        highlight: [204, 218, 238],
        shadow: [44, 54, 72],
        rim: [158, 174, 198],
        roughness: 0.34,
        specular: 0.72,
      },
      polished: {
        base: [158, 176, 204],
        highlight: [238, 246, 255],
        shadow: [58, 72, 96],
        rim: [192, 210, 236],
        roughness: 0.11,
        specular: 0.95,
      },
      antiqued: {
        base: [82, 102, 138],
        highlight: [182, 204, 238],
        shadow: [24, 34, 56],
        rim: [118, 142, 182],
        roughness: 0.28,
        specular: 0.78,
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
    id: 'zirconium',
    name: 'ジルコニウム',
    en: 'Zirconium',
    symbol: 'Zr',
    atomicNumber: 40,
    meltingPoint: 1855,
    optimalMin: 1905,
    optimalMax: 2010,
    overheatTemp: 2150,
    boilingPoint: 4409,
    density: 6.52,
    latentHeatSec: 5.9,
    heatGainMult: 0.87,
    coolingRate: 0.76,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '特級',
    badgeColor: '#98a6b5',
    description: '1855°Cの高融点と卓越した耐食性を誇るチタン族レアメタル。プラズマアーク炉＆Arシールド推奨。焼き入れ仕上げでは神秘的な黒青の干渉光沢が現れます。',
    finishes: {
      raw: {
        base: [138, 148, 160],
        highlight: [212, 222, 234],
        shadow: [48, 56, 68],
        rim: [166, 176, 190],
        roughness: 0.36,
        specular: 0.70,
      },
      polished: {
        base: [168, 178, 192],
        highlight: [244, 250, 255],
        shadow: [64, 72, 86],
        rim: [198, 208, 222],
        roughness: 0.12,
        specular: 0.94,
      },
      antiqued: {
        base: [66, 76, 102],
        highlight: [174, 196, 238],
        shadow: [18, 22, 36],
        rim: [108, 126, 168],
        roughness: 0.18,
        specular: 0.92,
        iridescent: true,
      },
    },
  },
  {
    id: 'chromium',
    name: 'クロム',
    en: 'Chromium',
    symbol: 'Cr',
    atomicNumber: 24,
    meltingPoint: 1907,
    optimalMin: 1960,
    optimalMax: 2065,
    overheatTemp: 2200,
    boilingPoint: 2671,
    density: 7.19,
    latentHeatSec: 6.0,
    heatGainMult: 0.87,
    coolingRate: 0.86,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '特級',
    badgeColor: '#c9dcf0',
    description: '1907°Cの高融点と全純金属トップクラスの硬度を誇る金属。氷のように澄み切った青白いクローム鏡面光沢を放ち、ステンレス鋼の耐食性を生み出します。',
    finishes: {
      raw: {
        base: [166, 180, 196],
        highlight: [238, 246, 255],
        shadow: [66, 78, 92],
        rim: [196, 210, 226],
        roughness: 0.26,
        specular: 0.82,
      },
      polished: {
        base: [200, 216, 234],
        highlight: [255, 255, 255],
        shadow: [84, 98, 118],
        rim: [232, 244, 255],
        roughness: 0.06,
        specular: 1.0,
      },
      antiqued: {
        base: [118, 134, 154],
        highlight: [222, 236, 252],
        shadow: [36, 46, 60],
        rim: [158, 176, 198],
        roughness: 0.22,
        specular: 0.86,
      },
    },
  },
  {
    id: 'vanadium',
    name: 'バナジウム',
    en: 'Vanadium',
    symbol: 'V',
    atomicNumber: 23,
    meltingPoint: 1910,
    optimalMin: 1965,
    optimalMax: 2070,
    overheatTemp: 2210,
    boilingPoint: 3407,
    density: 6.11,
    latentHeatSec: 6.0,
    heatGainMult: 0.86,
    coolingRate: 0.82,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '特級',
    badgeColor: '#9fb4c7',
    description: '1910°Cの難融金属。鉄に少量加えるだけで強靭な工具鋼・クロムバナジウム鋼を生み、チタンと合わせれば航空機合金に。洗練された青銀色に輝きます。',
    finishes: {
      raw: {
        base: [134, 150, 166],
        highlight: [210, 224, 238],
        shadow: [48, 58, 72],
        rim: [164, 180, 196],
        roughness: 0.34,
        specular: 0.72,
      },
      polished: {
        base: [166, 184, 202],
        highlight: [244, 250, 255],
        shadow: [62, 74, 90],
        rim: [198, 214, 232],
        roughness: 0.12,
        specular: 0.94,
      },
      antiqued: {
        base: [96, 112, 132],
        highlight: [188, 206, 226],
        shadow: [30, 38, 50],
        rim: [132, 150, 172],
        roughness: 0.28,
        specular: 0.76,
      },
    },
  },
  {
    id: 'molybdenum',
    name: 'モリブデン',
    en: 'Molybdenum',
    symbol: 'Mo',
    atomicNumber: 42,
    meltingPoint: 2623,
    optimalMin: 2685,
    optimalMax: 2810,
    overheatTemp: 2950,
    boilingPoint: 4639,
    density: 10.28,
    latentHeatSec: 6.3,
    heatGainMult: 0.85,
    coolingRate: 0.92,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '極級',
    badgeColor: '#8d99a8',
    description: '2623°Cの超高融点を誇る高融点希少金属（リフラクトリーメタル）。プラズマアーク炉＆Arシールド必須。引き締まった硬質な銀灰光沢と高い耐熱強度を持ちます。',
    finishes: {
      raw: {
        base: [116, 124, 136],
        highlight: [194, 204, 218],
        shadow: [38, 42, 52],
        rim: [146, 156, 170],
        roughness: 0.36,
        specular: 0.72,
      },
      polished: {
        base: [152, 162, 176],
        highlight: [240, 246, 255],
        shadow: [54, 60, 72],
        rim: [186, 196, 212],
        roughness: 0.11,
        specular: 0.96,
      },
      antiqued: {
        base: [82, 88, 102],
        highlight: [176, 188, 208],
        shadow: [24, 28, 38],
        rim: [116, 126, 144],
        roughness: 0.28,
        specular: 0.78,
      },
    },
  },
  {
    id: 'tantalum',
    name: 'タンタル',
    en: 'Tantalum',
    symbol: 'Ta',
    atomicNumber: 73,
    meltingPoint: 3017,
    optimalMin: 3080,
    optimalMax: 3215,
    overheatTemp: 3360,
    boilingPoint: 5458,
    density: 16.69,
    latentHeatSec: 6.5,
    heatGainMult: 0.84,
    coolingRate: 0.84,
    maxFurnaceTemp: 3900,
    isUltraHighTemp: true,
    requiresShield: true,
    difficulty: '極級',
    badgeColor: '#6f7e96',
    description: '3017°Cというタングステンに次ぐ超絶融点と16.69 g/cm³の超比重・王水にも耐える最強の耐食性を誇る青灰希少金属。焼き入れで深遠な青紫の干渉色が浮かびます。',
    finishes: {
      raw: {
        base: [94, 106, 124],
        highlight: [176, 190, 212],
        shadow: [28, 34, 46],
        rim: [126, 140, 162],
        roughness: 0.36,
        specular: 0.70,
      },
      polished: {
        base: [126, 140, 162],
        highlight: [232, 242, 255],
        shadow: [40, 48, 64],
        rim: [162, 178, 204],
        roughness: 0.10,
        specular: 0.96,
      },
      antiqued: {
        base: [74, 88, 134],
        highlight: [188, 208, 255],
        shadow: [22, 26, 56],
        rim: [116, 130, 186],
        roughness: 0.18,
        specular: 0.92,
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
    id: 'bronze',
    label: '青銅（ブロンズ）',
    formula: 'Cu 88% + Sn 12%',
    recipe: [
      { id: 'copper', ratio: 88 },
      { id: 'tin', ratio: 12 },
    ],
  },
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
    id: 'stainless_304',
    label: 'ステンレス鋼',
    formula: 'Fe 74% + Cr 18% + Ni 8%',
    recipe: [
      { id: 'iron', ratio: 74 },
      { id: 'chromium', ratio: 18 },
      { id: 'nickel', ratio: 8 },
    ],
  },
  {
    id: 'cupronickel',
    label: '白銅（硬貨合金）',
    formula: 'Cu 75% + Ni 25%',
    recipe: [
      { id: 'copper', ratio: 75 },
      { id: 'nickel', ratio: 25 },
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
    label: 'エレクトラム',
    formula: 'Au 55% + Ag 45%',
    recipe: [
      { id: 'gold', ratio: 55 },
      { id: 'silver', ratio: 45 },
    ],
  },
  {
    id: 'nitinol',
    label: 'ニチノール',
    formula: 'Ni 55% + Ti 45%',
    recipe: [
      { id: 'nickel', ratio: 55 },
      { id: 'titanium', ratio: 45 },
    ],
  },
  {
    id: 'chromoly',
    label: 'クロモリ鋼',
    formula: 'Fe 85% + Cr 10% + Mo 5%',
    recipe: [
      { id: 'iron', ratio: 85 },
      { id: 'chromium', ratio: 10 },
      { id: 'molybdenum', ratio: 5 },
    ],
  },
  {
    id: 'vitallium',
    label: 'コバルトクロム超合金',
    formula: 'Co 65% + Cr 28% + Mo 7%',
    recipe: [
      { id: 'cobalt', ratio: 65 },
      { id: 'chromium', ratio: 28 },
      { id: 'molybdenum', ratio: 7 },
    ],
  },
  {
    id: 'ti_6al_4v',
    label: 'Ti-6Al-4V',
    formula: 'Ti 88% + Al 7% + V 5%',
    recipe: [
      { id: 'titanium', ratio: 88 },
      { id: 'aluminum', ratio: 7 },
      { id: 'vanadium', ratio: 5 },
    ],
  },
  {
    id: 'solder',
    label: 'はんだ合金',
    formula: 'Sn 63% + Pb 37%',
    recipe: [
      { id: 'tin', ratio: 63 },
      { id: 'lead', ratio: 37 },
    ],
  },
  {
    id: 'silver_amalgam',
    label: '銀アマルガム',
    formula: 'Ag 50% + Hg 50%',
    recipe: [
      { id: 'silver', ratio: 50 },
      { id: 'mercury', ratio: 50 },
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

/**
 * 金属・合金の安全脱型温度 (°C) を返す
 * 通常金属は 85°C、水銀などの極低温金属は融点より十分に低い凍結温度を返す
 */
export function getDemoldTemp(material) {
  if (!material) return 85;
  if (material.isCryogenic || material.meltingPoint <= 35) {
    return Math.min(-65, Math.round(material.meltingPoint - 30));
  }
  if (material.meltingPoint < 130) {
    return Math.min(85, Math.round(material.meltingPoint - 30));
  }
  return 85;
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
    if (ids.has('copper') && ids.has('tin')) {
      return {
        name: '青銅（ブロンズ）',
        en: 'Bronze',
        description: '銅と錫が融合した人類史を代表する名門鋳造合金。オリンピックの銅メダルや大仏・梵鐘にも使われる気品ある赤黄金色に仕上がります。',
        colorTint: { base: [192, 134, 74], highlight: [252, 212, 152], shadow: [84, 50, 22], rim: [216, 158, 94] },
        tintStrength: 0.68,
      };
    }
    if (ids.has('copper') && ids.has('zinc')) {
      return {
        name: '真鍮（黄銅）',
        en: 'Brass',
        description: '銅と亜鉛が溶け合った黄金色の伝統合金。純銅より融点が低く湯回りが良好で、アンティーク調の美しいメダルに仕上がります。',
        colorTint: { base: [212, 178, 78], highlight: [255, 240, 172], shadow: [96, 74, 22], rim: [232, 198, 96] },
        tintStrength: 0.72,
      };
    }
    if (ids.has('copper') && ids.has('nickel')) {
      return {
        name: '白銅（キュプロニッケル）',
        en: 'Cupronickel',
        description: '50円・100円硬貨でおなじみの銅ニッケル合金。赤銅色が美しい銀白色へと劇的に変化し、摩耗と腐食に極めて強いメダルになります。',
        colorTint: { base: [196, 194, 186], highlight: [250, 248, 242], shadow: [86, 84, 78], rim: [222, 220, 210] },
        tintStrength: 0.74,
      };
    }
    if (ids.has('tin') && ids.has('lead')) {
      return {
        name: 'はんだ合金（錫鉛共晶）',
        en: 'Tin-Lead Solder',
        description: '電子基板やステンドグラスを支える超低融点の錫鉛合金。驚くほど低い温度でサラサラに融け、繊細な紋様を精密に転写します。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('tin') && ids.has('zinc')) {
      return {
        name: '鉛フリー錫亜鉛合金',
        en: 'Sn-Zn Lead-Free Alloy',
        description: '環境に優しい低融点の錫・亜鉛共晶合金。軽快な低温鋳造で明るい銀灰色のシャープなメダルに仕上がります。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('nickel') && ids.has('titanium')) {
      return {
        name: 'ニチノール（形状記憶合金）',
        en: 'Nitinol',
        description: 'ニッケルとチタンのほぼ等比配合が生み出す奇跡の形状記憶・超弾性合金。宇宙機器から医療ステントまで活躍する未来金属です。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('nickel') && ids.has('chromium')) {
      return {
        name: 'ニクロム耐熱合金',
        en: 'Nichrome',
        description: 'ニッケルとクロムの結合による高温耐酸化・電熱用合金。高温環境でも表面が劣化せず、冴えた銀光沢を保ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('chromium')) {
      return {
        name: 'フェライト系ステンレス鋼',
        en: 'Chromium Stainless Steel',
        description: '鉄にクロムを溶かし込んで不動態皮膜を形成した錆びない鋼。鋭く硬質な鏡面シルバーの輝きを放ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('manganese')) {
      return {
        name: '高マンガン鋼（ハッドフィールド鋼）',
        en: 'Hadfield Manganese Steel',
        description: '衝撃を受けるほど硬く強靭になる鉄道レール・戦車装甲グレードの鉄マンガン合金。重厚で引き締まった鋼色です。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('nickel')) {
      const isInvar = map.nickel >= 0.30 && map.nickel <= 0.45;
      return {
        name: isInvar ? 'インバー合金（低熱膨張）' : 'ニッケル鋼',
        en: isInvar ? 'Invar Alloy' : 'Nickel Steel',
        description: isInvar
          ? '温度が変わってもほとんど伸縮しない精密時計・望遠鏡用の鉄ニッケル合金。洗練された淡銀の質感です。'
          : '鉄にニッケルを加えて靱性と耐食性を引き上げた構造用合金鋼。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('vanadium')) {
      return {
        name: 'バナジウム鋼',
        en: 'Vanadium Steel',
        description: '鉄にバナジウムを配合して結晶粒を微細化した高強度・高耐疲労の工具鋼。シャープなエッジとクールな鋼光沢が魅力です。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('molybdenum')) {
      return {
        name: 'モリブデン鋼',
        en: 'Molybdenum Steel',
        description: '高温強度と耐摩耗性を極限まで高めた特殊耐熱鋼。プラズマアーク炉による精錬で重厚なガンメタル調に仕上がります。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('iron') && ids.has('cobalt')) {
      return {
        name: 'パーメンジュール磁性合金',
        en: 'Permendur Alloy',
        description: '鉄とコバルトが生み出す全合金中最高クラスの飽和磁束密度を誇る特殊電磁合金。青味を帯びた精悍な鋼銀色です。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('cobalt') && ids.has('chromium')) {
      return {
        name: 'コバルトクロム耐熱合金',
        en: 'Cobalt-Chromium Alloy',
        description: 'タービンブレードや人工関節に採用される超高耐摩耗・生体適合スーパーアロイ。氷のように冷たく透き通る青銀の鏡面を放ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('zirconium') && ids.has('tin')) {
      return {
        name: 'ジルカロイ合金',
        en: 'Zircaloy',
        description: 'ジルコニウムに錫を添加した極限耐食・原子炉グレードの先端合金。澄んだ銀灰光沢と高い耐熱性を両立します。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('zirconium') && ids.has('titanium')) {
      return {
        name: 'チタンジルコニウム生体合金',
        en: 'Ti-Zr Bio-Alloy',
        description: 'チタン族の二大希少金属を組み合わせた高強度・生体親和性合金。焼き入れ仕上げで極上の虹色干渉光沢を楽しめます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('tantalum') && ids.has('tungsten')) {
      return {
        name: 'タンタル・タングステン超耐熱合金',
        en: 'Ta-W Refractory Alloy',
        description: '3000°Cを超える二大超難融金属をプラズマアーク炉で融合させたロケット推進器級の究極合金。圧倒的な比重と青黒銀の威厳を放ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('molybdenum') && ids.has('tungsten')) {
      return {
        name: 'モリブデン・タングステン重合金',
        en: 'Mo-W Refractory Alloy',
        description: '高温炉心や航空宇宙ノズル向けの高融点リフラクトリー合金。引き締まった高密度の暗銀光沢が際立ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('silver') && ids.has('mercury')) {
      return {
        name: '銀アマルガム',
        en: 'Silver Amalgam',
        description: '銀と水銀が結びついた伝統のアマルガム合金。眩い白銀の鏡面光沢と高い比重を持ちます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('gold') && ids.has('mercury')) {
      return {
        name: '金アマルガム',
        en: 'Gold Amalgam',
        description: '奈良の大仏の鍍金（アマルガム法）にも用いられた歴史的な金水銀合金。柔らかなシャンパンゴールド調の艶を帯びます。',
        colorTint: null,
        tintStrength: 0,
      };
    }
    if (ids.has('tin') && ids.has('mercury')) {
      return {
        name: '錫アマルガム（古鏡合金）',
        en: 'Tin Amalgam Mirror',
        description: 'かつて高級ヴェネチアングラスの鏡面裏打ちに使われた錫と水銀の合金。極めて滑らかな鏡面反射を放ちます。',
        colorTint: null,
        tintStrength: 0,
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
  if (ids.has('iron') && ids.has('chromium') && ids.has('nickel')) {
    return {
      name: 'ステンレス鋼（SUS304系）',
      en: 'Austenitic Stainless Steel',
      description: '鉄・クロム・ニッケルが織りなす現代文明の最高峰耐食合金。永遠に錆びない透き通るような銀の鏡面を誇ります。',
      colorTint: { base: [188, 198, 210], highlight: [252, 255, 255], shadow: [76, 84, 96], rim: [216, 226, 238] },
      tintStrength: 0.55,
    };
  }
  if (ids.has('iron') && ids.has('chromium') && ids.has('molybdenum')) {
    return {
      name: 'クロムモリブデン鋼（クロモリ）',
      en: 'Chromoly Steel',
      description: 'スポーツ自転車フレームや航空機構造で名高い軽量・高剛性のクロモリ鋼。引き締まった美しい鋼銀光沢が特徴です。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('iron') && ids.has('chromium') && ids.has('vanadium')) {
    return {
      name: 'クロムバナジウム鋼',
      en: 'Chrome-Vanadium Steel',
      description: '最高級レンチや精密工具に用いられる強靭なクロバナ鋼。耐摩耗性と鋭い金属光沢を兼ね備えます。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('cobalt') && ids.has('chromium') && ids.has('molybdenum')) {
    return {
      name: 'バイタリウム（コバルトクロム超合金）',
      en: 'Vitallium Superalloy',
      description: 'ジェットエンジンや医療インプラントを支えるコバルト・クロム・モリブデンの耐熱耐食スーパーアロイ。凛とした青銀の輝きです。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('titanium') && ids.has('aluminum') && ids.has('vanadium')) {
    return {
      name: 'Ti-6Al-4V（航空宇宙チタン合金）',
      en: 'Ti-6Al-4V Aerospace Alloy',
      description: '旅客機やロケットの主構造に使われる最強の実用チタン合金。圧倒的な比強度と焼き入れ時の鮮やかな虹色干渉が魅力です。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('nickel') && ids.has('chromium') && (ids.has('molybdenum') || ids.has('cobalt'))) {
    return {
      name: 'インコネル／ハステロイ系超合金',
      en: 'Ni-Cr Superalloy',
      description: 'ロケット燃焼室や極限化学プラントに耐えるニッケル基超耐熱耐食スーパーアロイ。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('copper') && ids.has('nickel') && ids.has('zinc')) {
    return {
      name: '洋銀（ジャーマンシルバー）',
      en: 'Nickel Silver',
      description: '銀を含まずとも純銀のように優雅に輝く銅・ニッケル・亜鉛の伝統装飾合金。フルートや高級カトラリーにも使われます。',
      colorTint: { base: [204, 206, 200], highlight: [252, 254, 248], shadow: [92, 94, 88], rim: [228, 230, 224] },
      tintStrength: 0.60,
    };
  }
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
  if (ids.has('mercury')) {
    return {
      name: '多元アマルガム合金',
      en: 'Multi-Metal Amalgam',
      description: '水銀が他金属と溶け合った特殊なアマルガム合金。滑らかな鏡面肌と独特の重量感を生み出します。',
      colorTint: null,
      tintStrength: 0,
    };
  }
  if (ids.has('tungsten') || ids.has('tantalum') || ids.has('molybdenum')) {
    return {
      name: 'リフラクトリー超耐熱多元合金',
      en: 'Refractory Superalloy',
      description: '高融点希少金属を中核に複数金属を統合した特注の超耐熱・高密度重合金。プラズマアーク炉でしか生み出せない希少メダルです。',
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
      isCryogenic: Boolean(m.isCryogenic),
      minDisplayTemp: m.minDisplayTemp ?? 25,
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

  // 液相線温度: 混合による共晶融点降下と、超高融点金属の完全溶融負荷のバランス
  const liquidusRaw =
    maxMP >= 2500
      ? weightedMP * 0.72 + maxMP * 0.28
      : maxMP >= 1850
      ? weightedMP * 0.85 + maxMP * 0.15
      : weightedMP * 0.94 + maxMP * 0.04;
  const meltingPoint = Math.round(Math.max(minMP + 10, liquidusRaw));
  const solidusTemp = Math.round(minMP * 0.65 + weightedMP * 0.35);

  const isCryogenic = meltingPoint <= 35;
  let optimalMin;
  let optimalMax;
  let overheatTemp;
  let isUltraHighTemp = false;
  let maxFurnaceTemp = 1950;
  let minDisplayTemp = 25;

  if (isCryogenic) {
    optimalMin = Math.round(meltingPoint + 20);
    optimalMax = Math.round(optimalMin + 45);
    overheatTemp = Math.round(Math.max(120, optimalMax + 80));
    maxFurnaceTemp = 400;
    minDisplayTemp = -200;
  } else {
    const span = meltingPoint > 2200 ? 140 : meltingPoint > 1200 ? 85 : 65;
    optimalMin = Math.round(meltingPoint + (meltingPoint > 2200 ? 60 : meltingPoint < 350 ? 30 : 45));
    optimalMax = Math.round(optimalMin + span);
    overheatTemp = Math.round(optimalMax + (meltingPoint > 2200 ? 130 : 125));
    isUltraHighTemp = overheatTemp > 1900;
    maxFurnaceTemp = isUltraHighTemp ? 3900 : 1950;
    minDisplayTemp = 25;
  }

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

  const difficulty = isCryogenic
    ? '特殊'
    : isUltraHighTemp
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
    minDisplayTemp,
    isCryogenic,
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
