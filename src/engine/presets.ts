import type { ExpressionId, MotionId, RigParams, AvatarLandmarks, PartRole } from '../types/rig';

export const DEFAULT_RIG_PARAMS: RigParams = {
  angleX: 0,
  angleY: 0,
  angleZ: 0,
  eyeLOpen: 1,
  eyeROpen: 1,
  eyeBallX: 0,
  eyeBallY: 0,
  browY: 0,
  mouthOpenY: 0,
  cheekBlush: 0.18,
  bodyAngleX: 0,
  bodyAngleZ: 0,
  breath: 0,
  physicsStrength: 1.0,
  bustPhysics: 0.35,
  hairPhysics: 0.65,
  wind: 0.35,
};

export interface ExpressionPreset {
  id: ExpressionId;
  label: string;
  sublabel: string;
  overrides: Partial<RigParams>;
}

export const EXPRESSION_PRESETS: ExpressionPreset[] = [
  {
    id: 'normal',
    label: '通常',
    sublabel: 'Normal',
    overrides: {
      eyeLOpen: 1.0,
      eyeROpen: 1.0,
      browY: 0.0,
      mouthOpenY: 0.0,
      cheekBlush: 0.18,
      angleZ: 0,
    },
  },
  {
    id: 'tsun',
    label: '傲娇',
    sublabel: 'Tsun',
    overrides: {
      eyeLOpen: 0.85,
      eyeROpen: 0.85,
      browY: -0.75,
      mouthOpenY: 0.0,
      cheekBlush: 0.55,
      angleX: -9,
      angleY: -4,
      angleZ: -5,
      eyeBallX: 0.45,
      eyeBallY: 0.1,
    },
  },
  {
    id: 'blush',
    label: '害羞',
    sublabel: 'Blush',
    overrides: {
      eyeLOpen: 0.78,
      eyeROpen: 0.78,
      browY: 0.35,
      mouthOpenY: 0.0,
      cheekBlush: 0.92,
      angleY: -8,
      angleZ: 6,
      eyeBallX: -0.3,
      eyeBallY: -0.25,
    },
  },
  {
    id: 'wink',
    label: '眨眼',
    sublabel: 'Wink',
    overrides: {
      eyeLOpen: 0.0,
      eyeROpen: 1.0,
      browY: 0.28,
      mouthOpenY: 0.48,
      cheekBlush: 0.42,
      angleZ: 8,
      angleX: 6,
    },
  },
  {
    id: 'surprised',
    label: '惊讶',
    sublabel: 'Surprised',
    overrides: {
      eyeLOpen: 1.0,
      eyeROpen: 1.0,
      browY: 0.95,
      mouthOpenY: 0.85,
      cheekBlush: 0.25,
      angleY: 7,
      angleZ: 0,
    },
  },
  {
    id: 'sleepy',
    label: '晚安',
    sublabel: 'Sleepy',
    overrides: {
      eyeLOpen: 0.0,
      eyeROpen: 0.0,
      browY: 0.22,
      mouthOpenY: 0.0,
      cheekBlush: 0.32,
      angleY: -9,
      angleZ: -7,
      eyeBallY: -0.2,
    },
  },
];

export interface MotionPreset {
  id: MotionId;
  label: string;
  sublabel: string;
  durationMs: number;
}

export const MOTION_PRESETS: MotionPreset[] = [
  { id: 'nod', label: '点头', sublabel: 'Nod', durationMs: 1350 },
  { id: 'tilt', label: '歪头', sublabel: 'Head Tilt', durationMs: 1800 },
  { id: 'talk', label: '说话', sublabel: 'Talk', durationMs: 2600 },
  { id: 'breeze', label: '微风', sublabel: 'Breeze', durationMs: 2800 },
  { id: 'bounce', label: '跳跃', sublabel: 'Bounce', durationMs: 1100 },
];

export const DEFAULT_LANDMARKS: AvatarLandmarks = {
  headPivot: { x: 0.5, y: 0.54 },
  headCenter: { x: 0.5, y: 0.37 },
  faceRadius: { rx: 0.145, ry: 0.155 },
  leftEye: { x: 0.425, y: 0.375, w: 0.088, h: 0.056 },
  rightEye: { x: 0.575, y: 0.375, w: 0.088, h: 0.056 },
  mouth: { x: 0.5, y: 0.468, w: 0.062, h: 0.038 },
  leftBrow: { x: 0.425, y: 0.328, w: 0.082 },
  rightBrow: { x: 0.575, y: 0.328, w: 0.082 },
  leftCheek: { x: 0.395, y: 0.425 },
  rightCheek: { x: 0.605, y: 0.425 },
  bustCenter: { x: 0.5, y: 0.69, w: 0.3, h: 0.2 },
  hairRootL: { x: 0.33, y: 0.19 },
  hairRootR: { x: 0.67, y: 0.19 },
  bangsRoot: { x: 0.5, y: 0.16 },
};

export const PART_ROLE_META: Record<
  PartRole,
  { label: string; color: string; defaultZ: number; defaultDepth: number; defaultFollowHead: number; defaultPhysics: number }
> = {
  back_hair: { label: '后发', color: '#8b5cf6', defaultZ: 10, defaultDepth: -0.68, defaultFollowHead: 0.85, defaultPhysics: 0.65 },
  skirt_back: { label: '后裙摆/飘带', color: '#6366f1', defaultZ: 14, defaultDepth: -0.35, defaultFollowHead: 0.0, defaultPhysics: 0.95 },
  twin_tail_l: { label: '左双马尾/侧发', color: '#a855f7', defaultZ: 15, defaultDepth: -0.48, defaultFollowHead: 0.9, defaultPhysics: 1.0 },
  twin_tail_r: { label: '右双马尾/侧发', color: '#a855f7', defaultZ: 16, defaultDepth: -0.48, defaultFollowHead: 0.9, defaultPhysics: 1.0 },
  body: { label: '身体/服装', color: '#ec4899', defaultZ: 25, defaultDepth: -0.15, defaultFollowHead: 0.08, defaultPhysics: 0.35 },
  arm_l: { label: '左臂/衣袖', color: '#db2777', defaultZ: 21, defaultDepth: -0.22, defaultFollowHead: 0.0, defaultPhysics: 0.45 },
  arm_r: { label: '右臂/衣袖', color: '#db2777', defaultZ: 22, defaultDepth: -0.22, defaultFollowHead: 0.0, defaultPhysics: 0.45 },
  skirt_front: { label: '前裙摆/腰饰', color: '#254edb', defaultZ: 30, defaultDepth: 0.12, defaultFollowHead: 0.0, defaultPhysics: 0.85 },
  head_base: { label: '脸部基底', color: '#f59e0b', defaultZ: 40, defaultDepth: 0.02, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eye_l: { label: '左眼', color: '#38bdf8', defaultZ: 50, defaultDepth: 0.34, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eye_r: { label: '右眼', color: '#38bdf8', defaultZ: 51, defaultDepth: 0.34, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eye_l_pupil: { label: '左瞳孔', color: '#0ea5e9', defaultZ: 52, defaultDepth: 0.42, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eye_r_pupil: { label: '右瞳孔', color: '#0ea5e9', defaultZ: 53, defaultDepth: 0.42, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eye_closed: { label: '闭眼图层', color: '#60a5fa', defaultZ: 54, defaultDepth: 0.36, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  eyebrows: { label: '眉毛', color: '#fb923c', defaultZ: 58, defaultDepth: 0.38, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  mouth: { label: '嘴巴', color: '#f43f5e', defaultZ: 56, defaultDepth: 0.36, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  mouth_open: { label: '张嘴图层', color: '#fb7185', defaultZ: 57, defaultDepth: 0.36, defaultFollowHead: 1.0, defaultPhysics: 0.0 },
  front_hair: { label: '前刘海/鬓角', color: '#c084fc', defaultZ: 70, defaultDepth: 0.56, defaultFollowHead: 1.0, defaultPhysics: 0.45 },
  sidelock_l: { label: '左鬓角', color: '#c084fc', defaultZ: 72, defaultDepth: 0.58, defaultFollowHead: 1.0, defaultPhysics: 0.8 },
  sidelock_r: { label: '右鬓角', color: '#c084fc', defaultZ: 73, defaultDepth: 0.58, defaultFollowHead: 1.0, defaultPhysics: 0.8 },
  accessory: { label: '头饰/蝴蝶结', color: '#f472b6', defaultZ: 80, defaultDepth: 0.65, defaultFollowHead: 1.0, defaultPhysics: 0.5 },
  custom: { label: '自定义部件', color: '#94a3b8', defaultZ: 60, defaultDepth: 0.1, defaultFollowHead: 0.6, defaultPhysics: 0.25 },
};

export const CHARACTER_PROMPT_PRESETS = [
  {
    title: '哥特双马尾少女',
    tag: 'Live2D 经典',
    prompt:
      '哥特萝莉风二次元美少女VTuber半身立绘，炭黑色光泽双马尾配黑色丝带蝴蝶结，柔顺齐刘海，绯红色闪亮大眼睛，右眼下方有可爱泪痣，身穿藕粉色荷叶边蕾丝衬衫配黑色爱心领结和颈环，正面平视镜头，对称构图，自然闭嘴中性表情，手臂自然垂放身体两侧不遮挡服装，高清日系赛璐璐插画，线条干净利落',
  },
  {
    title: '赛博机能银发少女',
    tag: '科幻风',
    prompt:
      '赛博朋克二次元VTuber半身立绘，银白色渐变青色长发配发光全息发卡，青蓝色机械感美瞳大眼，身穿黑粉撞色机能风露肩外套配LED荧光项圈，正面平视镜头，标准对称构图，自然微笑，手臂自然垂放，精致厚涂日系立绘风格',
  },
  {
    title: '樱花和风狐耳巫女',
    tag: '古风和风',
    prompt:
      '和风二次元狐耳少女VTuber半身立绘，浅粉色长直发配毛茸茸白粉渐变更狐狸耳朵与金色铃铛红丝带发饰，琥珀金色温柔大眼睛，身穿改良红白巫女服配金色流苏蝴蝶结，正面平视镜头，对称构图，温柔中性表情，高清日系Live2D立绘质感',
  },
  {
    title: '星辰学院魔法少年',
    tag: '少年风',
    prompt:
      '日系二次元奇幻学院风美少年VTuber半身立绘，深蓝星空色微卷短发配金色星芒耳坠，翡翠绿色清澈眼睛，身穿深蓝金边学院风披风与白色立领衬衣配蓝宝石领针，正面平视镜头，标准Live2D对称半身构图，清爽中性表情，高清赛璐璐画风',
  },
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomCharacterPrompt(locale: 'zh' | 'en' | 'ja' = 'zh'): {
  name: string;
  prompt: string;
} {
  const archetypes = [
    { zh: '少女', en: 'anime girl', ja: '美少女' },
    { zh: '少女', en: 'anime girl', ja: '少女' },
    { zh: '少女', en: 'anime girl', ja: '美少女' },
    { zh: '少年', en: 'anime boy', ja: '美少年' },
  ] as const;

  const themes = [
    { zh: '哥特萝莉风', en: 'Gothic Lolita', ja: 'ゴシックロリータ風', tagZh: '哥特', tagEn: 'Gothic', tagJa: 'ゴシック' },
    { zh: '赛博机能风', en: 'Cyberpunk techwear', ja: 'サイバーテック風', tagZh: '赛博', tagEn: 'Cyber', tagJa: 'サイバー' },
    { zh: '樱花和风', en: 'Sakura Japanese shrine', ja: '桜和風', tagZh: '和风', tagEn: 'Sakura', tagJa: '和風' },
    { zh: '星辰魔法学院风', en: 'Starlight magic academy', ja: '星辰魔法学院風', tagZh: '星辰', tagEn: 'Starlight', tagJa: '星辰' },
    { zh: '蒸汽朋克风', en: 'Steampunk clockwork', ja: 'スチームパンク風', tagZh: '蒸汽', tagEn: 'Steampunk', tagJa: 'スチーム' },
    { zh: '森系精灵风', en: 'Forest elf fantasy', ja: '森のエルフ風', tagZh: '森系', tagEn: 'Forest', tagJa: '森系' },
    { zh: '甜品女仆风', en: 'Pastel patisserie maid', ja: 'スイーツメイド風', tagZh: '甜品', tagEn: 'Patisserie', tagJa: 'スイーツ' },
    { zh: '国风仙侠', en: 'Eastern celestial xianxia', ja: '中華ファンタジー風', tagZh: '仙侠', tagEn: 'Celestial', tagJa: '仙侠' },
    { zh: '冰雪幻想风', en: 'Frost crystal fantasy', ja: '氷雪ファンタジー風', tagZh: '冰雪', tagEn: 'Frost', tagJa: '氷雪' },
    { zh: '电玩偶像风', en: 'Neon arcade idol', ja: 'ネオンアイドル風', tagZh: '偶像', tagEn: 'Idol', tagJa: 'アイドル' },
  ] as const;

  const hairs = [
    { zh: '银白色渐变浅蓝长直发', en: 'silver-white to ice-blue long straight hair', ja: '銀白から水色グラデーションのロングストレートヘア', shortZh: '银发', shortEn: 'Silver-Haired', shortJa: '銀髪' },
    { zh: '炭黑色光泽双马尾', en: 'glossy jet-black twin-tails', ja: '艶のある漆黒ツインテール', shortZh: '黑发双马尾', shortEn: 'Twin-Tail', shortJa: 'ツインテ' },
    { zh: '樱花粉柔顺双马尾', en: 'pastel sakura-pink twin-tails', ja: '桜ピンクのふわふわツインテール', shortZh: '粉发', shortEn: 'Sakura-Haired', shortJa: '桜髪' },
    { zh: '雾霾蓝波浪长卷发', en: 'misty-blue wavy long hair', ja: 'ミストブルーのウェーブ長髪', shortZh: '蓝发', shortEn: 'Blue-Haired', shortJa: '青髪' },
    { zh: '金棕色灵动高马尾', en: 'golden-brown high ponytail', ja: 'ゴールデンブラウンのポニーテール', shortZh: '金棕发', shortEn: 'Golden-Haired', shortJa: '金髪' },
    { zh: '薰衣草紫公主切长发', en: 'lavender-purple hime-cut long hair', ja: 'ラベンダー紫の姫カットロング', shortZh: '紫发', shortEn: 'Lavender', shortJa: '紫髪' },
    { zh: '薄荷绿微卷齐肩短发', en: 'mint-green fluffy shoulder-length hair', ja: 'ミントグリーンのふわふわボブ', shortZh: '薄荷发', shortEn: 'Mint-Haired', shortJa: 'ミント髪' },
    { zh: '酒红色优雅大波浪长发', en: 'burgundy-red flowing wavy hair', ja: 'ワインレッドの優雅なロングウェーブ', shortZh: '红发', shortEn: 'Crimson', shortJa: '紅髪' },
    { zh: '深蓝星空色微卷短发', en: 'midnight-blue starry wavy short hair', ja: 'ミッドナイトブルーの星屑ショート', shortZh: '星蓝发', shortEn: 'Starry-Blue', shortJa: '星藍髪' },
  ] as const;

  const headpieces = [
    { zh: '毛茸茸狐狸耳朵配金色铃铛丝带', en: 'fluffy fox ears with golden bell ribbons', ja: 'もふもふの狐耳と金の鈴リボン' },
    { zh: '可爱折耳猫耳配蝴蝶结发卡', en: 'cute cat ears with ribbon hairpins', ja: '可愛い猫耳とリボンヘアピン' },
    { zh: '发光全息蝴蝶结发饰', en: 'glowing holographic ribbon hairpins', ja: '発光ホログラムリボン髪飾り' },
    { zh: '精致星月金属发冠与流苏耳坠', en: 'delicate star-and-moon tiara with tassel earrings', ja: '繊細な星月のティアラとタッセルイヤリング' },
    { zh: '复古丝绒贝雷帽配徽章别针', en: 'vintage velvet beret with gold emblem pin', ja: 'レトロなベルベットベレー帽と金バッジ' },
    { zh: '黑色丝带双蝴蝶结发饰', en: 'black silk double hair bows', ja: '黒シルクのダブルリボン髪飾り' },
    { zh: '樱花玉簪与细碎珍珠发夹', en: 'sakura hairpin with delicate pearl clips', ja: '桜のかんざしとパールヘアピン' },
    { zh: '精致小恶魔犄角配星芒耳钉', en: 'small glossy demon horns with star ear studs', ja: '小さな悪魔の角と星型ピアス' },
  ] as const;

  const eyes = [
    { zh: '绯红色闪亮大眼睛', en: 'sparkling crimson-red eyes', ja: 'きらめく緋色の瞳' },
    { zh: '琥珀金色温柔大眼睛', en: 'warm amber-gold eyes', ja: '優しい琥珀色の瞳' },
    { zh: '青蓝色机械感美瞳大眼', en: 'cyan-blue luminous anime eyes', ja: '透明感のあるシアンブルーの瞳' },
    { zh: '翡翠绿色清澈双眸', en: 'clear emerald-green eyes', ja: '澄んだエメラルドグリーンの瞳' },
    { zh: '金蓝异色渐变星眸', en: 'heterochromia gold-and-sapphire starry eyes', ja: '金と青のオッドアイの星瞳' },
    { zh: '淡紫水晶般通透大眼', en: 'crystal-violet bright eyes', ja: '水晶のような淡紫の瞳' },
  ] as const;

  const outfits = [
    { zh: '藕粉色荷叶边蕾丝衬衫配黑色爱心领结和颈环', en: 'dusty-pink ruffled lace blouse with a black heart bow and neck ribbon', ja: 'くすみピンクのフリルレースブラウスと黒ハートリボン' },
    { zh: '黑粉撞色机能风露肩外套配发光饰带', en: 'black-and-pink techwear off-shoulder jacket with neon collar straps', ja: '黒ピンクのテックウェアジャケットとネオンストラップ' },
    { zh: '改良红白和风礼服配金色流苏蝴蝶结', en: 'modernized red-and-white Japanese shrine outfit with golden tassel bow', ja: 'モダンな紅白和装と金タッセルリボン' },
    { zh: '深蓝金边学院风披风与白色立领衬衣配蓝宝石领针', en: 'navy-and-gold academy cape over a crisp white stand-collar shirt with sapphire brooch', ja: '紺と金の学院マントに白立ち襟シャツとサファイアブローチ' },
    { zh: '奶油白蕾丝泡泡袖连衣裙配薄荷绿丝带蝴蝶结', en: 'cream-white puff-sleeve lace dress with mint-green silk ribbon bow', ja: 'クリームホワイトのパフスリーブドレスとミントリボン' },
    { zh: '青白刺绣国风交领纱衣配云纹玉佩流苏', en: 'celadon-and-white embroidered hanfu robe with cloud jade pendant tassels', ja: '青白刺繍のチャイナ風羽織と翡翠タッセル飾り' },
    { zh: '维多利亚焦糖色齿轮马甲配白衬衫与怀表金链', en: 'Victorian caramel waistcoat with brass gears over white shirt and pocket-watch chain', ja: 'ヴィクトリア風歯車ベストと白シャツ・懐中時計チェーン' },
  ] as const;

  const arch = pickRandom(archetypes);
  const theme = pickRandom(themes);
  const hair = pickRandom(hairs);
  const headpiece = pickRandom(headpieces);
  const eye = pickRandom(eyes);
  const outfit = pickRandom(outfits);

  if (locale === 'en') {
    return {
      name: `${theme.tagEn} ${hair.shortEn}`,
      prompt: `${theme.en} ${arch.en} VTuber half-body portrait, ${hair.en} with ${headpiece.en}, ${eye.en}, wearing ${outfit.en}, front-facing symmetrical Live2D pose looking straight ahead, neutral gentle closed-mouth expression, arms relaxed naturally at both sides without covering the outfit, crisp anime cel-shaded illustration, clean lineart`,
    };
  }
  if (locale === 'ja') {
    return {
      name: `${theme.tagJa}${hair.shortJa}${arch.ja}`,
      prompt: `${theme.ja}の二次元${arch.ja}VTuber上半身立ち絵、${hair.ja}に${headpiece.ja}、${eye.ja}、${outfit.ja}を着用、正面対称構図でカメラ目線、自然なニュートラル表情、両腕は衣装を隠さないよう自然に下ろしたポーズ、高精細アニメセル画調イラスト、クリーンな線画`,
    };
  }
  return {
    name: `${theme.tagZh}${hair.shortZh}${arch.zh}`,
    prompt: `${theme.zh}二次元${arch.zh}VTuber半身立绘，${hair.zh}配${headpiece.zh}，${eye.zh}，身穿${outfit.zh}，正面平视镜头，标准Live2D对称半身构图，自然闭嘴中性表情，手臂自然垂放身体两侧不遮挡服装，高清日系赛璐璐插画，线条干净利落`,
  };
}
