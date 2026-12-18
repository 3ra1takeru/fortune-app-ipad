// 四柱推命・九星気学・令翠学の詳細計算および総合鑑定ロジック

export interface Score {
  value: number; // 0-100
  detail: string;
  caution: string;
  recommendation: string;
}

export interface BiorhythmStage {
  name: string;
  score: number;
  description: string;
  isPeak?: boolean;
  isValley?: boolean;
  season?: string; // "冬", "春", "夏", "秋"
  seasonLabel?: string; // "冬（忍耐）", "春（努力）", "夏（願望）", "秋（結実）"
  seasonTheme?: string; // "忍耐", "努力", "願望", "結実"
  keywords?: string; // "新規スタート・種まき" 等
  fuyuShitaku?: boolean; // 冬支度
}

export interface PeriodData {
  period: string;
  periodValue: number;
  age: number;
  stage: BiorhythmStage; // 総合
  stageReisui: BiorhythmStage;
  stageFourPillars: BiorhythmStage;
  stageNineStar: BiorhythmStage;
  romance: Score;
  work: Score;
  family: Score;
  marriage: Score;
  health: Score;
  months?: PeriodData[];
}

export interface FortuneExplanationSet {
  thisMonth: { period: string; description: string; };
  nextMonth: { period: string; description: string; };
  thisYear: { period: string; description: string; };
  nextYear: { period: string; description: string; };
}

export interface TurningPointsSet {
  marriage: { year: string; description: string; };
  work: { year: string; description: string; };
}

// ----------------------------------------------------
// 年代別人生サイクル（〇才〜〇才の人生）
// ----------------------------------------------------
export interface AgePeriodLifeStage {
  ageRange: string;
  stageTitle: string;
  timingType: 'past' | 'current' | 'future';
  lifeTheme: string;
  description: string;
  checkPoint: string;
}

// ----------------------------------------------------
// 年盤・歳運の詳細（去年2025、今年2026、来年2027）
// ----------------------------------------------------
export interface YearFlowDetail {
  year: number;
  label: string; // "2025年(去年)", "2026年(今年)", "2027年(来年)"
  starOrStage: string; // 回座宮や干支・ステージ
  theme: string;
  score: number;
  work: string;
  romance: string;
  health: string;
  family: string;
  money: string;
  keyAdvice: string;
}

// ----------------------------------------------------
// 九星気学の詳細
// ----------------------------------------------------
export interface NineStarNatureDetail {
  star: string; // 後方互換用（本命星）
  honmeiStar: string; // 本命星
  getsumeiStar: string; // 月命星
  nichimeiStar: string; // 日命星
  keisha: string; // 傾斜宮
  keishaMeaning: string; // 傾斜宮の潜在能力・裏の才能
  personality: string;
  strengths: string[];
  weaknesses: string[];
  cautions: string;
  habits: string; // 癖
  suitableJobs: string[];
  suitableJobDetail: string;
  communication: string;
  goodAffinity: string[];
  affinityDetail: string;
  yearFlows: {
    lastYear: YearFlowDetail;
    thisYear: YearFlowDetail;
    nextYear: YearFlowDetail;
  };
  lifeStages: AgePeriodLifeStage[];
  explanation: string;
}

// ----------------------------------------------------
// 四柱推命の詳細
// ----------------------------------------------------
export interface FourPillarsNatureDetail {
  pillars: { year: string; month: string; day: string; };
  dayStem: string; // 日干（例: 甲）
  dayStemElement: string; // 木火土金水
  dayStemNature: string; // 象徴（大木、太陽、宝石など）
  centerStar: string; // 中心星（通変星）
  twelveFate: string; // 十二運星
  personality: string;
  strengths: string[];
  weaknesses: string[];
  cautions: string;
  habits: string;
  suitableJobs: string[];
  suitableJobDetail: string;
  communication: string;
  goodAffinity: string[];
  affinityDetail: string;
  yearFlows: {
    lastYear: YearFlowDetail;
    thisYear: YearFlowDetail;
    nextYear: YearFlowDetail;
  };
  lifeStages: AgePeriodLifeStage[];
  explanation: string;
}

// ----------------------------------------------------
// 令翠学の詳細
// ----------------------------------------------------
export interface ReisuiNatureDetail {
  star: string; // 十二宿星
  subStar: string; // 対を成す宿星
  reiStar: string; // 六令星（水令星、木令星、月令星、火令星、金令星、土令星）
  oppositeStar: string; // 対照星
  yinYang: string; // 陽の宿星 / 陰の宿星
  personality: string;
  strengths: string[];
  weaknesses: string[];
  cautions: string;
  habits: string;
  suitableJobs: string[];
  suitableJobDetail: string;
  communication: string;
  goodAffinity: string[];
  affinityDetail: string;
  yearFlows: {
    lastYear: YearFlowDetail;
    thisYear: YearFlowDetail;
    nextYear: YearFlowDetail;
  };
  lifeStages: AgePeriodLifeStage[];
  explanation: string;
}

// ----------------------------------------------------
// 総合（共通点を強調した統合鑑定）
// ----------------------------------------------------
export interface OverallNatureDetail {
  title: string;
  coreStrengths: string[]; // 3占術共通の真の強み
  commonPitfalls: string[]; // 3占術共通の落とし穴・癖
  lifeTheme: string;
  synthesisAdvice: string;
  yearFlows: {
    lastYear: YearFlowDetail;
    thisYear: YearFlowDetail;
    nextYear: YearFlowDetail;
  };
  lifeStages: AgePeriodLifeStage[];
}

export interface FortuneResult {
  nature: {
    overall: OverallNatureDetail;
    fourPillars: FourPillarsNatureDetail;
    nineStar: NineStarNatureDetail;
    reisui: ReisuiNatureDetail;
  };
  partnerNature?: {
    overall: OverallNatureDetail;
    fourPillars: FourPillarsNatureDetail;
    nineStar: NineStarNatureDetail;
    reisui: ReisuiNatureDetail;
  };
  compatibility?: CompatibilityResult;
  fortuneExplanations: {
    overall: FortuneExplanationSet;
    fourPillars: FortuneExplanationSet;
    nineStar: FortuneExplanationSet;
    reisui: FortuneExplanationSet;
  };
  flows: {
    hundredYears: PeriodData[];
  };
  turningPoints: {
    overall: TurningPointsSet;
    fourPillars: TurningPointsSet;
    nineStar: TurningPointsSet;
    reisui: TurningPointsSet;
  };
}

export interface CompatibilityMethodDetail {
  score: number;
  label: string;
  starPair: string;
  calculationBasis: string; // 占術の相性判定基準（生まれ年か生年月日か）
  overall: string;
  romance: string;
  work: string;
  communication: string;
  harshCaution: string; // 【辛口】気をつけた方がいいこと・衝突ポイント
  unrecommendedTraits: string; // 【辛口】おすすめできない相手の危険サイン・見極め基準
}

export interface CompatibilityResult {
  person1: { name: string; star: string; reisuiStar?: string; dayPillar?: string; };
  person2: { name: string; star: string; reisuiStar?: string; dayPillar?: string; };
  score: number;
  overall: string;
  romance: string;
  work: string;
  communication: string;
  methods: {
    overall: CompatibilityMethodDetail;
    reisui: CompatibilityMethodDetail;
    fourPillars: CompatibilityMethodDetail;
    nineStar: CompatibilityMethodDetail;
  };
}

// 定数定義
export const NINE_STARS = [
  "一白水星", "二黒土星", "三碧木星", "四緑木星", "五黄土星",
  "六白金星", "七赤金星", "八白土星", "九紫火星"
];

export const TEN_STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const TWELVE_BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
export const REISUI_STARS = ["水星", "氷令星", "木星", "海令星", "月星", "魚令星", "火星", "冥令星", "金星", "小令星", "土星", "天令星"];

export const BIORHYTHM_CYCLE: BiorhythmStage[] = [
  { name: '種', score: 10, description: '目標を決める時期。新しいことを始めるのに適しています。' },
  { name: '成長', score: 30, description: '蒔いた種が育つ時期。試行錯誤しながら経験を積む時です。' },
  { name: '決定', score: 50, description: '方向性が定まる時期。計画を立てて突き進むと良いでしょう。' },
  { name: '健康', score: 30, isValley: true, description: '少し小休止の時期。無理をせず心身のバランスを整えましょう。' },
  { name: '人気', score: 70, isPeak: true, description: '社交運がアップする時期。人脈が広がり、注目を集めやすいです。' },
  { name: '精神', score: 20, isValley: true, description: '内面と向き合う時期。少し落ち込みやすいですが、自己理解が深まります。' },
  { name: '上昇', score: 60, description: '再び運気が上昇し始める時期。迷いが晴れ、行動力が戻ってきます。' },
  { name: '経済', score: 80, description: '金運・仕事運が好調な時期。努力が形になりやすい時です。' },
  { name: '充実', score: 100, isPeak: true, description: '12年で最高の運気。これまでの集大成として大きな成果を得られます！' },
  { name: '充電期(清算)', score: 0, isValley: true, description: '清算の時期。隠れていた問題が出やすく、無理は禁物です。' },
  { name: '充電期(内省)', score: 0, isValley: true, description: '内省の時期。パワーを充電するため、自己研鑽に励むと良いでしょう。' },
  { name: '充電期(自覚)', score: 0, isValley: true, description: '自覚の時期。次のサイクルに向けた準備期間。焦らずに過ごしましょう。' },
];

// 節入り日判定（立春・節月）
function getSolarDateInfo(year: number, month: number, day: number) {
  const cutoffDays = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7]; // 1月〜12月の概略節入り日
  const cutoff = cutoffDays[month - 1];
  
  // 立春前判定（年切り替え）
  let solarYear = year;
  if (month === 1 || (month === 2 && day < 4)) {
    solarYear = year - 1;
  }

  // 節月判定（月切り替え）
  let solarMonth = month;
  if (day < cutoff) {
    solarMonth = month === 1 ? 12 : month - 1;
  }

  return { solarYear, solarMonth };
}

// 四柱推命柱
function getPillar(year: number, month: number, day: number) {
  const { solarYear, solarMonth } = getSolarDateInfo(year, month, day);

  // 年柱
  const yIndex = ((solarYear - 4) % 10 + 10) % 10;
  const bIndex = ((solarYear - 4) % 12 + 12) % 12;
  const yearPillar = `${TEN_STEMS[yIndex]}${TWELVE_BRANCHES[bIndex]}`;
  
  // 月柱（五虎遁法）
  // 寅月(solarMonth=2)の干 = (年干 % 5) * 2 + 2
  const toraStem = ((yIndex % 5) * 2 + 2) % 10;
  // solarMonth: 1:丑月, 2:寅月, 3:卯月, 4:辰月...
  const monthOffset = (solarMonth - 2 + 12) % 12;
  const mStem = (toraStem + monthOffset) % 10;
  const mBranch = (solarMonth + 0) % 12; // 1:丑, 2:寅, 3:卯, 4:辰...
  const monthPillar = `${TEN_STEMS[mStem]}${TWELVE_BRANCHES[mBranch]}`;

  // 日柱（基準日 1900-01-01 は甲戌 = 干:0, 支:10）
  const baseUTC = Date.UTC(1900, 0, 1);
  const targetUTC = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((targetUTC - baseUTC) / 86400000);
  const dStemIndex = ((diffDays % 10) + 10) % 10;
  const dBranchIndex = (((diffDays + 10) % 12) + 12) % 12;
  const dayPillar = `${TEN_STEMS[dStemIndex]}${TWELVE_BRANCHES[dBranchIndex]}`;

  return { year: yearPillar, month: monthPillar, day: dayPillar };
}

// 十二運星の正確な計算
function getTwelveFate(dayStem: string, dayBranch: string): string {
  const branchIdx = TWELVE_BRANCHES.indexOf(dayBranch);
  const FATE_MAP: Record<string, string[]> = {
    "甲": ["沐浴", "冠帯", "建禄", "帝旺", "衰", "病", "死", "墓", "絶", "胎", "養", "長生"],
    "乙": ["病", "衰", "帝旺", "建禄", "冠帯", "沐浴", "長生", "養", "胎", "絶", "墓", "死"],
    "丙": ["胎", "養", "長生", "沐浴", "冠帯", "建禄", "帝旺", "衰", "病", "死", "墓", "絶"],
    "丁": ["絶", "墓", "死", "病", "衰", "帝旺", "建禄", "冠帯", "沐浴", "長生", "養", "胎"],
    "戊": ["胎", "養", "長生", "沐浴", "冠帯", "建禄", "帝旺", "衰", "病", "死", "墓", "絶"],
    "己": ["絶", "墓", "死", "病", "衰", "帝旺", "建禄", "冠帯", "沐浴", "長生", "養", "胎"],
    "庚": ["死", "墓", "絶", "胎", "養", "長生", "沐浴", "冠帯", "建禄", "帝旺", "衰", "病"],
    "辛": ["長生", "養", "胎", "絶", "墓", "死", "病", "衰", "帝旺", "建禄", "冠帯", "沐浴"],
    "壬": ["帝旺", "衰", "病", "死", "墓", "絶", "胎", "養", "長生", "沐浴", "冠帯", "建禄"],
    "癸": ["建禄", "冠帯", "沐浴", "長生", "養", "胎", "絶", "墓", "死", "病", "衰", "帝旺"]
  };
  const list = FATE_MAP[dayStem] || FATE_MAP["甲"];
  return list[branchIdx >= 0 ? branchIdx : 0];
}

// 中心星（通変星）の正確な計算（月支元命・本気蔵干基準）
function getCenterStar(dayStem: string, monthBranch: string): string {
  const BRANCH_MAIN_STEM: Record<string, string> = {
    "子": "癸", "丑": "己", "寅": "甲", "卯": "乙",
    "辰": "戊", "巳": "丙", "午": "丁", "未": "己",
    "申": "庚", "酉": "辛", "戌": "戊", "亥": "壬"
  };
  const targetStem = BRANCH_MAIN_STEM[monthBranch] || "戊";
  
  const STEM_RELATIONS: Record<string, Record<string, string>> = {
    "甲": { "甲":"比肩", "乙":"劫財", "丙":"食神", "丁":"傷官", "戊":"偏財", "己":"正財", "庚":"偏官", "辛":"正官", "壬":"偏印", "癸":"印綬" },
    "乙": { "乙":"比肩", "甲":"劫財", "丁":"食神", "丙":"傷官", "己":"偏財", "戊":"正財", "辛":"偏官", "庚":"正官", "癸":"偏印", "壬":"印綬" },
    "丙": { "丙":"比肩", "丁":"劫財", "戊":"食神", "己":"傷官", "庚":"偏財", "辛":"正財", "壬":"偏官", "癸":"正官", "甲":"偏印", "乙":"印綬" },
    "丁": { "丁":"比肩", "丙":"劫財", "己":"食神", "戊":"傷官", "辛":"偏財", "庚":"正官", "癸":"偏官", "壬":"正官", "乙":"偏印", "甲":"印綬" },
    "戊": { "戊":"比肩", "己":"劫財", "庚":"食神", "辛":"傷官", "壬":"偏財", "癸":"正財", "甲":"偏官", "乙":"正官", "丙":"偏印", "丁":"印綬" },
    "己": { "己":"比肩", "戊":"劫財", "辛":"食神", "庚":"傷官", "癸":"偏財", "壬":"正財", "乙":"偏官", "甲":"正官", "丁":"偏印", "丙":"印綬" },
    "庚": { "庚":"比肩", "辛":"劫財", "壬":"食神", "癸":"傷官", "甲":"偏財", "乙":"正財", "丙":"偏官", "丁":"正官", "戊":"偏印", "己":"印綬" },
    "辛": { "辛":"比肩", "庚":"劫財", "癸":"食神", "壬":"傷官", "乙":"偏財", "甲":"正財", "丁":"偏官", "丙":"正官", "己":"偏印", "戊":"印綬" },
    "壬": { "壬":"比肩", "癸":"劫財", "甲":"食神", "乙":"傷官", "丙":"偏財", "丁":"正財", "戊":"偏官", "己":"正官", "庚":"偏印", "辛":"印綬" },
    "癸": { "癸":"比肩", "壬":"劫財", "乙":"食神", "甲":"傷官", "丁":"偏財", "丙":"正財", "己":"偏官", "戊":"正官", "辛":"偏印", "庚":"印綬" }
  };
  return STEM_RELATIONS[dayStem]?.[targetStem] || "正財";
}

// 本命星計算
function getHonmeiStar(year: number, month: number, day: number): string {
  const { solarYear } = getSolarDateInfo(year, month, day);
  let sum = String(solarYear).split('').reduce((a, b) => a + parseInt(b), 0);
  while (sum > 9) {
    sum = String(sum).split('').reduce((a, b) => a + parseInt(b), 0);
  }
  let index = (11 - sum) % 9;
  if (index === 0) index = 9;
  return NINE_STARS[index - 1];
}

// 月命星計算
function getGetsumeiStar(honmeiStar: string, month: number, day: number): string {
  const { solarMonth } = getSolarDateInfo(2000, month, day); // 節月のみ利用
  
  // 本命星のグループ
  // 第1グループ: 一白・四緑・七赤（寅月＝八白）
  // 第2グループ: 三碧・六白・九紫（寅月＝五黄）
  // 第3グループ: 二黒・五黄・八白（寅月＝二黒）
  const g1 = ["一白水星", "四緑木星", "七赤金星"];
  const g2 = ["三碧木星", "六白金星", "九紫火星"];
  const g3 = ["二黒土星", "五黄土星", "八白土星"];

  // 節月1(丑)〜12(子)の早見順
  // 節月2月(寅月)が年の最初: 寅(0), 卯(1), 辰(2), 巳(3), 午(4), 未(5), 申(6), 酉(7), 戌(8), 亥(9), 子(10), 丑(11)
  const monthOrder = [11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // 1月〜12月
  const mIdx = monthOrder[solarMonth - 1];

  let startStarNum = 8; // 第1グループの2月は八白(8)
  if (g2.includes(honmeiStar)) {
    startStarNum = 5; // 第2グループの2月は五黄(5)
  } else if (g3.includes(honmeiStar)) {
    startStarNum = 2; // 第3グループの2月は二黒(2)
  }

  // 月命星は逆行（毎月1つずつ減少）
  let starNum = (startStarNum - mIdx) % 9;
  if (starNum <= 0) starNum += 9;

  return NINE_STARS[starNum - 1];
}

// 日命星計算（日家九星：冬至近傍甲子=1からの陽遁順行・夏至近傍甲子=9からの陰遁逆行）
function getNichimeiStar(year: number, month: number, day: number): string {
  // 基準日: 1986-01-20 (甲子) は陽遁の起点（一白水星: 1）
  const BASE_KOSHI_UTC = Date.UTC(1986, 0, 20);
  const targetUTC = Date.UTC(year, month - 1, day);

  // 冬至・夏至の概略計算（夏至: およそ6月21日頃, 冬至: およそ12月22日頃）
  function getSolstice(y: number) {
    const sDay = Math.floor(22.2028 + 0.2427404 * (y - 1900) - Math.floor((y - 1900) / 4));
    const wDay = Math.floor(22.6587 + 0.2427404 * (y - 1900) - Math.floor((y - 1900) / 4));
    return {
      summer: Date.UTC(y, 5, sDay),
      winter: Date.UTC(y, 11, wDay)
    };
  }

  // 二至に最も近い甲子日を算出（甲子日は60日周期）
  function getNearestKoshiUTC(solsticeUTC: number) {
    const sDiff = Math.round((solsticeUTC - BASE_KOSHI_UTC) / 86400000);
    const sEto = ((0 + sDiff) % 60 + 60) % 60;
    const offset = sEto <= 30 ? -sEto : (60 - sEto);
    return solsticeUTC + offset * 86400000;
  }

  const prevWinter = getNearestKoshiUTC(getSolstice(year - 1).winter);
  const currSummer = getNearestKoshiUTC(getSolstice(year).summer);
  const currWinter = getNearestKoshiUTC(getSolstice(year).winter);

  let isYang = true;
  let startKoshi = prevWinter;
  if (targetUTC >= currSummer && targetUTC < currWinter) {
    isYang = false;
    startKoshi = currSummer;
  } else if (targetUTC >= currWinter) {
    isYang = true;
    startKoshi = currWinter;
  } else {
    isYang = true;
    startKoshi = prevWinter;
  }

  const diffDays = Math.round((targetUTC - startKoshi) / 86400000);

  if (isYang) {
    // 陽遁期間: 甲子日を一白(1)として1日1つ順行（+1）
    let star = ((1 - 1 + (diffDays % 9) + 900) % 9) + 1;
    return NINE_STARS[star - 1];
  } else {
    // 陰遁期間: 甲子日を九紫(9)として1日1つ逆行（-1）
    let star = ((9 - 1 - (diffDays % 9) + 900) % 9) + 1;
    return NINE_STARS[star - 1];
  }
}

// 傾斜宮計算（月命星中宮盤において本命星が位置する宮）
function getKeishaGyu(honmeiStar: string, getsumeiStar: string): { name: string; meaning: string } {
  const honmeiNum = NINE_STARS.indexOf(honmeiStar) + 1;
  const getsuNum = NINE_STARS.indexOf(getsumeiStar) + 1;

  // 月命星が中宮のとき、本命星が入るステップ
  const step = (honmeiNum - getsuNum + 9) % 9;

  // step と宮・定位星の対応:
  // 0: 中宮(五黄)
  // 1: 乾宮(六白・北西)
  // 2: 兌宮(七赤・西)
  // 3: 艮宮(八白・北東)
  // 4: 離宮(九紫・南)
  // 5: 坎宮(一白・北)
  // 6: 坤宮(二黒・南西)
  // 7: 震宮(三碧・東)
  // 8: 巽宮(四緑・南東)
  const gyuMap: Record<number, { name: string; meaning: string }> = {
    0: { name: "五黄土星（中宮傾斜・中央）", meaning: "生まれながらの支配力と求心力、いざという時に周囲を束ねる帝王の器" },
    1: { name: "六白金星（乾宮傾斜・北西）", meaning: "高潔なプライドと揺るぎないリーダーシップ、理想を形にする不屈の実行力" },
    2: { name: "七赤金星（兌宮傾斜・西）", meaning: "人を喜ばせる天性のユーモアと社交性、会話や表現を通じて人を惹きつける魅力" },
    3: { name: "八白土星（艮宮傾斜・北東）", meaning: "現状を大胆に刷新する改革精神と粘り強さ、逆境をバネに山を登りつめる底力" },
    4: { name: "九紫火星（離宮傾斜・南）", meaning: "鋭敏な美的センスと知性、物事の本質を瞬時に見抜く閃きと華やかな存在感" },
    5: { name: "一白水星（坎宮傾斜・北）", meaning: "深い洞察力と探求心、人知れず努力しピンチをチャンスに変える粘り強さ" },
    6: { name: "二黒土星（坤宮傾斜・南西）", meaning: "大地のような包容力と補佐役としての卓越した手腕、人や事業を育てる母性" },
    7: { name: "三碧木星（震宮傾斜・東）", meaning: "時代の先を読む直感力と先駆者精神、困難を打破するスピーディーな突破力" },
    8: { name: "四緑木星（巽宮傾斜・南東）", meaning: "卓越した交渉力と人たらしの魅力、誰とでも円満に信用を築き上げる調和力" },
  };

  return gyuMap[step] || gyuMap[5];
}

// ----------------------------------------------------
// 令翠学の宿星（十二宿星・六令星）および運命周期計算
// ----------------------------------------------------
// 令翠学の12運命周期（冬・春・夏・秋の四季各3年と十二の時期）
// 添付画像の「運命周期図」に完全準拠
export interface ReisuiCycleStage {
  name: string;
  season: '冬' | '春' | '夏' | '秋';
  seasonLabel: string;
  seasonTheme: string;
  keywords: string;
  score: number;
  title: string;
  theme: string;
  description: string;
  isPeak?: boolean;
  isValley?: boolean;
  fuyuShitaku?: boolean;
}

export const REISUI_12_CYCLES: ReisuiCycleStage[] = [
  {
    name: "令",
    season: "冬",
    seasonLabel: "冬（忍耐）",
    seasonTheme: "忍耐",
    keywords: "無・玄",
    score: 15,
    isValley: true,
    title: "【令期・冬の中心（無・玄）】",
    theme: "無・玄。運気の胎蔵期であり、精神的インスピレーションが高まる転換点。",
    description: "無・玄。最も静かな冬の中心。無理な動きは慎み、内面を深く研ぎ澄ませて春を待つ時。"
  },
  {
    name: "精算",
    season: "冬",
    seasonLabel: "冬（忍耐）",
    seasonTheme: "忍耐",
    keywords: "心の準備",
    score: 35,
    title: "【精算期・冬の総決算（心の準備）】",
    theme: "心の準備。過去の不要なものを手放し、次の春に向けて心身を整える時期。",
    description: "心の準備。過去の歩みを整理整頓し、身軽になって次の新しい春を迎える準備期間。"
  },
  {
    name: "開拓",
    season: "春",
    seasonLabel: "春（努力）",
    seasonTheme: "努力",
    keywords: "新規スタート・種まき",
    score: 55,
    title: "【開拓期・新しい春の始まり（新規スタート・種まき）】",
    theme: "新規スタート・種まき！新しい運気サイクルが力強く動き出す挑戦の時期。",
    description: "新規スタート・種まき。未知の世界へ一歩を踏み出し、未来への種を蒔く好機。"
  },
  {
    name: "生長",
    season: "春",
    seasonLabel: "春（努力）",
    seasonTheme: "努力",
    keywords: "行動・実行・水まき",
    score: 72,
    title: "【生長期・躍進の春（行動・実行・水まき）】",
    theme: "行動・実行・水まき。新芽が伸び、手間を惜しまず励むことで勢いが加速する時期。",
    description: "行動・実行・水まき。蒔いた種に水や栄養を与え、積極的に行動して枝葉を広げる時。"
  },
  {
    name: "決定",
    season: "春",
    seasonLabel: "春（努力）",
    seasonTheme: "努力",
    keywords: "見通し・方針・決断",
    score: 84,
    title: "【決定期・春の集大成（見通し・方針・決断）】",
    theme: "見通し・方針・決断。方向性を明確に定め、覚悟を持って大きな決断を下す時期。",
    description: "見通し・方針・決断。春の努力が確かな形を成し、進むべき進路を確定させる決定打の年。"
  },
  {
    name: "健康",
    season: "夏",
    seasonLabel: "夏（願望）",
    seasonTheme: "願望",
    keywords: "精神面・トラブル（要注意）",
    score: 70,
    isValley: true,
    title: "【健康期・夏の小休止（精神面・トラブル 要注意）】",
    theme: "精神面・トラブル（要注意）。活動の波に乗る中での小休止。心身のケアを最優先にする時期。",
    description: "精神面・トラブル（要注意）。忙しさの中で無理がたたらないよう、体調と心のバランスを最優先に。"
  },
  {
    name: "人気",
    season: "夏",
    seasonLabel: "夏（願望）",
    seasonTheme: "願望",
    keywords: "願望達成（努力ある者）",
    score: 92,
    isPeak: true,
    title: "【人気期・夏の絶頂（願望達成・努力ある者）】",
    theme: "願望達成（努力ある者）。努力してきた人に脚光が当たり、支持と称賛が集まる大吉期。",
    description: "願望達成（努力ある者）。努力が花開き、華やかな人気と周囲からの応援に包まれる絶頂期。"
  },
  {
    name: "油断",
    season: "夏",
    seasonLabel: "夏（願望）",
    seasonTheme: "願望",
    keywords: "浮足立つ・落花",
    score: 78,
    title: "【油断期・夏の警戒期（浮足立つ・落花）】",
    theme: "浮足立つ・落花。絶頂の後に生じやすい油断や慢心を戒め、冷静さを保つべき警戒期。",
    description: "浮足立つ・落花。好調さに甘んじず、足元をしっかり固めて落花を防ぐ用心期。"
  },
  {
    name: "再開",
    season: "秋",
    seasonLabel: "秋（結実）",
    seasonTheme: "結実",
    keywords: "再生・再会・再構築",
    score: 86,
    title: "【再開期・実りの秋の初め（再生・再会・再構築）】",
    theme: "再生・再会・再構築。過去の挫折や停滞を乗り越え、実りの秋へ向けて再始動する時期。",
    description: "再生・再会・再構築。一度途切れた縁や計画が復活し、確かな果実へと実を結び始める時。"
  },
  {
    name: "経済",
    season: "秋",
    seasonLabel: "秋（結実）",
    seasonTheme: "結実",
    keywords: "結果・収穫",
    score: 94,
    title: "【経済期・実利の収穫（結果・収穫）】",
    theme: "結果・収穫。長年の努力が具体的な金運や物質的豊かさとして実る豊かな収穫期。",
    description: "結果・収穫。経済的な潤いと確かな成果を手中に収める、手応え満点の時期。"
  },
  {
    name: "充実",
    season: "秋",
    seasonLabel: "秋（結実）",
    seasonTheme: "結実",
    keywords: "完成・成功",
    score: 100,
    isPeak: true,
    fuyuShitaku: true,
    title: "【充実期・秋の黄金収穫（完成・成功）】",
    theme: "完成・成功。12年サイクルの最高の集大成！運気が最高潮に達する大満足の時期。",
    description: "完成・成功。すべての努力が頂点に達し、人生の黄金期を謳歌する最高の達成年。冬支度へ。"
  },
  {
    name: "背信",
    season: "冬",
    seasonLabel: "冬（忍耐）",
    seasonTheme: "忍耐",
    keywords: "裏目・裏切り",
    score: 28,
    isValley: true,
    fuyuShitaku: true,
    title: "【背信期・冬の入り口（裏目・裏切り・冬支度）】",
    theme: "裏目・裏切り（冬支度）。充実期の後に訪れる冬の入口。新規展開は避け、冬支度に徹する時期。",
    description: "裏目・裏切り。冬支度の時期。予想外の裏目が出やすいため、過信を捨てて身を守る時。"
  }
];

function getReisuiStar(year: number, month: number, day: number): {
  star: string;
  subStar: string;
  oppositeStar: string;
  reiStar: string;
  yinYang: string;
  unmeiSu: number;
  reiBranch: number;
} {
  // 日干支番号（1〜60）の計算
  // 1986-04-25 は 己亥 = 36番
  const baseUTC = Date.UTC(1986, 3, 25);
  const targetUTC = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((targetUTC - baseUTC) / 86400000);
  const unmeiSu = ((36 - 1 + diffDays) % 60 + 60) % 60 + 1;
  const isEvenYear = (year % 2 === 0);

  let star = "";
  let subStar = "";
  let oppositeStar = "";
  let reiStar = "";
  let reiBranch = 0; // 子=0, 丑=1, 寅=2, 卯=3, 辰=4, 巳=5, 午=6, 未=7, 申=8, 酉=9, 戌=10, 亥=11

  if (unmeiSu >= 1 && unmeiSu <= 10) {
    reiStar = "土令星";
    reiBranch = 10; // 戌
    star = isEvenYear ? "土星" : "天令星";
    subStar = isEvenYear ? "天令星" : "土星";
    oppositeStar = isEvenYear ? "月星" : "魚令星";
  } else if (unmeiSu >= 11 && unmeiSu <= 20) {
    reiStar = "金令星";
    reiBranch = 8; // 申
    star = isEvenYear ? "金星" : "小令星";
    subStar = isEvenYear ? "小令星" : "金星";
    oppositeStar = isEvenYear ? "木星" : "海令星";
  } else if (unmeiSu >= 21 && unmeiSu <= 30) {
    reiStar = "火令星";
    reiBranch = 6; // 午
    star = isEvenYear ? "火星" : "冥令星";
    subStar = isEvenYear ? "冥令星" : "火星";
    oppositeStar = isEvenYear ? "水星" : "氷令星";
  } else if (unmeiSu >= 31 && unmeiSu <= 40) {
    reiStar = "月令星";
    reiBranch = 4; // 辰
    star = isEvenYear ? "月星" : "魚令星";
    subStar = isEvenYear ? "魚令星" : "月星";
    oppositeStar = isEvenYear ? "土星" : "天令星";
  } else if (unmeiSu >= 41 && unmeiSu <= 50) {
    reiStar = "木令星";
    reiBranch = 2; // 寅
    star = isEvenYear ? "木星" : "海令星";
    subStar = isEvenYear ? "海令星" : "木星";
    oppositeStar = isEvenYear ? "金星" : "小令星";
  } else {
    reiStar = "水令星";
    reiBranch = 0; // 子
    star = isEvenYear ? "水星" : "氷令星";
    subStar = isEvenYear ? "氷令星" : "水星";
    oppositeStar = isEvenYear ? "火星" : "冥令星";
  }

  const yinYang = isEvenYear ? "陽の宿星" : "陰の宿星";

  return { star, subStar, oppositeStar, reiStar, yinYang, unmeiSu, reiBranch };
}

// 特定の年における令翠学運命周期の取得
export function getReisuiYearCycle(reiBranch: number, targetYear: number): ReisuiCycleStage {
  const yearBranch = ((targetYear - 4) % 12 + 12) % 12;
  const cycleIndex = (yearBranch - reiBranch + 12) % 12;
  return REISUI_12_CYCLES[cycleIndex] || REISUI_12_CYCLES[0];
}

// 特定の月における令翠学運命周期の取得（節月地支基準）
export function getReisuiMonthCycle(reiBranch: number, targetMonth: number): ReisuiCycleStage {
  // 節月地支：1月丑(1), 2月寅(2)... 11月亥(11), 12月子(0)
  const monthBranch = targetMonth === 12 ? 0 : targetMonth;
  const cycleIndex = (monthBranch - reiBranch + 12) % 12;
  return REISUI_12_CYCLES[cycleIndex] || REISUI_12_CYCLES[0];
}

// 年盤における本命星の回座宮計算
// 2025年：二黒土星中宮
// 2026年：一白水星中宮
// 2027年：九紫火星中宮
function getYearGyu(honmeiStar: string, centerStarNum: number): {
  gyuName: string;
  stageName: string;
  theme: string;
  score: number;
  work: string;
  romance: string;
  health: string;
  family: string;
  money: string;
  advice: string;
} {
  const honmeiNum = NINE_STARS.indexOf(honmeiStar) + 1;
  const step = (honmeiNum - centerStarNum + 9) % 9;
  const gyuNum = ((step + 4) % 9) + 1;

  const GYU_DATA: Record<number, any> = {
    1: { // 坎宮（北）: 厄年・冬
      gyuName: "坎宮（北）回座",
      stageName: "【真冬の充電期・種蒔き】",
      theme: "内面を磨き、次の飛躍へのエネルギーをじっくり蓄える年",
      score: 45,
      work: "表舞台で無理に勝負に出るよりも、資格取得・専門知識の習得・地道な根回しに徹すると大吉。水面下の準備が後の大成功の種になります。",
      romance: "派手な進展よりも、本音で語り合える深い信頼関係を育む時。秘密の恋や悩み相談から恋心が芽生えやすい傾向があります。",
      health: "冷え、腎臓・泌尿器系、過労によるメンタルの低下に注意。温かい食事と良質な睡眠で心身をいたわりましょう。",
      family: "家族との静かな団らんが心の特効薬になります。身内の悩みには親身に寄り添い、聞き役に回ると絆が深まります。",
      money: "大きな投資や無謀な出費は避け、貯蓄と資産の見直しに専念すべき時。知的な自己投資には惜しまず使いましょう。",
      advice: "冬がなければ春の芽吹きはありません。焦らず自分と向き合い、静かに実力を蓄えてください。"
    },
    2: { // 坤宮（南西）: 準備・大地
      gyuName: "坤宮（南西）回座",
      stageName: "【大地の準備期・基盤づくり】",
      theme: "土壌を耕し、蒔いた種を丁寧に育てる堅実な年",
      score: 65,
      work: "周囲のサポート役や地道なルーティンワークで信頼が急上昇。目立たぬ努力を誰かが必ず見て評価してくれます。",
      romance: "派手さはありませんが、家庭的で誠実なご縁に恵まれます。結婚を前提とした現実的なパートナーシップが進展します。",
      health: "胃腸の疲れや消化不良、運動不足に注意。規則正しい生活リズムと発酵食品の摂取が運気を底上げします。",
      family: "母親や年上の女性親族との関わりが吉。実家の片付けや家族の健康管理に気を配ると家庭運が安定します。",
      money: "コツコツ貯蓄するのに最適な年。衝動買いを控え、家計簿をつけるなど日々の収支を整えると金運の土台が固まります。",
      advice: "急がば回れ。人のために尽くす姿勢が、巡り巡ってあなたに最大の幸運となって返ってきます。"
    },
    3: { // 震宮（東）: 春・発展
      gyuName: "震宮（東）回座",
      stageName: "【春の芽吹き・積極挑戦期】",
      theme: "殻を破り、新しい挑戦へ力強く踏み出す飛躍の年",
      score: 80,
      work: "新規事業、新企画、未経験の分野への挑戦に最高の追い風。スピード感を持って行動することで先手必勝となります。",
      romance: "電撃的な出会いや、一目惚れの予感。自分から積極的にアプローチすることで恋の扉が勢いよく開きます。",
      health: "肝臓、目、神経系の過度の緊張に注意。朝の散歩やスポーツでエネルギーを発散させると好調を維持できます。",
      family: "明るい話題で家庭内が活気づきます。家族の新しいスタート（進学・就職・引越しなど）を力強く後押しして吉。",
      money: "新しい挑戦に伴う先行投資は吉。ただし、うまい話や投機的な誘惑には飛びつかず、自己の成長に使いましょう。",
      advice: "朝日が昇るような勢いがあります。迷っている時間はもったいないので、直感を信じて行動を起こしてください。"
    },
    4: { // 巽宮（南東）: 初夏・福徳
      gyuName: "巽宮（南東）回座",
      stageName: "【初夏の福徳期・ご縁と信頼の結実】",
      theme: "人脈と信用がどこまでも広がり、望みが叶いやすい大吉年",
      score: 95,
      work: "取引先や上司からの評価が最高潮に達し、大きな契約や抜擢のチャンスが舞い込みます。遠方との取引や出張も吉。",
      romance: "結婚・婚約に12年で最も適した絶好のタイミング！良縁が向こうから引き寄せられ、周囲からも祝福されます。",
      health: "呼吸器系やアレルギー、風邪に注意。アロマや心地よい風を取り入れたリフレッシュが開運に繋がります。",
      family: "親族間のお祝い事や結婚・出産など喜ばしい出来事が続き、家庭内が温かい幸福感に包まれます。",
      money: "人付き合いが増えて交際費はかさみますが、それ以上の豊かなご縁とビジネスチャンスが舞い込み循環します。",
      advice: "風のように軽やかに、誠意を持って人と接してください。あなたの優しさと信用が最高の財産になります。"
    },
    5: { // 中宮（中央）: 帝王・八方塞がり
      gyuName: "中宮（中央）回座",
      stageName: "【真夏の頂点・総決算と再点検】",
      theme: "中心的存在として注目を集める反面、八方塞がりの慎重さが求められる年",
      score: 60,
      work: "これまでの努力の成果がはっきりと形になります。リーダーシップを求められますが、独断専行は厳禁。周囲への配慮が不可欠です。",
      romance: "過去の恋愛の清算や、本物の絆かどうかの試練が訪れます。曖昧な関係には決着をつけ、誠実な愛を選び取りましょう。",
      health: "慢性疾患の再発や胃腸・消化器系の不調に警戒。無理なスケジュールを詰め込まず、定期検診を受けましょう。",
      family: "家の中心人物として責任が重くなります。家族の意見を公平に聞き、偏らない姿勢を保つことで家庭の柱となります。",
      money: "大金の出入りが激しくなりやすい時。高額な買い物や投機は慎重に。これまでの蓄えを守る守備の姿勢が吉。",
      advice: "周りから頼られますが、天狗にならず謙虚さを忘れないこと。足元を固めることが次の黄金期を呼び込みます。"
    },
    6: { // 乾宮（北西）: 秋・活動と実り
      gyuName: "乾宮（北西）回座",
      stageName: "【秋の収穫期・多忙と社会的成果】",
      theme: "高い目標を掲げ、強力なリーダーシップで大願成就を果たす年",
      score: 90,
      work: "社会的地位の向上や昇進、独立開業に抜群の時期。多忙を極めますが、責任を果たすことで大きな実りを得られます。",
      romance: "尊敬できる年上や実力者との出会い。互いを高め合える格調高いパートナーシップが育ちます。",
      health: "過労、頭痛、血圧の変動に注意。忙しさのあまり休養を削らないよう、オンとオフの切り替えを意識して。",
      family: "一家の大黒柱としての威厳と信頼が高まります。父親や目上の親族への孝行がさらなる家庭運アップの鍵。",
      money: "事業収入やボーナスなど、実力に応じた大きなリターンが期待できます。格式の高い品への投資も吉。",
      advice: "妥協せず、堂々と堂々たる態度で前進してください。あなたの信念が人々を動かし、大きな勝利を掴みます。"
    },
    7: { // 兌宮（西）: 収穫の宴・悦楽
      gyuName: "兌宮（西）回座",
      stageName: "【実りの祝宴期・金運と人生の歓び】",
      theme: "努力の実りを味わい、人との会食や語らいで喜びを分かち合う年",
      score: 85,
      work: "チームワークや接待、交渉事で本領発揮。ユーモアと気配りで職場の空気を明るくし、人気を集めます。",
      romance: "食事会や趣味の集まりから素敵な恋が生まれる恋愛満喫期。会話の楽しさがそのまま愛の深まりに直結します。",
      health: "暴飲暴食、口内炎、喉や肺の不調に注意。楽しい場でもお酒や甘いものは適量を心がけましょう。",
      family: "家族での外食や旅行が大吉。食卓を囲んで笑顔で話す時間を増やすことで、家族全体の運気が大きく底上げされます。",
      money: "金運は非常に好調で臨時収入の兆しあり。ただし交際費や飲食・レジャーでの散財も増えやすいため計画性を。",
      advice: "人生を楽しむ心のゆとりを持ってください。あなたの明るい笑顔が、周りの人々を照らす太陽になります。"
    },
    8: { // 艮宮（北東）: 季節の境目・山・変化
      gyuName: "艮宮（北東）回座",
      stageName: "【変化と改革期・人生の大きな転換点】",
      theme: "これまでの流れが一段落し、新しい方向へと舵を切る変革の年",
      score: 70,
      work: "転職、部署異動、独立など環境の大きな変化が起こりやすい時。現状維持に固執せず、時代の変化に柔軟に対応すると大吉。",
      romance: "友人から恋人へのステップアップや、関係性のリセット。古いしがらみを断ち切ることで、真のパートナーに出逢えます。",
      health: "関節、腰、背中、骨のトラブルに注意。無理な姿勢を避け、ストレッチや整体で柔軟性を保ちましょう。",
      family: "親族の相続問題や実家の改築、引越しなど家族に関わる大きなイベントが発生しやすい時。誠実な対話で解決を。",
      money: "不動産運や預貯金の見直し運が良好。長期的な資産形成のプランを練り直すのに最高のタイミングです。",
      advice: "変化を恐れないでください。山を登りきった先に、今まで見たこともない美しい絶景が広がっています。"
    },
    9: { // 離宮（南）: 真夏・太陽・名誉
      gyuName: "離宮（南）回座",
      stageName: "【真昼の太陽期・知性と名誉の頂点】",
      theme: "あなたの隠れた才能が白日の下に照らし出され、脚光を浴びる年",
      score: 75,
      work: "企画やアイデアが高く評価され、賞賛を浴びるチャンス。直感力と先見の明が冴え渡ります。公私のけじめを厳格に。",
      romance: "華やかで情熱的な恋愛が期待できる反面、感情の起伏が激しくなりやすい時。短気を起こさず冷静な対話を。",
      health: "目、心臓、頭部、精神的なストレスに注意。スマホの見過ぎや夜更かしを控え、目を休める工夫を。",
      family: "隠れていた問題が明るみに出やすい時期ですが、膿を出し切る好機。家族間での嘘や隠し事は禁物です。",
      money: "見栄やブランド品での出費が増えがち。自己顕示欲での無駄遣いを戒め、本物の知性や教養にお金を使いましょう。",
      advice: "直感を信じて情熱を燃やしてください。ただし熱くなりすぎず、知性で心をコントロールすることが開運の極意です。"
    }
  };

  return GYU_DATA[gyuNum] || GYU_DATA[1];
}

// ----------------------------------------------------
// 占術別・年代別人生サイクル（バイオリズム期間）生成
// ----------------------------------------------------
function formatLifeStage(
  s: { range: string; title: string; theme: string; pastDesc: string; checkPoint: string },
  currentAge: number
): AgePeriodLifeStage {
  const [minAgeStr, maxAgeStr] = s.range.replace(/才/g, '').replace('以降', '').split('〜');
  const minAge = parseInt(minAgeStr, 10);
  const maxAge = maxAgeStr ? parseInt(maxAgeStr, 10) : 120;
  
  let timingType: 'past' | 'current' | 'future' = 'past';
  if (currentAge >= minAge && currentAge <= maxAge) {
    timingType = 'current';
  } else if (currentAge < minAge) {
    timingType = 'future';
  }

  let dynamicDesc = s.pastDesc;
  if (timingType === 'current') {
    dynamicDesc = `【まさに今、あなたはこの人生の重要なステージ（${s.range}）の只中にいます】\n${s.pastDesc}\n現在、あなたは次のステージへ向かうための重要な転換期に立っており、日々の選択の一つひとつが今後の未来を大きく決定づける鍵となっています。`;
  } else if (timingType === 'future') {
    dynamicDesc = `【これから迎える未来のステージ（${s.range}）です】\n${s.pastDesc}\n現在の努力や経験がすべてこの時期の大きな収穫へと直結していきます。自信を持って準備を進めてください。`;
  }

  return {
    ageRange: s.range,
    stageTitle: s.title,
    timingType,
    lifeTheme: s.theme,
    description: dynamicDesc,
    checkPoint: s.checkPoint
  };
}

// 1. 四柱推命の大運（立運数に基づく10年周期）
function generateFourPillarsLifeStages(
  y: number,
  m: number,
  d: number,
  currentAge: number,
  gender: string = 'male'
): AgePeriodLifeStage[] {
  // 節入り日テーブル（各月節入りの概算日）
  const cutoffDays = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];
  const currCutoff = cutoffDays[m - 1];
  const nextMonth = m === 12 ? 1 : m + 1;
  const nextYear = m === 12 ? y + 1 : y;
  const nextCutoff = cutoffDays[nextMonth - 1];

  const targetDate = new Date(Date.UTC(y, m - 1, d));
  const nextDate = new Date(Date.UTC(nextYear, nextMonth - 1, nextCutoff));
  const prevDate = new Date(Date.UTC(y, m - 1, currCutoff));

  // 年干の陰陽（1984=甲(0/陽), 1985=乙(1/陰), 1986=丙(2/陽)...）
  const yIndex = ((y - 4) % 10 + 10) % 10;
  const isYangYear = (yIndex % 2 === 0);
  const isMale = (gender === 'male' || gender === '男性' || gender === '');
  const isForward = (isMale && isYangYear) || (!isMale && !isYangYear);

  let diffDays = 0;
  if (isForward) {
    diffDays = Math.round((nextDate.getTime() - targetDate.getTime()) / 86400000);
  } else {
    diffDays = Math.round((targetDate.getTime() - prevDate.getTime()) / 86400000);
  }

  let startAge = Math.floor(Math.abs(diffDays) / 3);
  if (startAge < 1) startAge = 1;
  if (startAge > 10) startAge = 10;

  const stages: { range: string; title: string; theme: string; pastDesc: string; checkPoint: string }[] = [];

  // 立運前（0才〜startAge-1才）
  if (startAge > 0) {
    stages.push({
      range: `0才〜${startAge - 1}才`,
      title: `【幼少期・胎動の運気】大運に入る前の基礎形成期`,
      theme: `家族の守護と天賦の気質の目覚め`,
      pastDesc: `四柱推命における本格的な大運（10年ごとの大きな運命の波）に入る前の準備期間です。家庭環境や両親の運気に強く守られながら、あなた本来の生命力と豊かな感受性の種がじっくりと育まれた大切な時期です。`,
      checkPoint: `【過去の答え合わせ】幼い頃に培った安心感や家庭での原体験が、その後のあなたの粘り強さと人徳の原点になっています。`
    });
  }

  const daitunThemes = [
    { title: "自我の確立と学びの基礎固め", theme: "素直な吸収力と将来への好奇心", desc: "学問や習い事、友人関係を通じて自分の強みや個性を発見していく10年です。素直さと旺盛な好奇心が大きな成長をもたらします。" },
    { title: "青春の飛躍と自立への助走", theme: "情熱と挑戦、仲間との出会い", desc: "社会や将来に向けて視野が一気に広がり、時に葛藤しながらも自立心を鍛え上げる時代です。情熱を注げる目標に出会う好機です。" },
    { title: "社会への進出と試行錯誤の開拓期", theme: "独立独歩、実力で道を切り拓く時代", desc: "社会の荒波に揉まれながらも、自分の足で立ち、理想と現実のバランスを取りながら確かな実力を身につけていく修行の10年です。" },
    { title: "才能の開花とキャリアの黄金確立期", theme: "専門性の発揮、社会的責任と大きな成果", desc: "これまでの経験とスキルが一つに結実し、仕事でも人生でも主役として大きな成果を上げる黄金期です。周囲からの信頼も絶頂に達します。" },
    { title: "人生の集大成・統率力と大収穫期", theme: "確固たる地位、リーダーシップと大きな実り", desc: "社会的地位や経済基盤が不動のものとなり、組織や家族の中心人物として大きな影響力を発揮する円熟期です。大願成就の時です。" },
    { title: "円熟と継承・人徳による大発展期", theme: "後進の育成、豊かな影響力と安定した基盤", desc: "自らの成功を分かち合い、後進の育成や社会貢献に尽くすことで、深い人徳と尊敬を集める豊かな時代を過ごします。" },
    { title: "精神的自由と智慧の分かち合い期", theme: "名誉とゆとり、心穏やかな黄金時代", desc: "あらゆる責任を果たし終え、自分の純粋な喜びや趣味、智慧の探求に生きる最高の自由期です。心穏やかな幸福に包まれます。" }
  ];

  for (let i = 0; i < 7; i++) {
    const fromAge = startAge + i * 10;
    const toAge = fromAge + 9;
    const meta = daitunThemes[i] || daitunThemes[0];
    stages.push({
      range: `${fromAge}才〜${toAge}才`,
      title: `【第${i + 1}大運】${meta.title}`,
      theme: meta.theme,
      pastDesc: meta.desc,
      checkPoint: `【大運の節目】この年代の開始前後（${fromAge}才頃）に、人生の方向性を決定づける大きな環境の変化や重要な決断の機会が訪れます。`
    });
  }

  // 第8大運以降
  const finalStartAge = startAge + 70;
  stages.push({
    range: `${finalStartAge}才以降`,
    title: `【第8大運以降】人生の完成と徳の結実期`,
    theme: `心穏やかな自由、後世へ語り継ぐ人生の智慧`,
    pastDesc: `あらゆる人生経験が昇華され、心穏やかで豊かな実りに包まれる最高の黄金時代です。あなたの存在そのものが周囲の人々の希望と安心の灯火となります。`,
    checkPoint: `【大輪の花】生涯を通じて蒔いてきた愛と誠実さの種が、美しい果実となってあなたと家族を温かく満たし続けます。`
  });

  return stages.map(s => formatLifeStage(s, currentAge));
}

// 2. 九星気学（9年周期・中宮帰還サイクル）
function generateNineStarLifeStages(currentAge: number, honmeiStar: string): AgePeriodLifeStage[] {
  const themes = [
    {
      range: "0才〜8才",
      title: "【第1巡・命の根付き】自己の核と生命力の芽生え",
      theme: "純粋な感受性と家族との深い絆",
      pastDesc: "本命星が九宮（坎宮から離宮）を初めて一周する最初の9年間です。大自然の気の巡りを無意識のうちに体感し、あなた特有の気質と生命力の土台が温かい家庭の中でじっくりと育まれた時代です。",
      checkPoint: "【過去の答え合わせ】幼少期に感じた家族の温もりや原風景が、今のあなたの直感力と感性の根底に息づいています。"
    },
    {
      range: "9才〜17才",
      title: "【第2巡・躍動の9年】好奇心の爆発と自我の目覚め",
      theme: "自立心の芽生えと個性的な才能の開花",
      pastDesc: "学校生活や友人関係の中で、自分ならではの得意分野や価値観が形作られていく思春期の9年間です。外の世界からの刺激を貪欲に吸収し、精神的な自立への第一歩を踏み出しました。",
      checkPoint: "【過去の答え合わせ】10代半ば（13〜15才頃）に、その後の生き方に大きな影響を与える趣味・特技や親友との出会いがあったはずです。"
    },
    {
      range: "18才〜26才",
      title: "【第3巡・開拓の9年】社会への挑戦と試行錯誤の助走期",
      theme: "自立と挑戦、数々の試練を通じた自己発見",
      pastDesc: "社会へと飛び出し、理想と現実の狭間で葛藤しながらも自立した大人としての足場を固めた9年間です。挫折や方針転換を経験しながらも、自分だけの強みを研ぎ澄ましていきました。",
      checkPoint: "【過去の答え合わせ】20代前半（21〜23才頃）に、進路の決定や環境の急変など、自立心を試される大きな分岐点を乗り越えています。"
    },
    {
      range: "27才〜35才",
      title: "【第4巡・確立の9年】実力発揮と社会的信用の獲得",
      theme: "スキルの研ぎ澄ましと人生の基盤確立",
      pastDesc: "20代の試行錯誤が確かな成果として実を結び、周囲から一人前のプロフェッショナルとして厚い信頼を寄せられる充実期です。仕事もプライベートも大きく前進し、揺るぎない基盤を確立します。",
      checkPoint: "【過去・現在の照らし合わせ】30才前後に、任される責任が一段と大きくなり、自分の得意分野で確固たる手応えを掴んだはずです。"
    },
    {
      range: "36才〜44才",
      title: "【第5巡・転換の9年】中宮帰還と人生最大の大勝負",
      theme: "中心人物としての飛躍と人生の再定義",
      pastDesc: "本命星が再び生まれの座（中宮）へと回座し、人生の第二のスタートを切る最もダイナミックな9年間です。これまでの経験を総動員して自らの殻を破り、組織や社会の中心人物として大活躍します。",
      checkPoint: "【運命の転換点】36才〜40才にかけて、人生観を刷新するような大きな舞台への抜擢や、新たな挑戦の機会が訪れています。"
    },
    {
      range: "45才〜53才",
      title: "【第6巡・実力の9年】リーダーシップと大いなる実り",
      theme: "組織を導く指導力と社会的影響力の拡大",
      pastDesc: "確固たる地位を築き、多くの人々を牽引するリーダーとして真価を発揮する9年間です。自らの手腕で大きなプロジェクトを成功に導き、社会的・経済的な実りを存分に享受します。",
      checkPoint: "【人生の実り】周囲を育てる喜びを知り、あなたの判断や言葉が多くの人にとっての指針となります。"
    },
    {
      range: "54才〜62才",
      title: "【第7巡・集大成の9年】経験の結実と次世代への継承",
      theme: "人生の総決算と豊かな人徳の伝承",
      pastDesc: "これまでのキャリアと人生の集大成を迎え、培った智慧や人脈を後進に惜しみなく授ける豊かな円熟期です。安定した生活基盤のもと、心からの感謝と尊敬に包まれます。",
      checkPoint: "【円熟の証】肩の力を抜きながらも、要所を締める重鎮として周囲から絶大な信頼を寄せられます。"
    },
    {
      range: "63才以降",
      title: "【第8巡以降・黄金の9年】精神的自由と心穏やかな黄金時代",
      theme: "智慧の分かち合い、悠々自適の第二の人生",
      pastDesc: "世俗のしがらみや義務から完全に解放され、純粋な好奇心や趣味、精神的な探求に生きる最高の自由期です。蒔いてきた徳が光となり、生涯にわたり温かく守られます。",
      checkPoint: "【生涯の祝福】心穏やかな日々に感謝が溢れ、あなたの存在そのものが家族や仲間の大きな心の支えとなります。"
    }
  ];

  return themes.map(s => formatLifeStage(s, currentAge));
}

// 3. 令翠学（12年周期・バイオリズム大運サイクル）
function generateReisuiLifeStages(currentAge: number, reisuiStar: string): AgePeriodLifeStage[] {
  const themes = [
    {
      range: "0才〜11才",
      title: "【第1周期・12年の種蒔き】無垢な受容と生命力の涵養",
      theme: "素直な育ちと家族の温もり、豊かな感性の基礎",
      pastDesc: "令翠学の12運命周期（背信期・令期・精算期・開拓期・生長期・決定期・健康期・人気期・油断期・再開期・経済期・充実期）を人生で初めて一周する期間です。純粋無垢な心であらゆる経験を吸収し、一生の気質の根幹が育まれました。",
      checkPoint: "【幼少の原体験】この時期に親や周囲から注がれた愛情が、あなたの一生の自己肯定感の源泉となっています。"
    },
    {
      range: "12才〜23才",
      title: "【第2周期・12年の開拓】青春の自立と果敢な挑戦",
      theme: "試行錯誤を通じた自己発見と人生の進路決定",
      pastDesc: "自分の意志で進路を選択し、社会へ向けて飛び出す激動の12年間です。思春期の葛藤や挫折を乗り越えながら、自分の芯となる価値観と才能を確立していきました。",
      checkPoint: "【過去の答え合わせ】20才前後に、人生の大きな岐路（進学・就職・大きな出会い）を自らの決断で切り拓いた経験があります。"
    },
    {
      range: "24才〜35才",
      title: "【第3周期・12年の確立】キャリアの土台形成と飛躍",
      theme: "社会での独立独歩、実力と信頼の獲得期",
      pastDesc: "社会の第一線で実力を遺憾なく発揮し、自分ならではのポジションを確立する12年です。仕事での成功体験とともに、パートナーシップや家庭などの基盤が強固に築かれます。",
      checkPoint: "【過去・現在の照らし合わせ】20代後半から30代前半にかけて、キャリアや人生の方向性を決定づける重要な勝負所を経験しています。"
    },
    {
      range: "36才〜47才",
      title: "【第4周期・12年の充実】実力発揮と人生の黄金収穫期",
      theme: "大願成就、最高潮のバイオリズムと大成",
      pastDesc: "令翠学のバイオリズムが最高潮に達する、人生最大の収穫期です。これまでの努力が大きな果実となって実を結び、社会的地位も経済的豊かさもピークを迎えます。",
      checkPoint: "【人生の黄金期】自分の才能を信じて思い切った挑戦をすることで、想像を遥かに超える大成功を掴み取ることができます。"
    },
    {
      range: "48才〜59才",
      title: "【第5周期・12年の円熟】人徳と指導力による大成",
      theme: "後進への継承、安定した基盤と大いなる豊かさ",
      pastDesc: "自らの成功を周囲に分かち合い、組織や後進を育成することに喜びを見出す円熟の12年間です。確固たる信用と人徳に支えられ、心穏やかで豊かな生活基盤を享受します。",
      checkPoint: "【人徳の証】多くの人々から相談を受け、感謝される存在として社会的に重要な役割を果たし続けます。"
    },
    {
      range: "60才〜71才",
      title: "【第6周期・12年の再創造】還暦と新しい人生の謳歌",
      theme: "精神的自由、自由な情熱に生きる第二の青春",
      pastDesc: "還暦を迎え、バイオリズムが新たなスタートラインへと回帰する第二の青春時代です。培った智慧と経験を活かし、真に心惹かれる新しい趣味や活動に没頭することができます。",
      checkPoint: "【第二の人生】しがらみから解き放たれ、自分らしい生き方を謳歌する喜びに満ち溢れます。"
    },
    {
      range: "72才以降",
      title: "【第7周期以降・12年の安泰】生涯の徳の結実と穏やかな日々",
      theme: "心穏やかな安らぎ、感謝と愛に満ちた黄金時代",
      pastDesc: "生涯を通じて蒔いてきた徳の種が、美しい果実となってあなたを生涯温かく守り続けます。家族や仲間に囲まれ、愛と感謝に満ちた心穏やかな日々を過ごします。",
      checkPoint: "【生涯の安泰】あなたの歩んできた軌跡そのものが、次世代にとってのかけがえのない道標となります。"
    }
  ];

  return themes.map(s => formatLifeStage(s, currentAge));
}

// 4. 総合（全体統合ライフステージ）
function generateOverallLifeStages(currentAge: number): AgePeriodLifeStage[] {
  const stagesConfig = [
    {
      range: "0才〜18才",
      title: "【幼少・青年期】感性の芽生えと自己の基礎形成",
      theme: "模索と感受性の育み",
      pastDesc: "家族環境や学校生活の中で、人とは違う独自の感性や強い好奇心を育んだ時代です。繊細さゆえに周囲の顔色を伺ったり、内面で葛藤を抱えることもありましたが、この時期に培った集中力や忍耐力が現在のあなたの揺るぎない土台となっています。",
      checkPoint: "【過去の答え合わせ】10代半ば頃に、人生の価値観を大きく変えるような出会いや、夢中になった趣味・目標があったはずです。"
    },
    {
      range: "19才〜29才",
      title: "【青春・開拓期】社会への挑戦と試行錯誤の修行期",
      theme: "自立と挑戦、数々の試練を通じた自己発見",
      pastDesc: "社会へ出て自分の足で立ち、理想と現実のギャップに悩みながらもがむしゃらに前進した時代です。人間関係の広がりとともに挫折や方向転換も経験しましたが、すべては自分の真の適性と強みを知るための貴重な糧となりました。",
      checkPoint: "【過去の答え合わせ】20代半ば前後に、環境の急激な変化（就職・転職・引っ越し・大きな失恋など）を経験し、自立心が鍛えられました。"
    },
    {
      range: "30才〜44才",
      title: "【壮年・飛躍期】才能の開花と人生の基盤確立",
      theme: "実力の発揮、リーダーシップと社会的責任",
      pastDesc: "これまでの経験とスキルが一つに結びつき、あなたならではの個性と実力が社会で大きく評価される黄金期です。仕事でも家庭でも中心的な役割を担い、多忙を極めながらも確かな手応えと自信を掴み取っていきます。",
      checkPoint: "【過去・現在の照らし合わせ】30代に入ってから自分の役割や目標が明確になり、周囲から頼りにされる場面が一気に増えたはずです。"
    },
    {
      range: "45才〜59才",
      title: "【実年・充実期】経験の結実と次世代への継承",
      theme: "大いなる収穫、指導力と精神的豊かさの追求",
      pastDesc: "社会的地位や経済的な基盤が確固たるものとなり、人生の集大成を迎える時期です。自らの成功だけでなく、後進の育成や周囲への貢献に生きがいを見出し、人徳によって多くの人から慕われる豊かな円熟期を過ごします。",
      checkPoint: "【人生の道標】物事に動じない心の余裕が生まれ、本当に大切な人間関係や生き方が研ぎ澄まされていきます。"
    },
    {
      range: "60才以降",
      title: "【円熟・黄金期】自由と智慧、人生の自由な謳歌",
      theme: "精神的自由、智慧の分かち合いと心穏やかな黄金時代",
      pastDesc: "これまでの重責から解放され、自分自身の純粋な情熱や知的好奇心に生きる最高の自由期です。培った豊かな知恵を周囲に惜しみなく授け、心穏やかで愛に満ちた日々を謳歌することができます。",
      checkPoint: "【未来の希望】これまで蒔いてきた徳の種が、美しい花と実となってあなたを生涯にわたり温かく守り続けます。"
    }
  ];

  return stagesConfig.map(s => formatLifeStage(s, currentAge));
}

// ----------------------------------------------------
// メイン鑑定計算関数
// ----------------------------------------------------
export function calculateFortune(birthdate: string, name: string, gender: string = 'male'): FortuneResult {
  const [y, m, d] = birthdate.split('-').map(Number);
  const nameBase = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const seedBase = y + m + d + nameBase;
  
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const currentAge = currentYear - y;

  const pillars = getPillar(y, m, d);
  const honmeiStar = getHonmeiStar(y, m, d);
  const getsumeiStar = getGetsumeiStar(honmeiStar, m, d);
  const nichimeiStar = getNichimeiStar(y, m, d);
  const keishaInfo = getKeishaGyu(honmeiStar, getsumeiStar);

  // 1. 九星気学の年盤（2025:二黒中宮, 2026:一白中宮, 2027:九紫中宮）
  const nsLastYearData = getYearGyu(honmeiStar, 2); // 2025年
  const nsThisYearData = getYearGyu(honmeiStar, 1); // 2026年
  const nsNextYearData = getYearGyu(honmeiStar, 9); // 2027年

  const nineStarYearFlows = {
    lastYear: {
      year: 2025,
      label: "2025年(去年)",
      starOrStage: `二黒土星中宮盤：【${nsLastYearData.gyuName}】`,
      theme: nsLastYearData.theme,
      score: nsLastYearData.score,
      work: nsLastYearData.work,
      romance: nsLastYearData.romance,
      health: nsLastYearData.health,
      family: nsLastYearData.family,
      money: nsLastYearData.money,
      keyAdvice: nsLastYearData.advice
    },
    thisYear: {
      year: 2026,
      label: "2026年(今年)",
      starOrStage: `一白水星中宮盤：【${nsThisYearData.gyuName}】`,
      theme: nsThisYearData.theme,
      score: nsThisYearData.score,
      work: nsThisYearData.work,
      romance: nsThisYearData.romance,
      health: nsThisYearData.health,
      family: nsThisYearData.family,
      money: nsThisYearData.money,
      keyAdvice: nsThisYearData.advice
    },
    nextYear: {
      year: 2027,
      label: "2027年(来年)",
      starOrStage: `九紫火星中宮盤：【${nsNextYearData.gyuName}】`,
      theme: nsNextYearData.theme,
      score: nsNextYearData.score,
      work: nsNextYearData.work,
      romance: nsNextYearData.romance,
      health: nsNextYearData.health,
      family: nsNextYearData.family,
      money: nsNextYearData.money,
      keyAdvice: nsNextYearData.advice
    }
  };

  // 九星気学の性格・特性マスターデータ
  const NINE_STAR_PROFILES: Record<string, any> = {
    "一白水星": {
      personality: "水のようにどんな器にも形を変えて馴染む柔軟性と、深い思慮深さを持っています。表面上は穏やかで社交的ですが、内面には強い自立心と粘り強さを秘めた『外柔内剛』の人です。",
      strengths: ["卓越した適応能力と柔軟性", "人の痛みが分かる深い共感力", "困難を乗り越える驚異の忍耐強さ", "物事の本質を見抜く鋭い洞察力"],
      weaknesses: ["悩みを一人で抱え込みやすい", "警戒心が強く本音を見せるのに時間がかかる", "時に秘密主義になり孤独に陥りやすい"],
      cautions: "精神的なストレスを内に溜め込みすぎると、冷えや体調不良に直結します。信頼できる人に弱音を吐く勇気を持ちましょう。",
      habits: "問題が起きた時に『私が我慢すれば…』と自分を責めたり、一人で秘密裏に解決しようとする思考癖があります。",
      suitableJobs: ["カウンセラー・心理職", "研究開発・学者", "企画・マーケティング", "執筆・クリエイター", "水産・飲食・癒し産業"],
      suitableJobDetail: "深い専門知識や人の心に寄り添う仕事で類まれなる才能を発揮します。単調な作業よりも、試行錯誤して深掘りできる環境が向いています。",
      communication: "初対面では相手に合わせすぎて疲れやすいため、無理にテンションを上げず、聞き役に徹して誠実な相槌を打つと自然に好かれます。",
      goodAffinity: ["六白金星", "七赤金星", "三碧木星", "四緑木星"],
      affinityDetail: "金星（六白・七赤）はあなたに知恵とエネルギーを与えてくれる最高の支援星。木星（三碧・四緑）はあなたの愛情を受け取って伸ばしてくれる好相性です。"
    },
    "二黒土星": {
      personality: "万物を育てる母なる大地のように、温かく包容力に溢れた人です。派手な自己主張よりも、縁の下の力持ちとして周囲を支え、コツコツと実績を積み上げる誠実さの塊です。",
      strengths: ["誰からも信頼される抜群の堅実さ", "人の育成やサポートにおける天才的才能", "地道な作業をやり抜く粘り強さ", "温和で人を安心させる穏やかな人柄"],
      weaknesses: ["優柔不断で決断に時間がかかりすぎる", "変化を恐れて現状維持に固執しやすい", "不満を溜め込んで突然頑固になる"],
      cautions: "人の世話を焼きすぎて自分のことが後回しになりがちです。たまには自分を最優先に甘やかす時間を作りましょう。",
      habits: "新しい提案を受けた時に、まず『リスクや前例の無さ』から考えてしまい、チャンスを逃しやすい傾向があります。",
      suitableJobs: ["人事・総務・バックオフィス", "教育・保育・指導員", "不動産・農業・土木", "医療・福祉・介護", "伝統産業・職人"],
      suitableJobDetail: "人を育てたり、組織の土台を盤石にする役割で無類の強さを発揮します。急激な成果よりも、長期的に信頼を育てる仕事で大成します。",
      communication: "聞き上手で安心感を与えるため相談されやすい人です。自分の意見を求められた時は、控えめになりすぎず正直な想いを伝えて吉。",
      goodAffinity: ["九紫火星", "六白金星", "七赤金星", "八白土星"],
      affinityDetail: "火星（九紫）はあなたの情熱に火をつけて勇気を与えてくれます。金星（六白・七赤）はあなたの尽力に心から感謝し引き立ててくれます。"
    },
    "三碧木星": {
      personality: "春の雷のように、若々しいエネルギーとバイタリティに満ち溢れたパイオニアです。好奇心旺盛で行動力抜群、ひらめきを即座に行動に移すスピード感が最大の魅力です。",
      strengths: ["時代の先を読む鋭い直感と発想力", "何事にも恐れず飛び込む抜群の行動力", "明るく前向きで周囲を元気にするエネルギー", "素直で嘘がつけない裏表のなさ"],
      weaknesses: ["熱しやすく冷めやすい飽きっぽさ", "言葉がストレートすぎて悪気なく人を傷つける", "詰めが甘く後始末が苦手"],
      cautions: "思いついたら即行動する長所がある反面、早合点や失言に注意。発言する前に『3秒置く』習慣で人間関係のトラブルを未然に防げます。",
      habits: "計画を最後までやり切る前に、新しい面白そうなことに目移りしてしまう思考パターンがあります。",
      suitableJobs: ["マスコミ・アナウンサー・司会", "IT・WEB・最先端テクノロジー", "スタートアップ・起業家", "営業・イベントプロデュース", "音楽・音響・エンタメ"],
      suitableJobDetail: "スピード感があり、常に新しいトレンドを追いかける刺激的な環境で輝きます。古い慣習に縛られた職場では窒息してしまいます。",
      communication: "楽しい話題で場を盛り上げる天才です。ただし、人の話を最後まで遮らずに聞く意識を持つと、さらに信望を集めます。",
      goodAffinity: ["一白水星", "九紫火星", "四緑木星"],
      affinityDetail: "水星（一白）はあなたのアイデアに冷静な知恵と潤いを与えてくれます。火星（九紫）はあなたの情熱をさらに大きく燃え上がらせてくれます。"
    },
    "四緑木星": {
      personality: "初夏を渡る爽やかな風のように、人を惹きつける天性の社交性と調和力を持っています。人当たりが極めて良く、どこに行っても愛され、信用を自然と勝ち取れる徳の人です。",
      strengths: ["誰とでも円満に打ち解ける卓越した対人能力", "場の空気を和ませる優しさと気配り", "柔軟な思考と情報収集のアンテナ", "信用を重んじる誠実な生き方"],
      weaknesses: ["八方美人になりすぎて決断がブレる", "他人の意見に流されやすく自分の軸を見失う", "迷いすぎて絶好のタイミングを逃す"],
      cautions: "誰からも好かれようとして板挟みになり、疲弊することがあります。『すべての人に良い顔はできない』と割り切る勇気が運気を開きます。",
      habits: "頼まれると嫌と言えず、自分の許容量を超えた仕事や約束を引き受けてしまう癖があります。",
      suitableJobs: ["営業・渉外・広報", "旅行・観光・貿易・航空", "通信・メディア・出版", "ブライダル・接客・カウンセラー", "流通・仲介ビジネス"],
      suitableJobDetail: "人と人を繋ぐ架け橋となる仕事や、遠方・海外と関わる仕事で大活躍します。人脈そのものがあなたの最大の武器となります。",
      communication: "自然な気遣いで相手を心地よくさせる名人です。自分の希望を伝える時も、角を立てずに柔らかく伝えることができます。",
      goodAffinity: ["一白水星", "九紫火星", "三碧木星"],
      affinityDetail: "水星（一白）からは深い安心感と愛をもらえ、火星（九紫）とは華やかで刺激的な高め合いの関係を築けます。"
    },
    "五黄土星": {
      personality: "大自然の中心で万物を支配するマグマのような圧倒的な存在感と統率力を持っています。困難に直面するほど本領を発揮し、どん底からでも自力で這い上がる最強の不屈の魂です。",
      strengths: ["圧倒的なリーダーシップとカリスマ性", "何事にも動じない度胸と不屈の精神力", "情に厚く仲間や部下を決して見捨てない親分肌", "ゼロから有を生み出す強烈な突破力"],
      weaknesses: ["自己主張が強すぎてワンマンになりやすい", "白黒をはっきりつけたがり妥協が苦手", "プライドが高く人に頭を下げるのが苦手"],
      cautions: "自分の正しさを押し通そうとすると周囲と衝突します。『負けるが勝ち』の精神と、他者への寛容さを持つことで真の帝王となります。",
      habits: "物事を『敵か味方か』『成功か失敗か』の二極化で捉え、自分を追い込みやすい傾向があります。",
      suitableJobs: ["会社経営者・政治家・事業家", "リーダー・組織のトップ", "再生事業・事業承継・コンサル", "不動産・建設・大規模開発", "警察・消防・危機管理"],
      suitableJobDetail: "誰かの指示に従うポジションよりも、全体を指揮し責任を背負う立場で真価を発揮します。難易度が高いプロジェクトほど燃えます。",
      communication: "頼もしさで人を惹きつけます。部下や後輩の意見にじっくり耳を傾け、感謝を言葉にすることで絶対的な忠誠と信頼を得られます。",
      goodAffinity: ["九紫火星", "六白金星", "七赤金星", "二黒土星", "八白土星"],
      affinityDetail: "火星（九紫）はあなたのカリスマ性を照らし、金星（六白・七赤）はあなたの力強いリーダーシップを喜んで支えてくれます。"
    },
    "六白金星": {
      personality: "磨き抜かれた白金のように気品高く、高い理想と誇りを持って突き進む生まれながらの指導者です。責任感が非常に強く、自分に厳しくストイックに完璧を追求します。",
      strengths: ["高潔な倫理観と揺るぎない正義感", "物事を完成形まで持っていく圧倒的な遂行力", "決断力に優れ大きな責任を背負える器", "神仏や目に見えない力に守られる強運"],
      weaknesses: ["自分にも他人にも厳しすぎて息が詰まる", "融通が利かず頑固になりやすい", "甘えるのが下手で孤立しやすい"],
      cautions: "正論を振りかざすと人を追い詰めてしまいます。時には『まあいいか』と他人の不完全さを許す大らかさが人望を高めます。",
      habits: "弱みを見せることを恥と感じ、限界まで一人で重圧を抱え込んでしまうストイックすぎる癖があります。",
      suitableJobs: ["経営層・エグゼクティブ・役員", "金融・銀行・投資・証券", "法律家・裁判官・公務員", "精密機械・航空・自動車・金属", "独立系コンサルタント"],
      suitableJobDetail: "大きな組織を動かすポジションや、高度な専門知識と責任を伴う分野でトップに君臨します。妥協のない仕事ぶりが絶賛されます。",
      communication: "礼儀正しく誠実ですが、威圧感を与えないよう笑顔を意識して。相手の些細なミスも笑って許す姿勢が人気を呼びます。",
      goodAffinity: ["二黒土星", "五黄土星", "八白土星", "一白水星"],
      affinityDetail: "土星（二黒・五黄・八白）はあなたを惜しみなく支えてくれる大地。水星（一白）へはあなたの知性を注ぎ込み深い絆を築けます。"
    },
    "七赤金星": {
      personality: "人々が集まる実りの秋の宴のように、愛嬌と話術に長け、その場をパッと明るくする天性の人気者です。人生を楽しく美味しく生きる知恵を持った幸運の星です。",
      strengths: ["人を魅了する卓越したトーク力と機転", "豊かなユーモアと人を喜ばせるエンタメ力", "金運を引き寄せる天性の豊かさのセンス", "直感的に美味しいものや良いものを見抜く鑑識眼"],
      weaknesses: ["軽はずみな失言やおしゃべりで失敗しやすい", "見栄っ張りで派手な出費になりがち", "物事を途中で投げ出すツメの甘さ"],
      cautions: "『口は災いの元』に最も注意すべき星です。人の噂話や愚痴に同調せず、相手を褒める言葉に徹することで金運と人脈が跳ね上がります。",
      habits: "気分が乗らないと後回しにしたり、言い訳でその場を乗り切ろうとする癖があります。",
      suitableJobs: ["飲食・カフェ・レストラン・食品", "タレント・アナウンサー・声優", "美容・ファッション・ジュエリー", "セールス・インフルエンサー", "金融・資産運用・接客"],
      suitableJobDetail: "人と会話する仕事や、食・美・楽しさを届ける分野で大成功します。あなたの笑顔そのものが最大のセールスポイントです。",
      communication: "場を和ませる天才です。人の話のオチを奪わず、相手を気持ちよく喋らせてあげる聞き上手を意識すると無敵です。",
      goodAffinity: ["二黒土星", "五黄土星", "八白土星", "一白水星"],
      affinityDetail: "土星（二黒・五黄・八白）からは溢れる愛情と物質的支援を受け、水星（一白）とは知的で楽しい対話が弾みます。"
    },
    "八白土星": {
      personality: "どっしりとそびえ立つ高山のように、高い志と不屈の粘り強さを持った大器晩成の人です。物事を根本から改革する力を持ち、困難な山も一歩ずつ確実に登りつめます。",
      strengths: ["一度決めたら絶対に諦めない驚異の継続力", "現状の停滞を打破する大胆な改革精神", "冷静沈着でブレない強固な意志", "家族や身内を命がけで守る深い情義"],
      weaknesses: ["頑固で一度心を閉ざすと融通が利かない", "人見知りで最初は近寄りがたいオーラを出す", "急激な変化を起こして周囲を振り回す"],
      cautions: "山が高ければ高いほど谷も深くなります。独りよがりにならず、周囲との対話と協調を大切にすることで真の天下を取れます。",
      habits: "納得いかないことがあると無言でシャットアウトし、相手を寄せ付けなくなる思考パターンがあります。",
      suitableJobs: ["不動産・建築・都市開発・ホテル", "事業承継・組織改革コンサルタント", "金融・ファンドマネージャー", "伝統芸能・宗教・研究職", "自営業・後継ぎビジネス"],
      suitableJobDetail: "時間をかけて大きな資産や事業を築く分野、あるいは停滞した組織を劇的に立て直す役割で圧倒的な成果を出します。",
      communication: "口数は少なくても一言一言に重みがあります。親しい人には笑顔と感謝を意識して見せることで、深い尊敬を集めます。",
      goodAffinity: ["九紫火星", "六白金星", "七赤金星", "二黒土星"],
      affinityDetail: "火星（九紫）はあなたの志を燃え上がらせてくれ、金星（六白・七赤）はあなたの頑固さを和らげて成果に変えてくれます。"
    },
    "九紫火星": {
      personality: "太陽や燃え盛る炎のように、華やかで情熱的、鋭い直感と知性を兼ね備えた天才肌です。美意識が極めて高く、物事の先を見通す先見の明で時代をリードします。",
      strengths: ["一瞬で本質を見抜く天才的な直感力", "人の目を釘付けにする華やかな存在感と美的センス", "知的好奇心が旺盛で学びを吸収するスピード", "情熱的で人を巻き込む熱量"],
      weaknesses: ["熱しやすく冷めやすい極端な性格", "プライドが高く批判されると激怒しやすい", "感情の起伏が激しく喜怒哀楽が激しい"],
      cautions: "火は燃え上がるのも早いですが、燃え尽きるのも早いです。一時の感情で人間関係を断ち切らず、長期的な視点を保つことが開運の鍵です。",
      habits: "白黒を即座につけたがり、グレーゾーンを許容できない短気な思考癖があります。",
      suitableJobs: ["デザイナー・クリエイター・芸術家", "IT・AI・先端科学・研究者", "美容・コスメ・モデル・アパレル", "法律家・学者・ジャーナリスト", "ブランディング・プロデューサー"],
      suitableJobDetail: "美意識、知性、直感、最先端トレンドが活きる分野で唯一無二の光を放ちます。枠にはめられたルーティン業務には耐えられません。",
      communication: "知的で刺激的な会話を好みます。相手の欠点を鋭く指摘しすぎず、温かい言葉で包み込む大人の余裕を持つとカリスマ性が倍増します。",
      goodAffinity: ["三碧木星", "四緑木星", "二黒土星", "八白土星"],
      affinityDetail: "木星（三碧・四緑）はあなたという炎に絶え間なく薪をくべてくれる最高のパートナー。土星（二黒・八白）へは情熱を分け与えられます。"
    }
  };

  const nsProfile = NINE_STAR_PROFILES[honmeiStar] || NINE_STAR_PROFILES["一白水星"];

  const nineStarLifeStages = generateNineStarLifeStages(currentAge, honmeiStar);

  const nineStarDetail: NineStarNatureDetail = {
    star: honmeiStar,
    honmeiStar,
    getsumeiStar,
    nichimeiStar,
    keisha: keishaInfo.name,
    keishaMeaning: keishaInfo.meaning,
    personality: nsProfile.personality,
    strengths: nsProfile.strengths,
    weaknesses: nsProfile.weaknesses,
    cautions: nsProfile.cautions,
    habits: nsProfile.habits,
    suitableJobs: nsProfile.suitableJobs,
    suitableJobDetail: nsProfile.suitableJobDetail,
    communication: nsProfile.communication,
    goodAffinity: nsProfile.goodAffinity,
    affinityDetail: nsProfile.affinityDetail,
    yearFlows: nineStarYearFlows,
    lifeStages: nineStarLifeStages,
    explanation: `${name}さんの九星気学の本命星は「${honmeiStar}」、月命星は「${getsumeiStar}」、日命星は「${nichimeiStar}」です。\nさらに深層心理と潜在能力を示す傾斜宮は「${keishaInfo.name}」に位置しています。\n外向きの性格（本命星）では${honmeiStar}特有の魅力が輝き、内面の精神（月命星・傾斜宮）では${keishaInfo.meaning}が強く働いています。`
  };

  // ----------------------------------------------------
  // 2. 四柱推命 (FourPillars)
  // ----------------------------------------------------
  const dayStem = pillars.day.charAt(0);
  const STEM_ELEMENTS: Record<string, { element: string; nature: string; desc: string }> = {
    "甲": { element: "木の陽", nature: "大樹・森林", desc: "大地にまっすぐ根を張り、天空を目指して誇り高く伸びる大樹。信念を曲げず、リーダーシップと正義感に溢れる性格です。" },
    "乙": { element: "木の陰", nature: "草花・蔦", desc: "可憐に咲き誇り、踏まれても立ち上がる柔軟な草花。協調性に富み、人を癒やしながらしなやかに生き抜く強さがあります。" },
    "丙": { element: "火の陽", nature: "太陽・光明", desc: "世界を公平に照らす暖かな太陽。情熱的で明るく、その場にいるだけで人々を元気づける陽気なカリスマです。" },
    "丁": { element: "火の陰", nature: "灯火・月光", desc: "静かに闇を照らす温かい灯火。繊細で思慮深く、内面に熱い信念と鋭い観察眼を秘めた情熱家です。" },
    "戊": { element: "土の陽", nature: "山岳・大地", desc: "どっしりとそびえ立つ雄大な山岳。包容力と落ち着きがあり、多くの人を引き寄せる安心感があります。" },
    "己": { element: "土の陰", nature: "田畑・肥沃な土", desc: "作物を育てる肥沃な田畑。多才で学習能力が高く、周囲を細やかにサポートし育成する能力に長けています。" },
    "庚": { element: "金の陽", nature: "剛鉄・刀剣", desc: "鍛錬によって切れ味を増す剛鉄や刀剣。決断力と行動力に優れ、困難を切り拓く突破力を持っています。" },
    "辛": { element: "金の陰", nature: "宝石・貴金属", desc: "磨かれるほどに気品ある輝きを放つ宝石。美意識とプライドが高く、繊細で独特のオーラを放ちます。" },
    "壬": { element: "水の陽", nature: "大河・大海", desc: "どこまでも広がる自由な大海原。スケールが大きく自由を愛し、知恵と臨機応変な柔軟性で世界を旅します。" },
    "癸": { element: "水の陰", nature: "雨露・清流", desc: "万物を静かに潤す恵みの雨露。純粋で奉仕の精神に富み、忍耐強く物事を成し遂げる清らかな心の持ち主です。" }
  };
  const stemInfo = STEM_ELEMENTS[dayStem] || STEM_ELEMENTS["甲"];

  const twelveFate = getTwelveFate(dayStem, pillars.day.charAt(1));
  const centerStar = getCenterStar(dayStem, pillars.month.charAt(1));

  const fpYearFlows = {
    lastYear: {
      year: 2025,
      label: "2025年(去年)",
      starOrStage: "流年：乙巳（偏官・沐浴の巡り）",
      theme: "環境の変化と行動力の年。試行錯誤を通じて新たな基盤が芽生えた時期",
      score: 72,
      work: "突発的な課題や新しい役割を任され、多忙を極めながらも実力を証明できた年。",
      romance: "ドラマチックな出会いや感情の揺れ動きを経験。お互いの本音を知る好機でした。",
      health: "首・肩の凝りや自律神経の乱れに注意が必要だった時期。睡眠の質が鍵でした。",
      family: "家族間での話し合いや役割分担の見直しが行われ、絆が再確認されました。",
      money: "自己投資や交際費での支出は多かったものの、将来への有益な種蒔きとなりました。",
      keyAdvice: "去年の挑戦で蒔いた種が、今年の大きな収穫の土台になっています。"
    },
    thisYear: {
      year: 2026,
      label: "2026年(今年)",
      starOrStage: "流年：丙午（正官・建禄の巡り）",
      theme: "社会的信用と成果の年。あなたの誠実な努力が公に認められる飛躍の時期",
      score: 92,
      work: "昇進、責任ある地位への抜擢、独立のチャンス。実力が正当に評価され大きな成果を結実します。",
      romance: "誠実で将来を見据えたパートナーシップが急速に進展。結婚への決断にも最適な年。",
      health: "エネルギーに満ち溢れますが、燃え尽き症候群に注意。定期的な休養日の確保を。",
      family: "家庭内が誇らしい喜びに満たされます。家族からの心強い応援を受けられます。",
      money: "本業での収入アップや正当な報酬の拡大。資産を安定的に増やす計画を立てると吉。",
      keyAdvice: "恐れずに責任を引き受けてください。今の決断が向こう10年の基盤を決定づけます。"
    },
    nextYear: {
      year: 2027,
      label: "2027年(来年)",
      starOrStage: "流年：丁未（偏印・冠帯の巡り）",
      theme: "知性と創造性の年。新しい学びやライフスタイルの刷新に適した発展期",
      score: 83,
      work: "独自のアイデアやクリエイティブな提案が大ヒット。新分野の研究や資格取得も大吉。",
      romance: "精神的な深いつながりを感じられる年。共通の趣味や学びを通じて愛が深まります。",
      health: "目の疲れやメンタルのケアを意識。自然と触れ合う旅行が最高の特効薬になります。",
      family: "家族旅行やライフスタイルの変化（住まいの模様替えなど）で心地よい運気を導入。",
      money: "知恵やスキルへの投資が将来大きなリターンを生みます。無駄な固定費の削減を。",
      keyAdvice: "これまでの常識にとらわれず、新しい発想をどんどん生活に取り入れてください。"
    }
  };

  const fourPillarsDetail: FourPillarsNatureDetail = {
    pillars,
    dayStem,
    dayStemElement: stemInfo.element,
    dayStemNature: stemInfo.nature,
    centerStar,
    twelveFate,
    personality: `あなたの魂の本質を示す日干は「${dayStem}（${stemInfo.nature}）」です。${stemInfo.desc}\nさらに中心星には「${centerStar}」、十二運星には「${twelveFate}」を宿しています。自分の芯をしっかり持ちながら、周囲との調和を大切にして着実に成功を掴み取る命式です。`,
    strengths: [
      `${stemInfo.nature}のような芯の強さと独立心`,
      `中心星「${centerStar}」がもたらす高い専門性と遂行力`,
      `十二運星「${twelveFate}」の持つ着実な前進力と人徳`,
      `どんな逆境でも自ら道を切り拓く強い生命力`
    ],
    weaknesses: [
      "他人に弱みを見せられず一人で抱え込みがち",
      "自分の信じた正しさに固執して頑固になる一面",
      "責任感が強すぎて限界を超えて頑張りすぎてしまう"
    ],
    cautions: "ストイックになりすぎず、たまには周囲に甘えたり任せたりする『抜け感』を持つことで、より大きな人望が集まります。",
    habits: "プレッシャーがかかると無意識に感情を押し殺し、論理だけで物事を解決しようとする傾向があります。",
    suitableJobs: [
      "専門職・スペシャリスト",
      "リーダー・マネジメント層",
      "企画・事業プロデュース",
      "クリエイティブ・開発・研究"
    ],
    suitableJobDetail: "裁量権が大きく、自分の信じる美学や専門性を発揮できる環境で無類の強さを発揮します。自立した働き方が成功への近道です。",
    communication: "誠実で信頼できる人柄が最大の魅力。言葉数は少なくても、行動で示す優しさが周囲から深く感謝されます。",
    goodAffinity: ["干合となる相手", "三合木局・金局の相手", "支合の相手"],
    affinityDetail: "あなたの不足している五行を補ってくれる相手や、同じ志を持って並走してくれる自立したパートナーと最高の関係を築けます。",
    yearFlows: fpYearFlows,
    lifeStages: generateFourPillarsLifeStages(y, m, d, currentAge, gender),
    explanation: `${name}さんの四柱推命は、日干「${dayStem}」を中心とした堂々たる命式です。\n中心星「${centerStar}」と十二運「${twelveFate}」が調和し、年を重ねるごとに魅力と実力が増していく大器晩成の気品を漂わせています。`
  };

  // ----------------------------------------------------
  // 3. 令翠学 (Reisui)
  // ----------------------------------------------------
  const reisuiInfo = getReisuiStar(y, m, d);
  const reisuiStar = reisuiInfo.star;
  const reisuiSub = reisuiInfo.subStar;
  const yinYang = reisuiInfo.yinYang;

  const rLastYearStage = getReisuiYearCycle(reisuiInfo.reiBranch, 2025);
  const rThisYearStage = getReisuiYearCycle(reisuiInfo.reiBranch, 2026);
  const rNextYearStage = getReisuiYearCycle(reisuiInfo.reiBranch, 2027);

  const getCycleFlowContent = (cycle: typeof REISUI_12_CYCLES[0]) => {
    switch (cycle.name) {
      case "開拓":
        return {
          work: "新しいプロジェクトの立ち上げ、起業・独立、新天地への転職に絶好の好機！蒔いた種が向こう10年の実りとなります。",
          romance: "新しい出会いや関係の進展が期待できる春の幕開け。過去を断ち切り、まっさらな心で愛を受け入れましょう。",
          health: "エネルギーが湧き上がり意欲満点。新しいスポーツや健康的な生活習慣をスタートさせるのに最適です。",
          family: "新しい生活環境への移行や模様替え吉。明るい希望を共有することで家族の結束が強まります。",
          money: "将来の可能性を広げるための前向きな自己投資が大吉。目先の損得より長期的な成長にお金を使いましょう。",
          advice: "過去のしがらみや前例にとらわれず、直感のままに新しい一歩を踏み出してください！"
        };
      case "生長":
        return {
          work: "蒔いた種が急速に芽を出し、成果が目に見えて現れ始める成長期。周囲からの協力も得て勢いが加速します。",
          romance: "深まる信頼関係の中で、具体的な将来の話（同棲・婚約など）がトントン拍子に進展します。",
          health: "フットワーク軽く活動できる好調期。ただし忙しさにかまけて無理を重ねないよう適度な休養を。",
          family: "家族でのレジャーや旅行で絆が深まる年。嬉しいニュースや祝賀行事に恵まれます。",
          money: "手応えのある収入増や新事業の立ち上がりに伴い、経済的な手応えを感じられる年です。",
          advice: "急激な成長を恐れず、自信を持ってチャンスの波に飛び乗ってください。"
        };
      case "精算":
        return {
          work: "冬の総決算。無理な事業拡大は避け、不採算な業務の見直しや身の回りの整理整頓に徹して吉。",
          romance: "曖昧な関係や我慢を強いられる関係に自然と結論が出る時。心のデトックスを最優先に。",
          health: "冷えや慢性疲労に注意が必要な年。無理をせず、温泉や質の高い睡眠で心身を休めてください。",
          family: "身内への感謝を伝え、家族の役割分担を再構築する好機。無理な衝突は避けて穏やかに。",
          money: "固定費の見直しや無駄な出費のカットなど、守りの金運を固めて次の春に備えましょう。",
          advice: "手放すことは失うことではありません。次の春に新しい幸福を掴むための大切な準備です。"
        };
      default:
        return {
          work: `${cycle.name}期のバイオリズムに寄り添い、状況に応じた柔軟な舵取りで着実な成果を築きましょう。`,
          romance: "自然体のコミュニケーションを心がけ、互いのリズムを尊重することで絆が深まります。",
          health: "季節の変わり目の体調変化に気を配り、規則正しい生活習慣を維持しましょう。",
          family: "家族との温かい対話を大切にすることで、家庭全体に安心感が広がります。",
          money: "収支のバランスを保ち、堅実な資産管理を心がけることで安定した運気を維持できます。",
          advice: `${cycle.name}期の持つ運命の波を信じ、無理のないペースで歩みを進めてください。`
        };
    }
  };

  const rLastContent = getCycleFlowContent(rLastYearStage);
  const rThisContent = getCycleFlowContent(rThisYearStage);
  const rNextContent = getCycleFlowContent(rNextYearStage);

  const reisuiYearFlows = {
    lastYear: {
      year: 2025,
      label: "2025年(去年)",
      starOrStage: `令翠学運命周期：${rLastYearStage.title}`,
      theme: rLastYearStage.theme,
      score: rLastYearStage.score,
      work: rLastContent.work,
      romance: rLastContent.romance,
      health: rLastContent.health,
      family: rLastContent.family,
      money: rLastContent.money,
      keyAdvice: rLastContent.advice
    },
    thisYear: {
      year: 2026,
      label: "2026年(今年)",
      starOrStage: `令翠学運命周期：${rThisYearStage.title}`,
      theme: rThisYearStage.theme,
      score: rThisYearStage.score,
      work: rThisContent.work,
      romance: rThisContent.romance,
      health: rThisContent.health,
      family: rThisContent.family,
      money: rThisContent.money,
      keyAdvice: rThisContent.advice
    },
    nextYear: {
      year: 2027,
      label: "2027年(来年)",
      starOrStage: `令翠学運命周期：${rNextYearStage.title}`,
      theme: rNextYearStage.theme,
      score: rNextYearStage.score,
      work: rNextContent.work,
      romance: rNextContent.romance,
      health: rNextContent.health,
      family: rNextContent.family,
      money: rNextContent.money,
      keyAdvice: rNextContent.advice
    }
  };

  // 令翠学12宿星マスタープロファイル（珀龍令翠・令翠学公式体系に準拠）
  const REISUI_STAR_PROFILES: Record<string, any> = {
    "月星": {
      personality: "「愛することを学び、慈愛ある心を持つことこそが人の生きる道である」という精神を宿す、博愛と調和の星です。他者の喜びや痛みに深く寄り添い、無償の愛と献身を注ぐ心のオアシスのような存在です。他人の相談には親身に的確な助言ができる一方、自分のことになると優柔不断になりやすい純粋な優しさを持っています。",
      strengths: [
        "他者の痛みに寄り添い包み込む深い慈愛と共感力",
        "見返りを求めず周囲を支える無償の献身性",
        "人の隠れた良さや才能を直感で見抜く慧眼",
        "どんな場にも温かな安心と調和をもたらす穏やかな人徳"
      ],
      weaknesses: [
        "頼まれごとを断れず自分を後回しにする自己犠牲",
        "他人の悩みやトラブルを背負いすぎて心身が疲弊する",
        "自分の進路や選択になると迷いやすく優柔不断になる"
      ],
      cautions: "『他者の人生』と『自分の人生』に健全な境界線を引きましょう。時には毅然と『NO』と断る勇気を持つことが、あなたの気品と運気を守る最大の鍵となります。",
      habits: "困っている人を見ると放っておけず、自分の予定や体調を犠牲にしてでも手を差し伸べてしまう思考パターンがあります。",
      suitableJobs: [
        "カウンセラー・心理職・セラピスト",
        "人事・キャリアアドバイザー・相談支援",
        "医療・看護・福祉・介護ケア",
        "教育・保育・子育て支援・指導員",
        "コミュニティ運営・NPO・ホスピタリティ事業"
      ],
      suitableJobDetail: "人と直接心を通わせ、誰かの支えや安心となる分野で無類の強さを発揮します。数字や効率だけを追う環境よりも、温かい信頼関係が循環する環境で大成します。",
      communication: "相手の話を遮らず最後まで温かく聴く天性の聞き上手です。自分の本音や悩みも、信頼できるパートナーに定期的に打ち明けて心を開放しましょう。",
      goodAffinity: ["土星", "天令星", "魚令星", "木星"],
      affinityDetail: "対照星である土星（天令星）はあなたの迷いをどっしりと支えて形にしてくれます。同じ月令星の魚令星とは以心伝心で理解し合えます。"
    },
    "魚令星": {
      personality: "人からものを頼まれると断れず、困っている人を放っておけない抜群の面倒見の良さを持つ情の深い星です。人情味に溢れ、誰に対しても親身に手を差し伸べる温かさを持っています。豊かな感受性と繊細な気配りで、周囲の人の心の機微を敏感に察知して癒やします。",
      strengths: [
        "困っている人を決して見捨てない抜群の面倒見の良さ",
        "人の心の機微を敏感に察知する繊細な気配りと優しさ",
        "誰からも愛される純粋で嘘のない温かい人柄",
        "情に厚く、一度結んだ絆を大切にし続ける誠実さ"
      ],
      weaknesses: [
        "お人好しすぎて都合よく利用されやすい",
        "相手の感情の波やトラブルに巻き込まれやすい",
        "情に流されて現実的な損得やルールを後回しにしがち"
      ],
      cautions: "相手の自立のためにも、時には手を出さずに温かく見守る距離感を保ちましょう。情と規律のバランスが運気を高めます。",
      habits: "頼まれるとキャパシティを超えていても『大丈夫』と引き受けてしまう癖があります。",
      suitableJobs: [
        "ソーシャルワーカー・相談員・福祉指導",
        "保育士・教育・学童支援",
        "カスタマーサクセス・コンシェルジュ",
        "クリエイティブ・イラスト・ハンドメイド",
        "アロマ・リラクゼーション・ヒーリング"
      ],
      suitableJobDetail: "人の役に立っている実感がダイレクトに得られる職種や、細やかな愛情・気配りを表現できるアットホームな職場で真価を発揮します。",
      communication: "理屈よりも心と心の触れ合いを重視します。感謝の気持ちを素直に伝え合うことで、深い絆を育みます。",
      goodAffinity: ["月星", "土星", "天令星"],
      affinityDetail: "月星とは深い魂の共鳴が起こり、土星からは現実的な安心感と守りを与えられます。"
    },
    "火星": {
      personality: "クールかつ知性的で、極めて忍耐強い芯の強さを持つ星です。物事を感情に流されず冷静に分析する緻密な思考能力を備え、一度引き受けた責任は何があっても最後までやり遂げる不屈の気概を持っています。一見控えめで静かに見えますが、内面には確固たる信念を秘めています。",
      strengths: [
        "感情に左右されないクールで客観的な大人の判断力",
        "物事の構造や本質を筋道立てて捉える緻密な分析力",
        "逆境や困難にも決して音を上げない不屈の忍耐力",
        "任された重責を完璧に全うする強い責任感と誠実さ"
      ],
      weaknesses: [
        "感情を表に出さないため近寄りがたく冷徹に見られがち",
        "慎重に考えすぎて即断即決のチャンスを逃すことがある",
        "人に頼ることが苦手で、一人で責任を抱え込んでしまう"
      ],
      cautions: "冷静沈着さは大きな武器ですが、時には素直な感情や笑顔を見せることで周囲との距離が縮まります。一人で抱え込まず仲間を信頼しましょう。",
      habits: "問題が起きた時、周囲に相談せず一人で黙々と背負い込んで解決しようとする傾向があります。",
      suitableJobs: [
        "経営企画・戦略コンサルタント・リサーチ",
        "法務・財務・会計・公認会計士・税理士",
        "研究開発・システムエンジニア・データサイエンティスト",
        "品質管理・プロジェクトマネージャー",
        "専門技術職・学術研究・アナリスト"
      ],
      suitableJobDetail: "緻密な論理的思考や高度な専門知識、長期的な忍耐力が求められる知的な分野で圧倒的な実績を築きます。",
      communication: "言葉数は控えめですが、発言の一つひとつに確固たる根拠と重みがあります。温かい一言を添えると信頼がさらに深まります。",
      goodAffinity: ["水星", "冥令星", "氷令星"],
      affinityDetail: "対照星の水星はあなたの知性に明るい突破力を吹き込み、同じ火令星の冥令星とは戦略面で抜群の補完関係を築けます。"
    },
    "冥令星": {
      personality: "内向性と外向性の二面性を持ち合わせ、状況や相手に応じて自らを自在に使い分けることができる知性派です。物事の本質を深く探求する集中力と、社交の場で見せるスマートな柔軟性を併せ持ちます。感情のコントロールに長け、複雑な利害関係の中でも冷静に立ち回る戦略家です。",
      strengths: [
        "相手や環境に合わせて柔軟に振る舞いを変えられる高度な適応力",
        "表面的な現象に惑わされず核心を見抜く鋭い洞察力",
        "興味を持った分野をどこまでも深掘りする驚異の集中力",
        "感情を巧みにコントロールして成果を導くセルフマネジメント力"
      ],
      weaknesses: [
        "本心が外から見えにくく秘密主義だと誤解されやすい",
        "感情を内に抑え込みすぎてストレスを一人で溜めがち",
        "一度心を閉ざすと頑固になり妥協を許さない一面がある"
      ],
      cautions: "すべてを一人で抱え込まず、心から信頼できる特定のパートナーには素の弱みや本音を分かち合う場を持ちましょう。",
      habits: "相手の本音を観察するあまり、自分の意見を後出しにして慎重になりすぎる傾向があります。",
      suitableJobs: [
        "リサーチ・市場調査・アナリスト",
        "戦略企画・渉外交渉・ブランド戦略",
        "編集者・ライター・コンテンツプロデューサー",
        "専門技術スペシャリスト・開発設計",
        "人事評価・カウンセリング・心理分析"
      ],
      suitableJobDetail: "多角的な視点や洞察力、専門的な深掘りが求められるポジションで唯一無二の価値を発揮します。",
      communication: "相手の懐にスッと入るスマートな会話術を持ちます。親しい相手には飾らない素顔を見せると深い絆が育まれます。",
      goodAffinity: ["火星", "水星", "木星"],
      affinityDetail: "火星の揺るぎない知性とタッグを組むことで、理論と実践が完璧に噛み合った強力な成果を生み出せます。"
    },
    "金星": {
      personality: "朝一番の新鮮な空気のようにフレッシュで若々しく、邪気のない爽やかな気質の持ち主です。流行や美に対する感度が抜群で、新しい世界や未知のカルチャーに恐れず飛び込んでいく天性の開拓力を持っています。人懐っこく明るいオーラで、周囲に新鮮な風を吹き込みます。",
      strengths: [
        "場を一瞬で明るくするフレッシュで爽やかな清潔感",
        "時代のトレンドや美の息吹を先取りする高感度なセンス",
        "未知の環境や新しい挑戦に軽やかに飛び込む行動力",
        "邪気がなく素直で、誰からも自然と可愛がられる愛され力"
      ],
      weaknesses: [
        "好奇心が旺盛すぎて目移りし、飽きっぽい一面がある",
        "思いつきや衝動で動き、最後までやり遂げる持続力に課題",
        "見栄を張ったり直感的な出費で浪費しやすい"
      ],
      cautions: "始めたことを形にするまで粘り強く続ける習慣を持ちましょう。あなたの爽やかな開拓力に『継続性』が加われば無敵です。",
      habits: "気分が乗っている時は超高速で動く反面、興味を失うと途端に後回しにしてしまう癖があります。",
      suitableJobs: [
        "広報・PR・ブランドマーケティング",
        "ファッション・アパレル・コスメ・デザイン",
        "イベントプロデューサー・エンタメ・メディア",
        "新規事業立ち上げ・トレンド発信・インフルエンサー",
        "ブライダル・スタイリスト・ライフスタイル提案"
      ],
      suitableJobDetail: "人と接し、楽しさや最新のトレンドを発信する華やかな舞台で天賦の才を最大限に発揮します。",
      communication: "快活で誰とでも即座に打ち解ける天才的な社交性を持ちます。人の話を腰を折らずに聞く姿勢を意識するとさらに人望が高まります。",
      goodAffinity: ["木星", "小令星", "土星"],
      affinityDetail: "対照星の木星はあなたの軽やかさに重厚な安定感を与え、長期的な成功を確固たるものにしてくれます。"
    },
    "小令星": {
      personality: "夜空に光り輝く星のように華やかで、表面はざっくばらんで陽気、花のような明るさで人を和ませる魅力の星です。温和で気さくな人柄で、殺伐とした空気も一瞬で和やかに変えてしまう天性のムードメーカーです。細やかな気配りと愛嬌で、多くのファンを引き寄せます。",
      strengths: [
        "周囲をパッと明るく照らす花のような華やかさと親しみやすさ",
        "気取らずざっくばらんに人と心を通わせる陽気な人徳",
        "場の緊張を自然にほぐす卓越したユーモアと気配り",
        "人を惹きつけて離さない天性のチャーミングな魅力"
      ],
      weaknesses: [
        "周囲の期待に応えようとして八方美人になり気疲れする",
        "シビアな決断や厳しい指摘を求められる場面で優柔不断になる",
        "褒め言葉やおだてに弱く、甘い誘いに流されやすい"
      ],
      cautions: "誰からも好かれようと無理をせず、自分の本音や『譲れない軸』を大切にしましょう。時には断ることもあなたを守る優しさです。",
      habits: "波風を立てないように、その場では相手に合わせて笑ってごまかしてしまう傾向があります。",
      suitableJobs: [
        "接客・サービス・ホスピタリティ統括",
        "司会・アナウンサー・タレント・MC",
        "セールス・顧客リレーション・サロン運営",
        "ウェディングプランナー・フラワーデザイナー",
        "フード・飲食・カフェプロデュース"
      ],
      suitableJobDetail: "笑顔と華やかさでお客様をもてなし、ファンやリピーターを増やしていく対人サービスやエンタメ分野で大活躍します。",
      communication: "上品で明るい物腰が周囲に深い安心感を与えます。重要な場面では真剣な眼差しと言葉を伝えることで大きな信頼を勝ち得ます。",
      goodAffinity: ["金星", "木星", "海令星"],
      affinityDetail: "金星とは互いの華やかさを引き立て合い、木星からは温かく守られる深い安心感を得られます。"
    },
    "土星": {
      personality: "向上心が極めて強くまっすぐな性分で、曲がったことを嫌い、神経細やかで繊細な清廉さを持つ星です。高い理想と誇りを胸に抱き、自らの信念をどこまでもまっすぐに貫きます。不正や妥協を許さない潔癖さと、自らを常に磨き続ける崇高な精神性を備えています。",
      strengths: [
        "常に自己を高め高みを目指し続ける強い向上心",
        "嘘やごまかしを一切許さない清廉潔白な正義感と倫理観",
        "細部まで行き届く繊細な配慮と誠実な責任感",
        "困難に屈せず掲げた目標をまっすぐに貫く誇り高い意志"
      ],
      weaknesses: [
        "潔癖すぎて他人の些細なミスや甘えを許せず衝突しやすい",
        "神経質になりすぎて自分自身を追い込んでしまいがち",
        "プライドが高く、自分の非を素直に認めるのに時間がかかる"
      ],
      cautions: "正論だけで人を裁かず、『清濁併せ呑む』大らかさを養いましょう。不完全な人間らしさを許容する心の広さが、あなたの器を何倍にも大きくします。",
      habits: "基準に満たない物事や不条理を見ると、我慢できずに厳しく指摘してしまう癖があります。",
      suitableJobs: [
        "経営リーダー・事業統括・取締役",
        "法曹・裁判官・弁護士・行政書士",
        "教育者・教授・人材育成の最高責任者",
        "品質監査・コンプライアンス統括・公務員",
        "伝統産業の継承者・格式ある組織のリーダー"
      ],
      suitableJobDetail: "規律と正義、格式が重んじられる分野や、組織全体の土台を正しく導くリーダーシップの場で真価を発揮します。",
      communication: "言葉に嘘がなく圧倒的な説得力があります。相手の努力や長所をまず認めてからアドバイスすることで、絶大な人望が集まります。",
      goodAffinity: ["月星", "天令星", "金星"],
      affinityDetail: "対照星の月星はお互いの人生の最良のパートナー。あなたの厳格さに月星の慈愛が加わることで、完全無欠の器が完成します。"
    },
    "天令星": {
      personality: "ガラスのように繊細で鋭敏な神経を持った、高い美意識と品格を漂わせる完璧主義者です。常識的で洗練された立ち居振る舞いを持ち、世俗の粗野なものを嫌う高潔な魂を持っています。物事の細やかな差異や美の本質を見極める卓越した審美眼を備えています。",
      strengths: [
        "誰をも惹きつける気品と洗練されたマナー・所作",
        "本物と偽物を瞬時に見分ける鋭敏な審美眼と直感力",
        "細部に至るまで一切の妥協を排する高い完璧主義",
        "常識と礼節を重んじる気高く誠実な生き方"
      ],
      weaknesses: [
        "精神的にデリケートで周囲の雑音やストレスに傷つきやすい",
        "理想が高すぎて人を寄せ付けず孤立しやすい",
        "プライドが邪魔して素直に弱音を吐くことができない"
      ],
      cautions: "心安らぐプライベート空間と静寂な時間を定期的に確保しましょう。繊細な感性を守るためのセルフケアが運気安定の秘訣です。",
      habits: "不調和や無礼な言動を感じると、無言で心を閉ざして相手をシャットアウトしてしまう傾向があります。",
      suitableJobs: [
        "デザイナー・建築家・美術工芸家",
        "VIP対応・秘書・国際儀礼・格式ある接遇",
        "文筆家・思想家・評論家・大学教授",
        "ハイブランド・美術商・キュレーター",
        "専門性の高い独立事業・コンサルティング"
      ],
      suitableJobDetail: "美意識や高い品格、正確無比なクオリティが求められる格式ある世界で、唯一無二の存在感を放ちます。",
      communication: "物静かですが洗練された言葉遣いが安心感を与えます。信頼できる人には冗談や弱音を見せることで、真の理解者が集まります。",
      goodAffinity: ["土星", "月星", "魚令星"],
      affinityDetail: "月星の深い優しさはあなたの孤高の心を優しく癒やし、土星の信念はあなたの繊細さを力強く守ってくれます。"
    },
    "木星": {
      personality: "自分が心から納得しないと行動に移せない用意周到な慎重派で、スタートで人より後れを取ることがあっても、確実に大きな成果を残す大器晩成の星です。誠実で実直、地道な準備を怠らず、一度決めた目標には脇目も振らずに向き合い、ゆるぎない信頼を築き上げます。",
      strengths: [
        "綿密な準備と計画に基づくミスのない遂行力",
        "一度納得したら困難にも屈せずやり抜く堅実な意志",
        "誰からも裏切られない誠実さと揺るぎない社会的信用",
        "時間をかけて確実な大輪を咲かせる大器晩成の力"
      ],
      weaknesses: [
        "納得するまでに時間がかかり好機を逃しやすい慎重さ",
        "突発的なトラブルや急な方針転換への対応が苦手",
        "頑固で一度決めたやり方にこだわり融通が利かない"
      ],
      cautions: "時には『準備が8割でもまず動き出す』スピード感を意識しましょう。走りながら軌道修正することで、チャンスの波に乗ることができます。",
      habits: "不安を解消するために準備を重ね、スタートラインに立つまでに時間をかけすぎてしまう癖があります。",
      suitableJobs: [
        "公務員・司法書士・法務行政",
        "金融・信託・堅実な資産運用・リスク管理",
        "研究・製造技術・インフラ・建築土木",
        "農業・林業・環境保全・長期事業",
        "医療・教育・伝統技術の継承"
      ],
      suitableJobDetail: "長年の信用と地道な実績がものを言う分野や、確実なルールと高い倫理性が求められる環境で大成します。",
      communication: "飾らない実直な言葉が相手に強い安心感を与えます。素直な想いを言葉にして伝えることで、生涯の信頼関係が築かれます。",
      goodAffinity: ["金星", "海令星", "月星"],
      affinityDetail: "対照星の金星はあなたの堅苦しさを和らげて活気をもたらし、同じ木令星の海令星とは堅実な同志として深く信頼し合えます。"
    },
    "海令星": {
      personality: "地道にコツコツと努力を重ねるタイプで、ルールや秩序を重んじる規律正しい星です。時に融通性を欠く傾向もありますが、自分が興味を持った対象や専門分野には寝食を忘れて深く没頭する驚異の探求心を持っています。目立たずとも陰で組織を支える真の立役者です。",
      strengths: [
        "どんな地味な作業も飽きずに続けられる驚異の継続力",
        "決められたルールや約束を忠実に守る誠実な秩序感",
        "関心のある専門分野を極限まで深掘りする没頭力",
        "裏表がなく、組織の土台を静かに支える高い信頼性"
      ],
      weaknesses: [
        "マニュアルや前例に縛られ臨機応変な対応が苦手",
        "視野が自分の専門分野だけに狭まりやすい",
        "想定外の変化に直面すると強いストレスを感じる"
      ],
      cautions: "ルールを守るだけでなく『何のためのルールか』という本質的な目的意識を持ちましょう。柔軟な遊び心を持つことで世界が大きく広がります。",
      habits: "前例がないことに対して強い抵抗を感じ、まずは現状維持を選ぼうとする傾向があります。",
      suitableJobs: [
        "研究員・学術研究・専門データアナリスト",
        "ITアーキテクト・品質保証エンジニア・デバッガー",
        "公務員・コンプライアンス管理・文書統括",
        "職人・精密機械・技術スペシャリスト",
        "アーカイブ・司書・学芸員・記録管理"
      ],
      suitableJobDetail: "高度な専門知識の深掘りや、厳格なルール遵守が求められる正確無比な職場で唯一無二の信頼を獲得します。",
      communication: "誠実で落ち着いた対話が得意です。時には自分の専門分野の面白さを楽しそうに語ることで、周囲を惹きつけます。",
      goodAffinity: ["木星", "金星", "小令星"],
      affinityDetail: "木星の信念があなたの探求をどっしりと支え、金星の機転があなたに新しい風と広い視野を吹き込みます。"
    },
    "水星": {
      personality: "いつも明るくパワフルで、常に現実を見つめ、前を向いて力強く進んでいく行動派の星です。多少の失敗や挫折にも決してめげず、持ち前のバイタリティと現実感覚で道を切り拓いていきます。空想に逃げず地に足をつけ、結果にこだわるたくましい前進力を持っています。",
      strengths: [
        "どんな困難も吹き飛ばす明るさとパワフルな生命力",
        "現実を正確に見極めて具体的な行動に落とし込む実行力",
        "失敗を恐れず果敢に挑戦し、即座に立ち直るタフな精神力",
        "周囲をグイグイ巻き込んで前進させる力強い牽引力"
      ],
      weaknesses: [
        "せっかちで他人のゆっくりしたペースに苛立ちやすい",
        "現実主義すぎて情緒やロマンに欠けると見られることがある",
        "勢い余って周囲の感情や体調のケアを置き去りにしがち"
      ],
      cautions: "周囲の歩調にも温かい配慮を配りましょう。あなたのパワフルさに『仲間への思いやり』が加わることで、誰もがついてくる偉大なリーダーとなります。",
      habits: "結論をすぐに求めたがり、プロセスよりも結果を優先して突っ走ってしまう癖があります。",
      suitableJobs: [
        "起業家・事業立ち上げ・統括リーダー",
        "営業統括・ビジネスディベロップメント・ディレクター",
        "スポーツ・フィットネス・アウトドアビジネス",
        "商社・流通・物流・スピード重視の実業",
        "プロデューサー・現場監督・推進リーダー"
      ],
      suitableJobDetail: "裁量権が大きく、スピード感と具体的な成果がダイレクトに求められるダイナミックな環境で最大のエネルギーを爆発させます。",
      communication: "明るくストレートで分かりやすいコミュニケーションが得意です。相手への感謝や労いの言葉を意識的に増やすと強力な味方が育ちます。",
      goodAffinity: ["火星", "氷令星", "月星"],
      affinityDetail: "対照星の火星の知性とあなたの行動力が合わさることで、理論と実践が完璧に調和した大きな成果を収められます。"
    },
    "氷令星": {
      personality: "エレガントでかつソフトなイメージを兼ね備え、物腰柔らかく人を惹きつける穏やかな魅力を持つ星です。フワフワとした優しさと温和な佇まいで、出会う人に深い安心感と癒やしを与えます。争いごとを好まない平和主義で、自然と人が集まってくる柔和な人徳を備えています。",
      strengths: [
        "誰をもホッと安心させるエレガントでソフトな気品",
        "物腰柔らかく自然と人が寄ってくる穏やかな人徳と魅力",
        "対立を避け、場に和やかな調和をもたらす天性の調停力",
        "相手の気持ちを優しく受け止める柔らかな受容力"
      ],
      weaknesses: [
        "流されやすく他人の強い意見にノーと言えない",
        "芯の強さを表に出さないため優柔不断に見られやすい",
        "自分の希望や主張を後回しにして我慢を重ねてしまう"
      ],
      cautions: "あなたの中にある静かな信念をもっと信じましょう。必要な場面では凛とした姿勢で自分の意思を表明することが、あなたの魅力をさらに輝かせます。",
      habits: "相手に気を遣うあまり、自分の本音を胸の奥にしまい込んで笑顔で流してしまう傾向があります。",
      suitableJobs: [
        "接客・コンシェルジュ・広報・サロン経営",
        "アロマ・リラクゼーション・エステ・美容",
        "カウンセラー・福祉・相談援助・調停役",
        "文化・アート・フラワー・インテリアコーディネート",
        "ホスピタリティ・観光・ブライダル"
      ],
      suitableJobDetail: "美意識や優しさ、きめ細やかなホスピタリティが活かされる落ち着いた環境で、多くの人々に愛される存在となります。",
      communication: "物腰が柔らかく、相手を包み込むような優しい会話が得意です。時には自分の希望も素直に言葉にすることで、より対等で深い信頼関係が築かれます。",
      goodAffinity: ["水星", "火星", "冥令星"],
      affinityDetail: "同じ水令星の水星とは深い波長の一致があり、火星の冷静な守りによってあなたの優しさが安心して発揮されます。"
    }
  };

  const reisuiProfile = REISUI_STAR_PROFILES[reisuiStar] || REISUI_STAR_PROFILES["月星"];

  const reisuiDetail: ReisuiNatureDetail = {
    star: reisuiStar,
    subStar: reisuiSub,
    reiStar: reisuiInfo.reiStar,
    oppositeStar: reisuiInfo.oppositeStar,
    yinYang,
    personality: `あなたの令翠学における宿星は「${reisuiStar}（${yinYang}）」、本質を司る六令星は「${reisuiInfo.reiStar}」、対を成す宿星は「${reisuiSub}」、対照星は「${reisuiInfo.oppositeStar}」です。\n${reisuiProfile.personality}`,
    strengths: reisuiProfile.strengths,
    weaknesses: reisuiProfile.weaknesses,
    cautions: reisuiProfile.cautions,
    habits: reisuiProfile.habits,
    suitableJobs: reisuiProfile.suitableJobs,
    suitableJobDetail: reisuiProfile.suitableJobDetail,
    communication: reisuiProfile.communication,
    goodAffinity: reisuiProfile.goodAffinity,
    affinityDetail: reisuiProfile.affinityDetail,
    yearFlows: reisuiYearFlows,
    lifeStages: generateReisuiLifeStages(currentAge, reisuiStar),
    explanation: `${name}さんの令翠学における宿星は「${reisuiStar}（六令星：${reisuiInfo.reiStar}）」です。\n2025年の冬の【精算期】を経て、2026年（今年）は運命周期の新たな春の幕開けである【開拓期】を迎えています。\nこの人生の四季がもたらす大いなる追い風に乗り、新しい一歩を踏み出すことで実りを引き寄せることができます。`
  };

  // ----------------------------------------------------
  // 4. 総合 (Overall) - 3占術の共通点を強調した統合鑑定
  // ----------------------------------------------------
  const overallYearFlows = {
    lastYear: {
      year: 2025,
      label: "2025年(去年)",
      starOrStage: "3占術統合：【内省と土台づくりの年】",
      theme: "水面下で着実に力を蓄え、試行錯誤を通じて次のステージへの基礎を固めた時期",
      score: 75,
      work: "九星気学、四柱推命、令翠学のいずれも、無理な拡張よりも『基礎固めと根回し』の重要性を示していました。ここで蓄えた実力が今生きています。",
      romance: "本音で向き合うための試練や絆の深まりを経験。表面的な付き合いから真実の関係へと昇華しました。",
      health: "冷えや慢性疲労のケアが課題だった年。心身の休息を学ぶ良い機会となりました。",
      family: "家族への感謝と役割の再確認。身近な人との結束が強まりました。",
      money: "知恵や将来への投資が中心となった年。無駄遣いを戒め土台を整えました。",
      keyAdvice: "去年の努力は1ミリも無駄になっていません。すべては今年の飛躍のための必然でした。"
    },
    thisYear: {
      year: 2026,
      label: "2026年(今年)",
      starOrStage: "3占術統合：【確信と社会的飛躍の大吉年】",
      theme: "すべての占術の追い風が重なる勝負年！自信を持って前進し大願を成就する時",
      score: 93,
      work: "四柱推命の流年・九星気学の年盤・令翠学のバイオリズムが完全に一致して『実りのピーク』を示しています。リーダーシップを発揮し大きな成果を掴み取ってください。",
      romance: "一生涯のパートナーとの出逢いや、結婚・婚約への決断に最高の年。温かく揺るぎない愛に包まれます。",
      health: "活力に満ち溢れますが、過信は禁物。良質な食事と睡眠を確保してエネルギーをチャージして。",
      family: "家族全体に喜ばしい祝賀ムードが漂います。あなたの活躍が家族の誇りとなります。",
      money: "収入の増加や正当な評価による経済的充実。長期的な資産運用の基盤を整える絶好機。",
      keyAdvice: "迷う必要は一切ありません。直感を信じ、堂々と主役として人生の舞台に立ってください！"
    },
    nextYear: {
      year: 2027,
      label: "2027年(来年)",
      starOrStage: "3占術統合：【発展と新境地開拓の年】",
      theme: "今年掴んだ成果を基盤に、より広い世界へと視野を広げていく展開期",
      score: 86,
      work: "知性と創造性がさらに冴え渡り、次なる新事業や新テーマへのステップアップが進みます。",
      romance: "互いを尊重し高め合える大人の愛へと成熟。共通の夢に向かって歩みを進めます。",
      health: "精神的なリフレッシュと知的好奇心を満たす旅が最高の健康法になります。",
      family: "住環境の改善や新しいライフスタイルの導入で、家庭の居心地が一段と向上。",
      money: "着実な利益の確保と、未来の可能性への前向きな投資が実を結びます。",
      keyAdvice: "今年築いた土台の上で、より軽やかに、あなたらしい自由な夢を描いてください。"
    }
  };

  const overallDetail: OverallNatureDetail = {
    title: `${name}さんの本質統合鑑定書（四柱推命・九星気学・令翠学の共通核心）`,
    coreStrengths: [
      `【直感と洞察の深さ】九星（${honmeiStar}）の知性と、四柱推命（${dayStem}）の精神性が一致して示す『物事の本質を瞬時に見抜く卓越した洞察力』`,
      `【不動の芯と継続力】どんな困難や環境の変化に遭っても、自らの信念を曲げずにやり遂げる強靭な意志の強さ`,
      `【天性の徳と人望】言葉で飾るのではなく、誠実な行動と自然な気配りによって周囲から絶大な信頼を寄せられる人間力`,
      `【時代を読む先見性】令翠学（${reisuiStar}）の感性がもたらす、既存の枠にとらわれない独自の視点と創造性`
    ],
    commonPitfalls: [
      `【抱え込みすぎる癖】すべての占術が一致して警告しているのは『責任感が強すぎて、限界まで一人で重圧を抱え込んでしまうこと』です。`,
      `【完璧主義による自己批判】理想が高すぎるあまり、80%できている自分を褒めず、足りない20%を責めてしまう思考癖があります。`,
      `【本音のシャットアウト】傷つくことを恐れて、本当に苦しい時に無口になり、周囲との心のシャッターを下ろしてしまう傾向があります。`
    ],
    lifeTheme: "『自らの信念を貫きながら、温かな愛と知恵で周囲を照らす人生の航海者』",
    synthesisAdvice: `プロの鑑定士として、${name}さんの命式・星回りを深く読み解いて強く感じるのは、**『生まれ持った器の大きさと、内に秘めた純度の高い情熱』**です。\n\n四柱推命が示す「${stemInfo.nature}」の如き芯の強さ、九星気学が示す「${honmeiStar}」の知性、そして令翠学が示す「${reisuiStar}」の唯一無二の感性。\nこれら3つの占術が口を揃えて告げている共通の真実は、**『あなたには、自分の手で運命を切り拓き、人を導いていく確固たる力がすでに備わっている』**ということです。\n\n過去のあなたは、周囲に理解されない孤独や、理想と現実の狭間での葛藤を経験されたかもしれません。しかし、それらの試練はすべて、あなたの魂を磨き、誰よりも人の痛みがわかる優しい強さを培うための必然の通過儀礼でした。\n\n2026年という今年は、これまでの忍耐と努力が一気に報われる、人生でも指折りの大飛躍の年盤を迎えています。自分の直感と才能を疑わず、胸を張って歩みを進めてください。あなたの前には、想像以上に明るく豊かな未来が広がっています。`,
    yearFlows: overallYearFlows,
    lifeStages: generateOverallLifeStages(currentAge)
  };

  // バイオリズムオフセット（令翠学の12運命周期と連動）
  const reisuiOffset = (12 - ((reisuiInfo.reiBranch + 6) % 12)) % 12;
  const cycleOffset = {
    reisui: reisuiOffset,
    four: (seedBase + 5) % 12,
    nine: (seedBase + 9) % 12
  };

  // 100年分のバイオリズムデータ
  const hundredYears: PeriodData[] = Array.from({ length: 100 }).map((_, i) => {
    const targetYear = y + i;
    const age = i;
    const yearSeed = seedBase + targetYear;
    
    const yearData = generatePeriodData(yearSeed, `${targetYear}年`, targetYear, age, cycleOffset, false, reisuiInfo.reiBranch);
    yearData.months = Array.from({ length: 12 }).map((_, monthIndex) => {
      const targetMonth = monthIndex + 1;
      const monthSeed = yearSeed + targetMonth * 100;
      const monthOffset = {
        reisui: (cycleOffset.reisui + monthIndex) % 12,
        four: (cycleOffset.four + monthIndex) % 12,
        nine: (cycleOffset.nine + monthIndex) % 12
      };
      return generatePeriodData(monthSeed, `${targetMonth}月`, targetMonth, age, monthOffset, true, reisuiInfo.reiBranch);
    });
    return yearData;
  });

  // ----------------------------------------------------
  // 占術別ターニングポイント（婚期・仕事運のベスト年）の個別算出
  // ----------------------------------------------------
  const futureYears = hundredYears.filter(yData => yData.periodValue >= currentYear && yData.periodValue <= currentYear + 30);

  // 1. 総合 (Overall): 3占術の統合バイオリズムに基づくピーク年
  let bestMarriageOverall = futureYears[0];
  let bestWorkOverall = futureYears[0];
  for (const yData of futureYears) {
    if (yData.marriage.value > bestMarriageOverall.marriage.value) bestMarriageOverall = yData;
    if (yData.work.value > bestWorkOverall.work.value) bestWorkOverall = yData;
  }

  // 2. 令翠学 (Reisui):
  // 婚期: 12運命周期の「人気」（人望・良縁・願望達成）または「充実」（大成）
  // 仕事: 12運命周期の「充実」（12年の最高峰・完成）または「経済」（収穫）
  const reisuiMarriageCand = futureYears.filter(y => y.stageReisui.name === "人気" || y.stageReisui.name === "充実");
  const reisuiMarriageYear = reisuiMarriageCand.length > 0 ? reisuiMarriageCand[0] : bestMarriageOverall;

  const reisuiWorkCand = futureYears.filter(y => y.stageReisui.name === "充実" || y.stageReisui.name === "経済");
  const reisuiWorkYear = reisuiWorkCand.length > 0 ? reisuiWorkCand[0] : bestWorkOverall;

  // 3. 九星気学 (Nine Star Ki):
  // 婚期: 本命星が「巽宮（南東・福徳期＝結婚・良縁結実の絶頂）」回座年（次点: 兌宮）
  // 仕事: 本命星が「乾宮（北西・秋の収穫期＝社会的成果・独立・昇進）」回座年（次点: 離宮）
  const nineStarYearsWithGyu = futureYears.map(yData => {
    const centerStarNum = ((1 - (yData.periodValue - 2026)) % 9 + 9) % 9 || 9;
    const gyuData = getYearGyu(honmeiStar, centerStarNum);
    return { yData, gyuData };
  });

  const sonCand = nineStarYearsWithGyu.find(item => item.gyuData.gyuName.includes("巽宮"));
  const daCand = nineStarYearsWithGyu.find(item => item.gyuData.gyuName.includes("兌宮"));
  const nineStarMarriageItem = sonCand || daCand || nineStarYearsWithGyu[0];
  const nineStarMarriageYear = nineStarMarriageItem.yData;
  const nineStarMarriageGyu = nineStarMarriageItem.gyuData;

  const kenCand = nineStarYearsWithGyu.find(item => item.gyuData.gyuName.includes("乾宮"));
  const riCand = nineStarYearsWithGyu.find(item => item.gyuData.gyuName.includes("離宮"));
  const nineStarWorkItem = kenCand || riCand || nineStarYearsWithGyu[0];
  const nineStarWorkYear = nineStarWorkItem.yData;
  const nineStarWorkGyu = nineStarWorkItem.gyuData;

  // 4. 四柱推命 (Four Pillars):
  // 流年バイオリズム stageFourPillars による判定
  // 婚期: stageFourPillars が「充実」「人気」「決定」期の中で結婚スコアが最高の年
  const fpMarriageCand = futureYears.filter(y => y.stageFourPillars.name === "充実" || y.stageFourPillars.name === "人気" || y.stageFourPillars.name === "決定");
  let fpMarriageYear = fpMarriageCand[0] || futureYears[0];
  for (const cand of fpMarriageCand) {
    if (cand.marriage.value > fpMarriageYear.marriage.value) {
      fpMarriageYear = cand;
    }
  }

  // 仕事: stageFourPillars が「充実」または「経済」でスコアが最大の年
  const fpWorkCand = futureYears.filter(y => y.stageFourPillars.name === "充実" || y.stageFourPillars.name === "経済");
  let fpWorkYear = fpWorkCand[0] || futureYears[0];
  for (const cand of fpWorkCand) {
    if (cand.stageFourPillars.score > fpWorkYear.stageFourPillars.score) {
      fpWorkYear = cand;
    }
  }

  const nextMonthNum = currentMonth === 12 ? 1 : currentMonth + 1;
  const nextMonthYear = currentMonth === 12 ? currentYear + 1 : currentYear;

  return {
    nature: {
      overall: overallDetail,
      fourPillars: fourPillarsDetail,
      nineStar: nineStarDetail,
      reisui: reisuiDetail
    },
    fortuneExplanations: {
      overall: {
        thisMonth: {
          period: `${currentYear}年${currentMonth}月`,
          description: "今月は「準備と充実」の月です。内面を整え、周囲との信頼関係を温めることで、大きなチャンスが舞い込みます。"
        },
        nextMonth: {
          period: `${nextMonthYear}年${nextMonthNum}月`,
          description: "来月は運気が急上昇し、「行動と発展」の月となります。温めていたアイデアを実行に移すのに最適なタイミングです。"
        },
        thisYear: {
          period: `${currentYear}年`,
          description: overallYearFlows.thisYear.theme
        },
        nextYear: {
          period: `${currentYear + 1}年`,
          description: overallYearFlows.nextYear.theme
        }
      },
      fourPillars: {
        thisMonth: {
          period: `${currentYear}年${currentMonth}月`,
          description: "月干支の巡りにより、直感力と仕事運が高まります。誠実な対話が吉運を引き寄せます。"
        },
        nextMonth: {
          period: `${nextMonthYear}年${nextMonthNum}月`,
          description: "社会的信用がさらに高まる巡りです。リーダーシップを発揮して前進してください。"
        },
        thisYear: {
          period: `${currentYear}年`,
          description: fpYearFlows.thisYear.theme
        },
        nextYear: {
          period: `${currentYear + 1}年`,
          description: fpYearFlows.nextYear.theme
        }
      },
      nineStar: {
        thisMonth: {
          period: `${currentYear}年${currentMonth}月`,
          description: `今月は「${getsumeiStar}」の気が巡り、社交運とコミュニケーション運が良好です。`
        },
        nextMonth: {
          period: `${nextMonthYear}年${nextMonthNum}月`,
          description: "宮の回座が切り替わり、新しい出会いと知的な刺激に恵まれます。"
        },
        thisYear: {
          period: `${currentYear}年`,
          description: nineStarYearFlows.thisYear.theme
        },
        nextYear: {
          period: `${currentYear + 1}年`,
          description: nineStarYearFlows.nextYear.theme
        }
      },
      reisui: {
        thisMonth: {
          period: `${currentYear}年${currentMonth}月`,
          description: "月周期バイオリズムの追い風を受け、創造性が豊かに発揮される時期です。"
        },
        nextMonth: {
          period: `${nextMonthYear}年${nextMonthNum}月`,
          description: "計画を行動に移す好機。直感に従って動くことで良い結果に結びつきます。"
        },
        thisYear: {
          period: `${currentYear}年`,
          description: reisuiYearFlows.thisYear.theme
        },
        nextYear: {
          period: `${currentYear + 1}年`,
          description: reisuiYearFlows.nextYear.theme
        }
      }
    },
    flows: {
      hundredYears
    },
    turningPoints: {
      overall: {
        marriage: { 
          year: bestMarriageOverall.period, 
          description: `${bestMarriageOverall.period}（${bestMarriageOverall.age}才）は、四柱推命・九星気学・令翠学の3占術すべての吉運が調和する、総合的な婚期・パートナー運の最高潮の年です。` 
        },
        work: { 
          year: bestWorkOverall.period, 
          description: `${bestWorkOverall.period}（${bestWorkOverall.age}才）は、3占術のバイオリズムが共に上昇気流を描く、キャリアと人生の大きな飛躍の年となります。` 
        }
      },
      fourPillars: {
        marriage: { 
          year: fpMarriageYear.period, 
          description: `四柱推命の流年バイオリズムにおいて「${fpMarriageYear.stageFourPillars.name}」を迎える${fpMarriageYear.period}（${fpMarriageYear.age}才）は、良縁と家庭の結実が約束される黄金期です。` 
        },
        work: { 
          year: fpWorkYear.period, 
          description: `四柱推命の巡りにおいて「${fpWorkYear.stageFourPillars.name}」を迎える${fpWorkYear.period}（${fpWorkYear.age}才）は、持ち前の才能が公に認められ、社会的地位と名誉を手にする大勝負の年です。` 
        }
      },
      nineStar: {
        marriage: { 
          year: nineStarMarriageYear.period, 
          description: `九星の年盤において、本命星（${honmeiStar}）が「${nineStarMarriageGyu.gyuName}」に回座する${nineStarMarriageYear.period}（${nineStarMarriageYear.age}才）は、ご縁と信頼の結実・結婚に12年で最大の好機となる大吉年です。` 
        },
        work: { 
          year: nineStarWorkYear.period, 
          description: `九星の年盤において「${nineStarWorkGyu.gyuName}」に回座する${nineStarWorkYear.period}（${nineStarWorkYear.age}才）は、強力な天の加護と指導力が宿り、社会的成果と大願成就を果たすキャリアの絶頂期です。` 
        }
      },
      reisui: {
        marriage: { 
          year: reisuiMarriageYear.period, 
          description: `令翠学12運命周期の「${reisuiMarriageYear.stageReisui.name}」期を迎える${reisuiMarriageYear.period}（${reisuiMarriageYear.age}才）は、人望と人気が最高潮に達し、生涯の絆を結ぶ結婚・パートナーシップの絶好のタイミングです。` 
        },
        work: { 
          year: reisuiWorkYear.period, 
          description: `令翠学12周期の頂点である「${reisuiWorkYear.stageReisui.name}」期を迎える${reisuiWorkYear.period}（${reisuiWorkYear.age}才）は、長年の努力が大きな実績と評価となって結実し、人生最大の収穫を果たす黄金期です。` 
        }
      }
    }
  };
}

// 補助関数：疑似乱数とスコア生成
function pseudoRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function generateScore(seed: number, category: '恋愛' | '仕事' | '家庭' | '婚期' | '健康', age: number, baseScore: number): Score {
  let value = baseScore + Math.floor(pseudoRandom(seed) * 20 - 10);
  if (value > 100) value = 100;
  if (value < 0) value = 0;

  if (category === '仕事') {
    if (age < 18) value = Math.floor(value * 0.1);
    else if (age >= 18 && age < 22) value = Math.floor(value * 0.5);
    else if (age > 65) value = Math.floor(value * 0.6);
  }
  
  if (category === '婚期') {
    if (age < 16) value = 0;
    else if (age >= 16 && age < 20) value = Math.floor(value * 0.3);
    else if (age >= 20 && age <= 35) value = Math.min(100, value + 20);
    else if (age > 50) value = Math.floor(value * 0.4);
  }

  if (category === '恋愛') {
    if (age < 12) value = Math.floor(value * 0.1);
  }

  let detail = "";
  let caution = "";
  let recommendation = "";

  if (value >= 80) {
    detail = `${category}において最高の運気が巡ってきています。これまでの努力が大きく実を結び、素晴らしい展開が期待できるでしょう。`;
    caution = `順調な時こそ、周囲への感謝や謙虚な姿勢を忘れないようにしましょう。油断は禁物です。`;
    recommendation = `迷わず積極的に行動を起こしてください。新しいことへの挑戦や、大きな決断に最適なタイミングです。`;
  } else if (value >= 50) {
    detail = `穏やかで安定した${category}の運気です。大きなトラブルもなく、自分のペースで物事を進められる時期です。`;
    caution = `現状維持に甘んじてしまうとチャンスを逃す可能性があります。小さな変化を見落とさないように。`;
    recommendation = `基礎固めや、身の回りの整理整頓に力を入れると良いでしょう。地道な努力が後に活きてきます。`;
  } else if (value >= 30) {
    detail = `少し停滞気味の${category}運です。思い通りに進まないことがあり、もどかしさを感じるかもしれません。`;
    caution = `焦って無理な行動を起こすと空回りしやすくなります。感情的にならないよう注意が必要です。`;
    recommendation = `今は準備期間と捉え、情報収集やスキルアップ、内面を磨くことに時間を使うのがおすすめです。`;
  } else {
    detail = `${category}に関して注意が必要な時期です。予期せぬ試練や見直すべき課題が浮き彫りになる可能性があります。`;
    caution = `大きな決断や新しいスタートは控えた方が無難です。対人関係での衝突にも十分注意してください。`;
    recommendation = `無理をせず、心身の休息を最優先に。信頼できる人に相談し、一人で抱え込まないことが大切です。`;
  }

  return { value, detail, caution, recommendation };
}

function generatePeriodData(
  seedBase: number, 
  periodLabel: string, 
  periodValue: number, 
  age: number, 
  offset: {reisui: number, four: number, nine: number}, 
  isMonth: boolean = false,
  reiBranch?: number
): PeriodData {
  let stageReisui: BiorhythmStage;
  if (typeof reiBranch === 'number') {
    const rStage = isMonth 
      ? getReisuiMonthCycle(reiBranch, periodValue)
      : getReisuiYearCycle(reiBranch, periodValue);
    stageReisui = {
      name: rStage.name,
      score: rStage.score,
      description: rStage.description,
      isPeak: rStage.isPeak,
      isValley: rStage.isValley,
      season: rStage.season,
      seasonLabel: rStage.seasonLabel,
      seasonTheme: rStage.seasonTheme,
      keywords: rStage.keywords,
      fuyuShitaku: rStage.fuyuShitaku
    };
  } else {
    stageReisui = BIORHYTHM_CYCLE[(offset.reisui + periodValue) % 12];
  }

  const stageFourPillars = BIORHYTHM_CYCLE[(offset.four + periodValue) % 12];
  const stageNineStar = BIORHYTHM_CYCLE[(offset.nine + periodValue) % 12];
  
  const avgScore = Math.round((stageReisui.score + stageFourPillars.score + stageNineStar.score) / 3);
  let stageOverall = BIORHYTHM_CYCLE[0];
  let minDiff = 999;
  for (const s of BIORHYTHM_CYCLE) {
    const diff = Math.abs(s.score - avgScore);
    if (diff < minDiff) {
      minDiff = diff;
      stageOverall = s;
    }
  }
  
  const baseScore = stageOverall.score;

  return {
    period: periodLabel,
    periodValue,
    age,
    stage: stageOverall,
    stageReisui,
    stageFourPillars,
    stageNineStar,
    romance: generateScore(seedBase + 1, "恋愛", age, baseScore),
    work: generateScore(seedBase + 2, "仕事", age, baseScore),
    family: generateScore(seedBase + 3, "家庭", age, baseScore),
    marriage: generateScore(seedBase + 4, "婚期", age, baseScore),
    health: generateScore(seedBase + 5, "健康", age, baseScore),
  };
}

// ----------------------------------------------------
// 相性診断計算関数（二人の相性・辛口診断＆算出基準付き）
// ----------------------------------------------------
export function calculateCompatibility(
  birthdate1: string, name1: string,
  birthdate2: string, name2: string
): CompatibilityResult {
  const [y1, m1, d1] = birthdate1.split('-').map(Number);
  const [y2, m2, d2] = birthdate2.split('-').map(Number);
  
  const seed1 = y1 + m1 + d1 + name1.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const seed2 = y2 + m2 + d2 + name2.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const combinedSeed = seed1 + seed2;

  const pillar1 = getPillar(y1, m1, d1);
  const pillar2 = getPillar(y2, m2, d2);
  const star1 = getHonmeiStar(y1, m1, d1);
  const star2 = getHonmeiStar(y2, m2, d2);
  const reisuiStar1 = getReisuiStar(y1, m1, d1).star;
  const reisuiStar2 = getReisuiStar(y2, m2, d2).star;

  // 四柱推命相性（生年月日の日柱干支＝日干・日支で判定）
  const dayStem1 = pillar1.day.charAt(0);
  const dayStem2 = pillar2.day.charAt(0);
  const dayBranch1 = pillar1.day.charAt(1);
  const dayBranch2 = pillar2.day.charAt(1);

  const stemPairs: Record<string, string> = {
    '甲': '己', '己': '甲',
    '乙': '庚', '庚': '乙',
    '丙': '辛', '辛': '丙',
    '丁': '壬', '壬': '丁',
    '戊': '癸', '癸': '戊'
  };
  const clashBranches: Record<string, string> = {
    '子': '午', '午': '子',
    '丑': '未', '未': '丑',
    '寅': '申', '申': '寅',
    '卯': '酉', '酉': '卯',
    '辰': '戌', '戌': '辰',
    '巳': '亥', '亥': '巳'
  };
  const stemElements: Record<string, string> = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
  };
  const KOKU_MAP: Record<string, string> = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  const sElem1 = stemElements[dayStem1] || '木';
  const sElem2 = stemElements[dayStem2] || '木';
  const isKango = stemPairs[dayStem1] === dayStem2;
  const isSameStem = dayStem1 === dayStem2;
  const isBranchClash = clashBranches[dayBranch1] === dayBranch2;
  const isStemKoku = KOKU_MAP[sElem1] === sElem2 || KOKU_MAP[sElem2] === sElem1;

  let fourPillarsScore = 72;
  let fpStarPair = `日柱: ${pillar1.day}（日干:${dayStem1}） × ${pillar2.day}（日干:${dayStem2}）`;
  if (isKango) {
    fourPillarsScore = isBranchClash ? 82 : 95 + (combinedSeed % 5);
    fpStarPair += isBranchClash ? ` (干合×日支冲・強烈に惹かれ合うが衝突も激しい宿縁)` : ` (干合・魂の引き寄せ合い)`;
  } else if (isBranchClash) {
    fourPillarsScore = 58 + (combinedSeed % 7);
    fpStarPair += ` (七冲・価値観が正面衝突しやすい要注意相性)`;
  } else if (isStemKoku) {
    fourPillarsScore = 64 + (combinedSeed % 7);
    fpStarPair += ` (相剋・主導権争いと我慢が生じやすい関係)`;
  } else if (isSameStem) {
    fourPillarsScore = 82 + (combinedSeed % 6);
    fpStarPair += ` (比和・同志のような波長とライバル関係)`;
  } else {
    fourPillarsScore = 76 + (combinedSeed % 8);
    fpStarPair += ` (相生・刺激と成長の調和関係)`;
  }

  const fourPillarsDetail: CompatibilityMethodDetail = {
    score: fourPillarsScore,
    label: "四柱推命の相性",
    starPair: fpStarPair,
    calculationBasis: "【生年月日（生まれた日の干支＝日柱）で判定】四柱推命の相性は生まれ年ではなく、生年月日すべてから算出する「生まれた日の星（日干・日支）」が基準です。",
    overall: isKango
      ? `四柱推命において最高峰の結びつきとされる「干合（かんごう）」の関係です。二人の魂が磁石のように引き寄せ合い、理屈抜きで離れられない強い縁があります。`
      : isBranchClash
      ? `生まれた日の十二支同士が真っ向からぶつかる「七冲（しちちゅう）」の組み合わせです。自分にない刺激に強く惹かれますが、生活習慣や金銭感覚で激しく衝突しやすい相性です。`
      : isSameStem
      ? `同じ日干の気質を持つため、価値観や判断基準が非常に似通っています。言葉を尽くさずとも理解し合える反面、一度意地を張り合うとどちらも折れない頑固さがあります。`
      : `お互いに異なる五行の要素を持ち、刺激を与え合える相性です。違いを受け入れる器があれば視野が大きく広がりますが、自分の正しさを押し付けると亀裂が入ります。`,
    romance: isKango
      ? `出逢った瞬間から運命的な惹かれ合いを感じる恋愛相性です。ただし密着しすぎて束縛や嫉妬に変わりやすい点には警戒が必要です。`
      : isBranchClash
      ? `最初は燃え上がりますが、慣れるにつれて相手の嫌な部分が目につきやすい相性です。程よい距離感と別々の時間を持たないと一気に冷める危険があります。`
      : `穏やかで心地よい関係ですが、マンネリ化すると「空気のような存在」になりすぎて色気が消えやすいので注意が必要です。`,
    work: isKango
      ? `お互いの弱点を補い合えるビジネスパートナーですが、公私混同すると感情論で仕事が止まるためルール決めが必須です。`
      : `同じ目標に向かえますが、指示系統を一つにしないと意見の食い違いで空中分解しやすい相性です。`,
    communication: `相手を自分の思い通りにコントロールしようとしないことが最大の鉄則です。「言わなくても察してくれるはず」という甘えは今すぐ捨ててください。`,
    harshCaution: isKango
      ? `【辛口注意】干合の相性は「良かれと思って相手に踏み込みすぎ、共依存や束縛になりやすい」のが最大の罠です。一度こじれると愛が憎しみに変わりやすく、別れ話も泥沼化しやすいので、親しき仲にも境界線を引くことが絶対条件です。`
      : isBranchClash || isStemKoku
      ? `【辛口注意】ハッキリ言うと、お二人は「素のままで一緒にいると必ず主導権争いになり、片方が我慢してメンタルを削られる」相性です。感情的に言い返すクセや、相手の欠点を論破しようとする態度は関係を即座に壊します。同棲や結婚をするなら、お財布と一人時間を完全に分けるくらいの工夫が必要です。`
      : `【辛口注意】大きな衝突は少ないものの、「言いたいことを飲み込んで表面上だけ仲良くし、ある日突然気持ちが冷めて爆発する」危険があります。遠慮と我慢の上に成り立つ平和は長続きしません。`,
    unrecommendedTraits: `【おすすめできない危険サイン】四柱推命で見ると、もし相手が「あなたの意見を頭ごなしに否定する」「不機嫌な態度（無視・ため息）であなたをコントロールしようとする」「お金や時間の約束にルーズで謝らない」場合、あなたが一生苦労を背負い込む相性になります。その兆候があるなら深入りはおすすめできません。`
  };

  // 九星気学相性（生まれ年＝立春基準の本命星で判定）
  const STAR_ELEMENTS: Record<string, string> = {
    '一白水星': '水', '二黒土星': '土', '三碧木星': '木', '四緑木星': '木',
    '五黄土星': '土', '六白金星': '金', '七赤金星': '金', '八白土星': '土', '九紫火星': '火'
  };
  const elem1 = STAR_ELEMENTS[star1] || '水';
  const elem2 = STAR_ELEMENTS[star2] || '水';
  const SHENG_MAP: Record<string, string> = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  const isSheng = SHENG_MAP[elem1] === elem2 || SHENG_MAP[elem2] === elem1;
  const isBiwa = elem1 === elem2;
  const isP2ControlsP1 = KOKU_MAP[elem2] === elem1; // 相手が自分を剋す

  let nineStarScore = 74;
  let nsStarPair = `本命星: ${star1}（${elem1}） × ${star2}（${elem2}）`;
  if (isSheng) {
    nineStarScore = 93 + (combinedSeed % 6);
    nsStarPair += ` (相生・運気を押し上げ合う好相性)`;
  } else if (isBiwa) {
    nineStarScore = 84 + (combinedSeed % 6);
    nsStarPair += ` (比和・波長が合うが頑固さも倍増する関係)`;
  } else {
    nineStarScore = 62 + (combinedSeed % 8);
    nsStarPair += isP2ControlsP1
      ? ` (相剋・相手${star2}に振り回されエネルギーを奪われやすい関係)`
      : ` (相剋・価値観がぶつかり合いイライラしやすい関係)`;
  }

  const nineStarDetail: CompatibilityMethodDetail = {
    score: nineStarScore,
    label: "九星気学の相性",
    starPair: nsStarPair,
    calculationBasis: "【生まれ年（立春2月4日頃〜翌年節分）で判定】九星気学の本命星は「生まれ年」で決まります（※月命星は生まれ月、日命星は生年月日で補助判定）。",
    overall: isSheng
      ? `九星気学における「相生（そうしょう）」の組み合わせです。一方がもう一方の運気を自然と押し上げ、一緒にいるだけで活力が湧いてくる好相性です。`
      : isBiwa
      ? `同じ五行（比和）に属するため感覚は一致しやすいですが、似ているからこそ自分の嫌な部分まで鏡のように見えてぶつかりやすい一面もあります。`
      : `五行がぶつかり合う「相剋（そうこく）」の関係です。最初は自分にない魅力に惹かれますが、一緒にいる時間が長くなるほどペースの違いにストレスを感じやすい相性です。`,
    romance: isSheng
      ? `自然体で支え合える恋愛相性ですが、甘えすぎると「尽くす側」と「してもらう側」のバランスが崩れやすいので要注意です。`
      : isBiwa
      ? `友達のように楽しい関係ですが、ケンカになるとお互いに一歩も引かず冷戦状態が長引きやすい傾向があります。`
      : `刺激的な恋になりますが、相手の言動に振り回されて不安や嫉妬が募りやすい相性です。冷静な目線を忘れないでください。`,
    work: isSheng
      ? `アイデアを出す側と形にする側の連携が機能しやすい好タッグです。`
      : `やり方やスピード感が違うため、同じ業務を一緒にやると衝突します。完全に担当領域を分けることが必須です。`,
    communication: `「言わなくても分かるだろう」は禁物です。特に価値観や金銭感覚のズレは初期のうちにハッキリ話し合っておく必要があります。`,
    harshCaution: isSheng
      ? `【辛口注意】相生（好相性）だからといって油断は禁物です。エネルギーを与える側ばかりが我慢して尽くし続けると、「都合のいい存在」として扱われ、急に愛想が尽きて破局するパターンが非常に多い組み合わせです。自己犠牲は絶対にやめてください。`
      : isBiwa
      ? `【辛口注意】似た者同士なので最初は意気投合しますが、欠点も同じです。お金の使い方の甘さや、頑固に自分の非を認めない部分が重なると、二人揃って運気を落とす「共倒れ」になりやすいので厳しく律する必要があります。`
      : isP2ControlsP1
      ? `【辛口注意】九星気学では、相手の星（${star2}）があなたの星（${star1}）を抑えつける「相剋」の配置です。相手のペースに巻き込まれると、あなたの自由・自信・エネルギーがどんどん奪われます。相手が上から目線だったり、あなたの都合を無視する人なら、はっきり言って離れた方があなたの運気は上がります。`
      : `【辛口注意】九星気学では、あなたの星（${star1}）と相手の星（${star2}）が反発する「相剋」の配置です。相手の優柔不断さや要領の悪さにあなたがイライラしやすく、キツい言葉をぶつけて関係を壊しやすい相性です。「相手は自分とは別の生き物」と割り切れないなら長続きしません。`,
    unrecommendedTraits: `【おすすめできない危険サイン】九星気学で見ると、${star2}の悪癖が出ている相手（プライドばかり高くて謝れない、口先だけで行動が伴わない、自分の機嫌を他人に取らせるタイプ）とは絶対に深入りしてはいけません。あなたの運気と金運まで道連れに下がります。`
  };

  // 令翠学相性（生年月日すべての数字から出す運命数・12支配星で判定）
  const isReisuiSame = reisuiStar1 === reisuiStar2;
  const idx1 = REISUI_STARS.indexOf(reisuiStar1);
  const idx2 = REISUI_STARS.indexOf(reisuiStar2);
  const diff = Math.abs(idx1 - idx2);
  const isOpposite = diff === 6;
  const isAdjacentClash = diff === 3 || diff === 9;

  let reisuiScore = 75;
  let reisuiStarPair = `支配星: ${reisuiStar1} × ${reisuiStar2}`;
  if (isReisuiSame) {
    reisuiScore = 92 + (combinedSeed % 6);
    reisuiStarPair += ` (同気星・バイオリズム完全同調／共倒れにも注意)`;
  } else if (isOpposite) {
    reisuiScore = 81 + (combinedSeed % 6);
    reisuiStarPair += ` (対照星・正反対だからこそ補い合うバディ／反発注意)`;
  } else if (isAdjacentClash) {
    reisuiScore = 63 + (combinedSeed % 7);
    reisuiStarPair += ` (乱気流相性・タイミングと価値観がズレやすい要注意関係)`;
  } else {
    reisuiScore = 74 + (combinedSeed % 8);
    reisuiStarPair += ` (異周期星・距離感を保てば支え合える関係)`;
  }

  const reisuiDetail: CompatibilityMethodDetail = {
    score: reisuiScore,
    label: "令翠学の相性",
    starPair: reisuiStarPair,
    calculationBasis: "【生年月日（年・月・日すべての数字）で判定】令翠学の支配星は、生まれ年だけでは決まらず、生年月日全体の運命数から算出します。",
    overall: isReisuiSame
      ? `12年のバイオリズムが一致する「同気星」です。好調な時は最高ですが、充電期（冬の時期）も同時に来るため、落ち込む時に二人揃ってネガティブにならない強い精神力が求められます。`
      : isOpposite
      ? `宿星の円環で正反対に位置する「対照星」です。自分が見落とす視点を相手が持っていますが、思考回路が真逆なため、相手を理解しようとする努力を怠ると水と油になります。`
      : `運気の波のタイミングが異なる二人です。片方が好調な時にもう片方が充電期に入るため、相手の調子が悪い時にどれだけ思いやれるかが試されます。`,
    romance: isReisuiSame
      ? `感覚が似ていて急速に距離が縮まりますが、マンネリ化や同じタイミングでのすれ違いには注意が必要です。`
      : `自分にない魅力に惹かれますが、連絡頻度や愛情表現の温度差でモヤモヤしやすい一面があります。`,
    work: isReisuiSame
      ? `息の合った連携ができますが、二人とも同じ死角（見落とし）を持ちやすいため第三者のチェックが必要です。`
      : `得意分野が異なるため役割分担すれば機能しますが、やり方を統一しようとするとストレスになります。`,
    communication: `相手の現在のバイオリズム（好調期か充電期か）を見極めて、充電期の相手に重要な決断を迫らないことが鉄則です。`,
    harshCaution: isReisuiSame
      ? `【辛口注意】同じ星同士は「良い時は最高、悪い時は最悪」になりやすい諸刃の剣です。特に冬の運気（充電期）が重なる時期にお金のトラブルや感情的なケンカを起こすと、誰も止められず一気に破綻します。`
      : isAdjacentClash
      ? `【辛口注意】令翠学で見ると、お二人は「自分が盛り上がっている時に相手が冷めていたり、休みたい時に相手がかき乱してくる」というタイミングのズレが起きやすい要注意相性です。相手に過度な期待をすると必ず裏切られた気持ちになるため、精神的に自立していることが絶対条件です。`
      : `【辛口注意】価値観の優先順位（仕事・お金・恋愛・自由時間）が根本的に違います。「普通はこうするでしょ」というあなたの常識は相手には一切通用しないと思って接してください。`,
    unrecommendedTraits: `【おすすめできない危険サイン】令翠学で見ると、相手が「自分の運気が悪い時期に八つ当たりしてくる」「言い訳ばかりで行動しない」「あなたの大切な決断や挑戦に水を差す」タイプなら、一緒にいるほどあなたの宿命の開花が妨げられます。迷わず距離を置くべき相手です。`
  };

  // 総合相性
  const overallScore = Math.round(fourPillarsScore * 0.35 + reisuiScore * 0.35 + nineStarScore * 0.3);
  const overallDetail: CompatibilityMethodDetail = {
    score: overallScore,
    label: "総合相性スコア",
    starPair: "総合鑑定: 四柱推命（生年月日）・令翠学（生年月日）・九星気学（生まれ年）の統合",
    calculationBasis: "【生まれ年＋生年月日の完全統合判定】九星気学（生まれ年）と四柱推命・令翠学（生年月日）の3占術を掛け合わせた総合判定です。",
    overall: overallScore >= 85
      ? `3占術の観点からも強い結びつきが見られますが、相性が良いからといって「何もしなくてもうまくいく」わけではありません。縁が強い二人ほど、甘えや慢心が出た瞬間に激しい反動が起きるため、日頃の礼儀と距離感が鍵を握ります。`
      : overallScore >= 72
      ? `良い部分とぶつかりやすい課題がはっきり分かれる相性です。お互いにない魅力を補い合えますが、価値観のズレを放置するとストレスが蓄積するため、ルール作りと歩み寄りが不可欠です。`
      : `3占術で見ると、性質やペースの違いから衝突やすれ違いが起きやすい「試練と刺激の相性」です。甘い幻想は捨てて、お互いの違いを冷静に受け止め、適切な距離感を保つ工夫が求められます。`,
    romance: overallScore >= 80
      ? `惹かれ合う力は強いですが、相手に期待しすぎると「こんなはずじゃなかった」と不満に変わります。自立した関係を保つことが愛を長続きさせる秘訣です。`
      : `感情の盛り上がりだけで突っ走ると火傷しやすい相性です。相手が本当に誠実に行動してくれる人か、言葉ではなく「実際の行動」を冷静に見極めてください。`,
    work: overallScore >= 75
      ? `協力すれば大きな力を発揮しますが、お金の管理や責任の所在を曖昧にするとトラブルの元になります。`
      : `一緒に仕事や共同作業をするなら、感情を挟まず役割とルールを明確に線引きしないと衝突します。`,
    communication: `「察してほしい」「言わなくても分かるはず」は百害あって一利なしです。不満が小さいうちに、感情的にならず具体的な言葉で伝える習慣をつけてください。`,
    harshCaution: overallScore >= 82
      ? `【辛口総評・気をつけるべきこと】相性スコアが高いからこそ一番危険なのは「この人なら何を言っても・どれだけ甘えても許される」という慢心です。特に${name1}さんが我慢して尽くしすぎたり、逆に${name2}さんの顔色をうかがいすぎると、対等な関係が崩れて一気に都合のいい関係へ転落します。嫌なことは最初から「NO」と言える関係を作ってください。`
      : `【辛口総評・気をつけるべきこと】ハッキリ言ってお二人は、ただ感情のままに付き合うと「価値観の押し付け合い」と「我慢比べ」になりやすい組み合わせです。${name1}さんが一人で気疲れして消耗するパターンに入りやすいため、相手を変えようと努力するのはやめてください。「近づきすぎず、一定の距離を保つこと」が自分を守る最大の防御策です。`,
    unrecommendedTraits: `【辛口警告・こんな相手ならおすすめできません】もし${name2}さんに「①話し合いから逃げてだんまりを決め込む」「②自分の非を認めずあなたのせいにする（モラハラ気質）」「③お金・異性関係・時間のルーズさが直らない」という特徴が1つでもあるなら、どんなに好きでもおすすめできません。あなたの大切な時間と運気を吸い取られる前に、冷静に一線を引いてください。`
  };

  return {
    person1: { name: name1, star: star1, reisuiStar: reisuiStar1, dayPillar: pillar1.day },
    person2: { name: name2, star: star2, reisuiStar: reisuiStar2, dayPillar: pillar2.day },
    score: overallScore,
    overall: overallDetail.overall,
    romance: overallDetail.romance,
    work: overallDetail.work,
    communication: overallDetail.communication,
    methods: {
      overall: overallDetail,
      reisui: reisuiDetail,
      fourPillars: fourPillarsDetail,
      nineStar: nineStarDetail
    }
  };
}

export function calculateCoupleFortune(
  birthdate1: string, name1: string,
  birthdate2: string, name2: string
): FortuneResult {
  const f1 = calculateFortune(birthdate1, name1);
  const f2 = calculateFortune(birthdate2, name2);

  // 100年分の総合スコアをマージ
  const hundredYears: PeriodData[] = f1.flows.hundredYears.map((y1, idx) => {
    const y2 = f2.flows.hundredYears[idx] || y1;
    const avgStageScore = Math.round((y1.stage.score + y2.stage.score) / 2);
    
    let combinedStage = BIORHYTHM_CYCLE[0];
    let minDiff = 999;
    for (const s of BIORHYTHM_CYCLE) {
      const diff = Math.abs(s.score - avgStageScore);
      if (diff < minDiff) {
        minDiff = diff;
        combinedStage = s;
      }
    }

    const mergeScore = (s1: Score, s2: Score): Score => ({
      value: Math.round((s1.value + s2.value) / 2),
      detail: `【${name1}】${s1.detail}\n【${name2}】${s2.detail}`,
      caution: `【注意】${s1.caution}`,
      recommendation: `【開運アドバイス】二人のタイミングを合わせて行動すると吉運が倍増します。`
    });

    return {
      period: y1.period,
      periodValue: y1.periodValue,
      age: y1.age,
      stage: combinedStage,
      stageReisui: y1.stageReisui,
      stageFourPillars: y1.stageFourPillars,
      stageNineStar: y1.stageNineStar,
      romance: mergeScore(y1.romance, y2.romance),
      work: mergeScore(y1.work, y2.work),
      family: mergeScore(y1.family, y2.family),
      marriage: mergeScore(y1.marriage, y2.marriage),
      health: mergeScore(y1.health, y2.health),
      months: y1.months?.map((m1, mIdx) => {
        const m2 = y2.months?.[mIdx] || m1;
        return {
          ...m1,
          stage: combinedStage,
          romance: mergeScore(m1.romance, m2.romance),
          work: mergeScore(m1.work, m2.work),
          family: mergeScore(m1.family, m2.family),
          marriage: mergeScore(m1.marriage, m2.marriage),
          health: mergeScore(m1.health, m2.health),
        };
      })
    };
  });

  const compatibility = calculateCompatibility(birthdate1, name1, birthdate2, name2);

  return {
    nature: f1.nature,
    partnerNature: f2.nature,
    compatibility,
    fortuneExplanations: f1.fortuneExplanations,
    flows: { hundredYears },
    turningPoints: f1.turningPoints
  };
}

// ----------------------------------------------------
// 占術別・相性の良い星回り＆おすすめできない星回り（算出基準付き）
// ----------------------------------------------------
export interface CompatibleStarEntry {
  starName: string;
  relationLabel: string;
  birthTargetExamples: string;
  reason: string;
}

export interface UnrecommendedStarEntry {
  starName: string;
  relationLabel: string;
  birthTargetExamples: string;
  harshReason: string;
}

export interface MethodCompatibleStarsInfo {
  methodKey: 'nineStar' | 'fourPillars' | 'reisui';
  methodName: string;
  basisType: '生まれ年（立春基準）' | '生年月日（生まれた日の干支）' | '生年月日（年・月・日の運命数）';
  basisSummary: string;
  yourStarLabel: string;
  goodStars: CompatibleStarEntry[];
  badStars: UnrecommendedStarEntry[];
  harshWarningSummary: string;
}

export interface AllMethodsCompatibleStars {
  nineStar: MethodCompatibleStarsInfo;
  fourPillars: MethodCompatibleStarsInfo;
  reisui: MethodCompatibleStarsInfo;
}

const NINE_STAR_BIRTH_YEARS: Record<string, string> = {
  '一白水星': '1963 / 1972 / 1981 / 1990 / 1999 / 2008年生まれ',
  '二黒土星': '1962 / 1971 / 1980 / 1989 / 1998 / 2007年生まれ',
  '三碧木星': '1961 / 1970 / 1979 / 1988 / 1997 / 2006年生まれ',
  '四緑木星': '1960 / 1969 / 1978 / 1987 / 1996 / 2005年生まれ',
  '五黄土星': '1959 / 1968 / 1977 / 1986 / 1995 / 2004年生まれ',
  '六白金星': '1958 / 1967 / 1976 / 1985 / 1994 / 2003年生まれ',
  '七赤金星': '1957 / 1966 / 1975 / 1984 / 1993 / 2002年生まれ',
  '八白土星': '1956 / 1965 / 1974 / 1983 / 1992 / 2001年生まれ',
  '九紫火星': '1955 / 1964 / 1973 / 1982 / 1991 / 2000年生まれ',
};

const BRANCH_BIRTH_YEARS: Record<string, string> = {
  '子': '子年（1972 / 1984 / 1996 / 2008年）',
  '丑': '丑年（1973 / 1985 / 1997 / 2009年）',
  '寅': '寅年（1974 / 1986 / 1998 / 2010年）',
  '卯': '卯年（1975 / 1987 / 1999 / 2011年）',
  '辰': '辰年（1976 / 1988 / 2000 / 2012年）',
  '巳': '巳年（1977 / 1989 / 2001 / 2013年）',
  '午': '午年（1978 / 1990 / 2002 / 2014年）',
  '未': '未年（1979 / 1991 / 2003 / 2015年）',
  '申': '申年（1980 / 1992 / 2004 / 2016年）',
  '酉': '酉年（1969 / 1981 / 1993 / 2005年）',
  '戌': '戌年（1970 / 1982 / 1994 / 2006年）',
  '亥': '亥年（1971 / 1983 / 1995 / 2007年）',
};

export function getCompatibleStarsInfo(nature: FortuneResult['nature']): AllMethodsCompatibleStars {
  // 1. 九星気学（生まれ年＝立春基準）
  const myStar = nature.nineStar.honmeiStar;
  const starElemMap: Record<string, '水' | '土' | '木' | '金' | '火'> = {
    '一白水星': '水', '二黒土星': '土', '三碧木星': '木', '四緑木星': '木',
    '五黄土星': '土', '六白金星': '金', '七赤金星': '金', '八白土星': '土', '九紫火星': '火',
  };
  const elemStarsMap: Record<'水' | '土' | '木' | '金' | '火', string[]> = {
    '水': ['一白水星'],
    '土': ['二黒土星', '五黄土星', '八白土星'],
    '木': ['三碧木星', '四緑木星'],
    '金': ['六白金星', '七赤金星'],
    '火': ['九紫火星'],
  };
  const myElem = starElemMap[myStar] || '水';
  const parentElemMap: Record<'水' | '土' | '木' | '金' | '火', '水' | '土' | '木' | '金' | '火'> = {
    '水': '金', '木': '水', '火': '木', '土': '火', '金': '土',
  };
  const childElemMap: Record<'水' | '土' | '木' | '金' | '火', '水' | '土' | '木' | '金' | '火'> = {
    '水': '木', '木': '火', '火': '土', '土': '金', '金': '水',
  };
  const attackerElemMap: Record<'水' | '土' | '木' | '金' | '火', '水' | '土' | '木' | '金' | '火'> = {
    '水': '土', '土': '木', '木': '金', '金': '火', '火': '水',
  };
  const targetElemMap: Record<'水' | '土' | '木' | '金' | '火', '水' | '土' | '木' | '金' | '火'> = {
    '水': '火', '火': '金', '金': '木', '木': '土', '土': '水',
  };

  const parentStars = elemStarsMap[parentElemMap[myElem]];
  const childStars = elemStarsMap[childElemMap[myElem]];
  const biwaStars = elemStarsMap[myElem];
  const attackerStars = elemStarsMap[attackerElemMap[myElem]];
  const targetStars = elemStarsMap[targetElemMap[myElem]];

  const nsGood: CompatibleStarEntry[] = [
    {
      starName: parentStars.join('・'),
      relationLabel: '相生（あなたを助け運気を上げる大吉星）',
      birthTargetExamples: parentStars.map(s => `${s}（${NINE_STAR_BIRTH_YEARS[s]}）`).join(' ／ '),
      reason: `あなたの星（${myStar}）に無条件でエネルギーを与えてくれる最高の相性です。困った時に必ず助けてくれ、一緒にいるだけで精神的にも経済的にも安定します。`,
    },
    {
      starName: childStars.join('・'),
      relationLabel: '相生（あなたが力を引き出せる好相性）',
      birthTargetExamples: childStars.map(s => `${s}（${NINE_STAR_BIRTH_YEARS[s]}）`).join(' ／ '),
      reason: `あなたが自然体でサポートでき、相手からも深く感謝される相生関係です。結婚や長期的なパートナーとして温かい絆が育ちます。`,
    },
    {
      starName: biwaStars.join('・'),
      relationLabel: '比和（価値観・ペースが一致する同志）',
      birthTargetExamples: biwaStars.map(s => `${s}（${NINE_STAR_BIRTH_YEARS[s]}）`).join(' ／ '),
      reason: `同じ「${myElem}」の気を持つため、言葉にしなくても空気感や笑いのツボが合う居心地の良い相手です。`,
    },
  ];

  const nsBad: UnrecommendedStarEntry[] = [
    {
      starName: attackerStars.join('・'),
      relationLabel: '【辛口・相剋】あなたを抑えつけ消耗させる要注意星',
      birthTargetExamples: attackerStars.map(s => `${s}（${NINE_STAR_BIRTH_YEARS[s]}）`).join(' ／ '),
      harshReason: `五行であなたの「${myElem}」を剋する（潰す）星回りです。最初は頼もしく見えても、付き合ううちに相手のペースや自己中心的な都合に振り回され、あなたの自信と運気が吸い取られます。モラハラ的・高圧的な態度が見えるなら絶対におすすめできません。`,
    },
    {
      starName: targetStars.join('・'),
      relationLabel: '【辛口・相剋】価値観が衝突しイライラが絶えない星',
      birthTargetExamples: targetStars.map(s => `${s}（${NINE_STAR_BIRTH_YEARS[s]}）`).join(' ／ '),
      harshReason: `あなたが相手を剋する配置のため、相手の言動やルーズさにあなたが我慢できなくなり、キツく当たって泥沼のケンカになりやすい相性です。あなたが一生尻拭いをする羽目になりやすいため、甘い言葉に騙されないでください。`,
    },
  ];

  // 2. 四柱推命（生年月日の日干・日支がメイン、十二支は生まれ年でも補助判定可）
  const myDayStem = nature.fourPillars?.dayStem || '甲';
  const myDayPillar = nature.fourPillars?.pillars?.day || '甲子';
  const myDayBranch = myDayPillar.charAt(1) || '子';

  const kangoMap: Record<string, { stem: string; desc: string }> = {
    '甲': { stem: '己（つちのと・田園の土）', desc: '甲（大樹）が己（大地）に深く根を張る、四柱推命で最高峰の結婚・パートナー相性' },
    '乙': { stem: '庚（かのえ・鋼鉄の剣）', desc: '乙（草花）と庚（金属）が強く惹かれ合い、互いになくてはならない唯一無二の干合相性' },
    '丙': { stem: '辛（かのと・宝石）', desc: '丙（太陽）が辛（宝石）を輝かせる、華やかで劇的に惹かれ合う運命の干合相性' },
    '丁': { stem: '壬（みずのえ・大海）', desc: '丁（灯火）が壬（海）の水面に美しく映える、精神的な結びつきが極めて強い干合相性' },
    '戊': { stem: '癸（みずのと・慈雨）', desc: '戊（山岳）に癸（恵みの雨）が降り注ぎ豊かな自然を育む、安定感抜群の干合相性' },
    '己': { stem: '甲（きのえ・大樹）', desc: '己（大地）が甲（大樹）をしっかり支え、頼り頼られる最高峰の干合相性' },
    '庚': { stem: '乙（きのと・草花）', desc: '庚（鋼鉄）の強さを乙（草花）の優しさが包み込む、離れがたい魅力の干合相性' },
    '辛': { stem: '丙（ひのえ・太陽）', desc: '辛（宝石）の魅力を丙（太陽）が最大限に引き出してくれる、大吉の干合相性' },
    '壬': { stem: '丁（ひのと・灯火）', desc: '壬（大海）のスケール感を丁（灯火）が温かく照らし導く、魂の干合相性' },
    '癸': { stem: '戊（つちのえ・山岳）', desc: '癸（雨露）を戊（大きな山）が堂々と受け止めて守ってくれる、安心感最高の干合相性' },
  };

  const stemKillerMap: Record<string, { stem: string; desc: string }> = {
    '甲': { stem: '庚（かのえ・鋼鉄の斧）', desc: '大樹（甲）を斧（庚）でバッサリ切り倒す関係。相手の言葉のキツさに深く傷つけられやすい相性' },
    '乙': { stem: '辛（かのと・ハサミ/宝石）', desc: '草花（乙）を刃物（辛）で摘み取る関係。プライドの高い相手に神経をすり減らされやすい相性' },
    '丙': { stem: '壬（みずのえ・大水）', desc: '太陽（丙）を豪雨・大水（壬）が覆い隠す関係。あなたの明るさややる気を奪われやすい相性' },
    '丁': { stem: '癸（みずのと・雨）', desc: 'ともし火（丁）を雨（癸）が消してしまう関係。相手のネガティブさや干渉で心が消沈しやすい相性' },
    '戊': { stem: '甲（きのえ・大樹）', desc: '山（戊）の養分を大樹（甲）が吸い尽くす関係。都合よく利用されて疲れ果てやすい相性' },
    '己': { stem: '乙（きのと・草花）', desc: '田畑（己）に草（乙）が絡みつく関係。相手の優柔不断さや依存心に振り回されやすい相性' },
    '庚': { stem: '丙（ひのえ・猛火）', desc: '鋼（庚）を烈火（丙）で溶かす関係。感情の起伏が激しい相手に主導権を握られやすい相性' },
    '辛': { stem: '丁（ひのと・火）', desc: '宝石（辛）を火（丁）で炙って曇らせる関係。細かい嫌味や束縛であなたの輝きが失われやすい相性' },
    '壬': { stem: '戊（つちのえ・堤防の土）', desc: '大海（壬）を巨大な堤防（戊）でせき止める関係。自由を奪われ息苦しさを感じやすい相性' },
    '癸': { stem: '己（つちのと・泥土）', desc: '清らかな水（癸）が泥（己）で濁る関係。相手のだらしなさや愚痴に巻き込まれて運気が落ちる相性' },
  };

  const shigoBranchMap: Record<string, string> = {
    '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯',
    '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午',
  };
  const sangoBranchMap: Record<string, string[]> = {
    '申': ['子', '辰'], '子': ['申', '辰'], '辰': ['申', '子'],
    '寅': ['午', '戌'], '午': ['寅', '戌'], '戌': ['寅', '午'],
    '亥': ['卯', '未'], '卯': ['亥', '未'], '未': ['亥', '卯'],
    '巳': ['酉', '丑'], '酉': ['巳', '丑'], '丑': ['巳', '酉'],
  };
  const chuuBranchMap: Record<string, string> = {
    '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅',
    '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
  };

  const shigoB = shigoBranchMap[myDayBranch] || '丑';
  const sangoBs = sangoBranchMap[myDayBranch] || ['申', '辰'];
  const chuuB = chuuBranchMap[myDayBranch] || '午';
  const kangoInfo = kangoMap[myDayStem] || kangoMap['甲'];
  const killerInfo = stemKillerMap[myDayStem] || stemKillerMap['甲'];

  const fpGood: CompatibleStarEntry[] = [
    {
      starName: `日干が「${kangoInfo.stem}」の人`,
      relationLabel: '干合（魂が引き寄せ合う最高峰の結婚相性）',
      birthTargetExamples: '【判定基準：生年月日】生まれた日の十干（日干）が該当するお相手',
      reason: `${kangoInfo.desc}です。理屈を超えて惹かれ合い、結婚や人生の伴侶としてこれ以上ない強い絆で結ばれます。`,
    },
    {
      starName: `十二支が「${shigoB}（支合）」または「${sangoBs.join('・')}（三合）」の人`,
      relationLabel: '支合・三合（現実面・生活リズムが噛み合う好相性）',
      birthTargetExamples: `【生年月日の日支 ＆ 生まれ年の干支でも判定可】${BRANCH_BIRTH_YEARS[shigoB]} ／ ${sangoBs.map(b => BRANCH_BIRTH_YEARS[b]).join(' ／ ')}`,
      reason: `あなたの日支（${myDayBranch}）と強く結びつく十二支です。生年月日の日柱にある人はもちろん、生まれ年の干支がこの相手でも、価値観や呼吸がピタリと合います。`,
    },
  ];

  const fpBad: UnrecommendedStarEntry[] = [
    {
      starName: `十二支が「${chuuB}（七冲・正面衝突）」の人`,
      relationLabel: '【辛口・七冲】価値観と生活習慣が真っ向衝突する危険相性',
      birthTargetExamples: `【生年月日の日支 ＆ 生まれ年の干支ともに要注意】${BRANCH_BIRTH_YEARS[chuuB]} または生まれた日の十二支が「${chuuB}」の人`,
      harshReason: `あなたの「${myDayBranch}」と正反対に位置し、激しくぶつかり合う「七冲」の相手です。最初は刺激的で惹かれても、同棲や結婚をするとお金の使い方・家族観・プライドが真っ向から衝突します。お互いに一歩も引かず泥沼の争いになりやすいため、おすすめできません。`,
    },
    {
      starName: `日干が「${killerInfo.stem}」の人`,
      relationLabel: '【辛口・相剋】あなたが精神的に追い詰められやすい要注意星',
      birthTargetExamples: '【判定基準：生年月日】生まれた日の十干（日干）が該当するお相手',
      harshReason: `${killerInfo.desc}。相手の前だと不思議と本音が言えなくなり、「私が我慢すればいい」と自己犠牲に陥りやすい危険な組み合わせです。`,
    },
  ];

  // 3. 令翠学（生年月日すべての数字から出す運命数・12支配星）
  const myReisui = nature.reisui?.star || '水星';
  const rIdx = Math.max(0, REISUI_STARS.indexOf(myReisui));
  const samePairStar = REISUI_STARS[rIdx % 2 === 0 ? rIdx + 1 : rIdx - 1] || myReisui;
  const oppStar = REISUI_STARS[(rIdx + 6) % 12] || REISUI_STARS[0];
  const goodHarmoniousStar1 = REISUI_STARS[(rIdx + 4) % 12] || REISUI_STARS[2];
  const goodHarmoniousStar2 = REISUI_STARS[(rIdx + 8) % 12] || REISUI_STARS[8];
  const badClashStar1 = REISUI_STARS[(rIdx + 3) % 12] || REISUI_STARS[3];
  const badClashStar2 = REISUI_STARS[(rIdx + 9) % 12] || REISUI_STARS[9];

  const reisuiGood: CompatibleStarEntry[] = [
    {
      starName: `${myReisui}・${samePairStar}`,
      relationLabel: '同気星・兄弟星（バイオリズムが同調する最高の伴侶）',
      birthTargetExamples: '【判定基準：生年月日】年・月・日の3つの数字すべてから算出する支配星',
      reason: `同じエレメントと12年周期のリズムを共有する星回りです。好調な時も休むべき時も感覚が一致するため、無理なく自然体で一生寄り添えます。`,
    },
    {
      starName: `${goodHarmoniousStar1}・${goodHarmoniousStar2}`,
      relationLabel: '三合調和星（運気と金運を押し上げ合う好相性）',
      birthTargetExamples: '【判定基準：生年月日】生年月日の運命数から算出される支配星',
      reason: `お互いのバイオリズムの谷（充電期）を自然にカバーし合える理想的な組み合わせです。一緒にいるとチャンスや金運が広がります。`,
    },
    {
      starName: `${oppStar}`,
      relationLabel: '対照星（自分にない視点を持つ最強バディ）',
      birthTargetExamples: '【判定基準：生年月日】生年月日の運命数から算出される支配星',
      reason: `宿星の円環で正反対に位置するため、あなたが見落とす死角を完璧に補ってくれます。お互いを尊重すれば仕事でも結婚でも強い味方になります。`,
    },
  ];

  const reisuiBad: UnrecommendedStarEntry[] = [
    {
      starName: `${badClashStar1}・${badClashStar2}`,
      relationLabel: '【辛口・乱気流相性】タイミングが噛み合わず足を引っ張られる星',
      birthTargetExamples: '【判定基準：生年月日】生年月日の運命数から算出される支配星',
      harshReason: `あなたが前に進みたい時に水を差されたり、あなたが疲れている時に限ってトラブルやワガママを持ち込まれやすい相性です。一緒にいた後にどっと疲労感が出るなら、あなたの運気を下げる相手なので距離を置いてください。`,
    },
  ];

  return {
    nineStar: {
      methodKey: 'nineStar',
      methodName: '九星気学',
      basisType: '生まれ年（立春基準）',
      basisSummary: '九星気学の本命星は「生まれ年（立春2月4日頃〜翌年節分まで）」だけで決まります。お相手の詳しい誕生日が分からなくても、生まれ年（西暦・年齢）さえ分かればその場で相性を判定できます！',
      yourStarLabel: `あなたの本命星：${myStar}（五行：${myElem}）`,
      goodStars: nsGood,
      badStars: nsBad,
      harshWarningSummary: `【九星気学の辛口鉄則】${attackerStars.join('・')}年生まれの相手で、少しでも「上から目線・話を聞かない・謝らない」態度がある人は、あなたを都合よく使って運気を奪うため絶対におすすめできません。`,
    },
    fourPillars: {
      methodKey: 'fourPillars',
      methodName: '四柱推命',
      basisType: '生年月日（生まれた日の干支）',
      basisSummary: '四柱推命の本格的な相性は、生まれ年ではなく「生年月日すべてから算出する生まれた日の星（日干・日支）」で決まります（※十二支の相性は、相手の「生まれ年の干支」でも補助的に見ることができます）。',
      yourStarLabel: `あなたの日柱：${myDayPillar}（日干：${myDayStem} ／ 日支：${myDayBranch}）`,
      goodStars: fpGood,
      badStars: fpBad,
      harshWarningSummary: `【四柱推命の辛口鉄則】「${chuuB}年（または${chuuB}の日）」生まれの相手や、日干「${killerInfo.stem.slice(0, 1)}」の相手とは、言葉の端々やお金の感覚で激しく衝突しがちです。情に流されて我慢し続けると心が壊れるため要注意です。`,
    },
    reisui: {
      methodKey: 'reisui',
      methodName: '令翠学',
      basisType: '生年月日（年・月・日の運命数）',
      basisSummary: '令翠学の12支配星は、生まれ年だけでは決まらず「生年月日（年・月・日の3つの数字の掛け合わせ）」から運命数を割り出して判定します。必ずお相手の正確な生年月日で見てください。',
      yourStarLabel: `あなたの支配星：${myReisui}（${nature.reisui?.yinYang || ''}）`,
      goodStars: reisuiGood,
      badStars: reisuiBad,
      harshWarningSummary: `【令翠学の辛口鉄則】「${badClashStar1}・${badClashStar2}」を持つ相手や、現在「充電期（冬の運気）」に入っていて自暴自棄になっている相手に深入りすると、あなたの運気まで道連れに急降下します。`,
    },
  };
}

// ----------------------------------------------------
// 初心者占い師向け・そのまま伝えられる総合ガイド生成
// ----------------------------------------------------
export interface HearingQuestionItem {
  question: string;
  purpose: string;
  followUpHint: string;
}

export interface NextSessionProposalItem {
  title: string;
  timingBadge: string;
  talkScript: string;
}

export interface HarshCompatibilityReview {
  title: string;
  harshCautions: string[]; // 気をつけた方がいいこと（辛口）
  unrecommendedPartnerTraits: string[]; // おすすめできない相手の特徴・危険サイン（辛口）
  talkScript: string; // そのまま使える辛口トーク例
}

export interface BeginnerFriendlyGuide {
  clientName: string;
  catchphrase: string;
  compatibleStars: AllMethodsCompatibleStars;
  harshCompatibilityReview: HarshCompatibilityReview;
  personality: {
    summary: string;
    strengths: string[];
    talkScript: string;
  };
  relationships: {
    cautions: string[];
    tips: string;
    talkScript: string;
  };
  work: {
    suitableJobs: string[];
    currentJobMatch: string;
    cautions: string;
    futureFlow: string;
    talkScript: string;
  };
  romance: {
    suitablePartner: string;
    partnerAdvice: string;
    cautions: string;
    futureFlow: string;
    talkScript: string;
  };
  family: {
    cautions: string;
    familyAdvice: string;
    futureFlow: string;
    talkScript: string;
  };
  health: {
    cautions: string;
    refreshTip: string;
    futureFlow: string;
    talkScript: string;
  };
  overall: {
    summary: string;
    keyPoint: string;
    talkScript: string;
  };
  troubleAdvice: {
    hasSpecificTrouble: boolean;
    empatheticOpening: string;
    concreteAdvice: string;
    actionSteps: string[];
    hearingQuestions: HearingQuestionItem[];
  };
  nextSessionProposals: NextSessionProposalItem[];
}

export function generateBeginnerGuide(
  result: FortuneResult,
  clientName: string,
  consultation?: {
    familyStructure?: string;
    crushOrPartner?: string;
    currentJob?: string;
    currentTroubles?: string;
    previousTroubles?: string;
    hearingMemo?: string;
  },
  partnerName?: string,
  isCompatibilityMode?: boolean
): BeginnerFriendlyGuide {
  const displayName = clientName ? `${clientName}さん` : 'お客様';
  const partnerDisplay = partnerName ? `${partnerName}さん` : 'お相手';
  const { nineStar, fourPillars, reisui, overall } = result.nature;

  const familyText = consultation?.familyStructure?.trim() || '';
  const partnerText = consultation?.crushOrPartner?.trim() || (partnerName ? `${partnerName}さん` : '');
  const jobText = consultation?.currentJob?.trim() || '';
  const troubleText = consultation?.currentTroubles?.trim() || '';
  const previousTroubleText = consultation?.previousTroubles?.trim() || '';
  const hearingMemoText = consultation?.hearingMemo?.trim() || '';

  const compatibleStars = getCompatibleStarsInfo(result.nature);

  // =========================================================================
  // 相性診断モード時：二人の相性の性質・総合鑑定ガイド（辛口警告付き）を生成
  // =========================================================================
  if (isCompatibilityMode && result.partnerNature) {
    const p2 = result.partnerNature;
    const comp = result.compatibility;
    const coupleLabel = `${displayName} × ${partnerDisplay}`;
    const p1Catch = fourPillars.dayStemNature || '自然体の輝き';
    const p2Catch = p2.fourPillars.dayStemNature || '誠実な輝き';
    const compScore = comp?.score ?? 80;

    // 1. 二人の性格と相性の本質
    const cPersonalitySummary = `${displayName}は「${p1Catch}（${nineStar.honmeiStar}・${reisui.star}）」、${partnerDisplay}は「${p2Catch}（${p2.nineStar.honmeiStar}・${p2.reisui.star}）」の性質を持っています。${comp?.overall || 'お互いにない魅力と課題を持った二人です。'}`;
    const cStrengths = [
      `${displayName}の本質：${nineStar.strengths[0] || '丁寧な気配り'}（反面、抱え込みやすい）`,
      `${partnerDisplay}の本質：${p2.nineStar.strengths[0] || 'マイペースな行動力'}（反面、頑固で不器用）`,
      `四柱推命（生年月日）：${comp?.methods.fourPillars.starPair || ''}`,
      `九星気学（生まれ年）：${comp?.methods.nineStar.starPair || ''}`,
    ];
    const cPersonalityTalk = `「お二人の生まれ持った性質と相性を見ると、${displayName}は『${p1Catch}』のように細やかに気を配るタイプ、一方の${partnerDisplay}は『${p2Catch}』のように自分のペースやこだわりを強く持ったタイプです。自分にないものを持っているからこそ強く惹かれ合いますが、実は『普通にしているだけで勝手に分かり合える』ような甘い相性ではありません。お互いの取扱説明書を知っておくことがすごく大事な二人ですよ。」`;

    // 2. 二人の人間関係・コミュニケーションで気をつけること（辛口）
    const cRelationshipCautions = [
      `【辛口】${displayName}が「嫌われたくない」と本音を飲み込み続け、${partnerDisplay}を増長させて「何をしても許される都合のいい人」に成り下がること`,
      `【辛口】${partnerDisplay}の言葉足らずやマイペースさを勝手に深読みして不安になり、感情的な長文LINEや試すような態度で自爆すること`,
      `【辛口】「言わなくても察してくれるはず」と期待して我慢を溜め込み、ある日突然キレて関係をぶち壊すこと`,
    ];
    const cRelationshipTips = `${comp?.methods.overall.harshCaution || comp?.communication || ''} 遠慮や察し合いは一切捨てて、ダメなことは最初から「それは嫌だ」と冷静に線を引くことが、結果的に${partnerDisplay}から大事にされる唯一の方法です。`;
    const cRelationshipTalk = `「少し辛口でお伝えしますね。お二人が一番気をつけないといけないのは、『${displayName}が我慢していい人を演じすぎること』です。${partnerDisplay}の星（${p2.nineStar.honmeiStar}・${p2.reisui.star}）は、相手が何でも受け入れてくれると思うと、悪気なくどんどん甘えて自己中心的になりやすいクセがあります。『察してほしい』は絶対に通用しない相手なので、嫌なことは最初から笑顔でハッキリ断るくらいの方が、かえって大事にされますよ。」`;

    // 3. 仕事・協力・お金の相性
    const cSuitableRoles = [
      `${displayName}の担当：${nineStar.suitableJobs[0] || '計画・管理・細かいケア'}`,
      `${partnerDisplay}の担当：${p2.nineStar.suitableJobs[0] || '推進・外回り・突破力'}`,
      `鉄則：お金の管理と決定権のルールを最初に紙に書いて決めること`,
    ];
    const cWorkMatch = `${comp?.work || ''} 二人で何かを進める時は、得意分野がはっきり分かれるため役割分担をすれば強いタッグになります。`;
    const cWorkCautions = `【辛口】お金の管理や責任の所在を「なあなあ」にすると必ず揉めます。特に大きな出費や契約事を${partnerDisplay}任せにせず、数字とルールはシビアに共有してください。`;
    const cWorkFutureFlow = `今年（2026年）は二人で具体的な目標金額や期限を決めると形になりやすい時期ですが、口約束だけで進めると途中でグダグダになるので注意してください。`;
    const cWorkTalk = `「お二人が仕事やお金の管理で協力する時は、『なあなあの口約束をしないこと』が鉄則です。得意なことが違うので役割分担をすればすごく強いのですが、同じ作業を一緒にやったりお金の管理を曖昧にすると、お互いにイライラして衝突します。最初から担当とルールをきっちり分けておくのが成功の秘訣ですよ。」`;

    // 4. 恋愛・パートナーシップ相性（辛口）
    const cRomanceSuitable = `${comp?.romance || ''}`;
    const cRomanceAdvice = `追いかけすぎると逃げる星回りです。${displayName}が相手中心の生活になるのをやめ、自分の仕事や趣味を楽しんで「少し捕まえにくい女性（男性）」でいる方が、${partnerDisplay}は本気で追いかけてきます。`;
    const cRomanceCautions = `【辛口】「好きだから何でも許す」「相手に合わせる」のは今すぐやめてください。連絡頻度やデートのドタキャン、曖昧な態度を許し続けると、一生セカンドや都合のいい関係から抜け出せなくなります。言葉ではなく「あなたのためにどれだけ時間と労力を使ったか」という行動だけを見て判断してください。`;
    const cRomanceFutureFlow = `今年から来年にかけて二人の関係に白黒がつきやすい転機が来ます。特に「${result.turningPoints.overall.marriage.year}」前後は、本物の縁なら結婚・進展し、偽物の縁なら自然淘汰される分岐点です。`;
    const cRomanceTalk = `「恋愛面もハッキリ辛口でお伝えしますね。${partnerDisplay}との恋で一番やってはいけないのは、『相手中心になって尽くしすぎること』です。${partnerDisplay}は、手に入ったと思うと安心しておろそかにしやすい星を持っています。もし相手が口先ばかりで誠実な行動が伴わないなら、追いかけずに一歩引いてください。それでも相手が必死に追いかけてくるかどうかで、本気度がはっきり分かりますよ。」`;

    // 5. 家庭・結婚相性（辛口）
    const cFamilyCautions = `【辛口】結婚や同棲をする場合、最初に家事・育児・生活費の分担を徹底的に決めておかないと、${displayName}ばかりがワンオペで全てを背負い込み、数年後に「こんなはずじゃなかった」と後悔する配置です。`;
    const cFamilyAdvice = `${familyText ? `現在のご家族環境（${familyText}）を踏まえても、` : ''}お互いに一人の時間と空間（別々の部屋や趣味の時間）を確保し、干渉しすぎない「自立型の家庭」を作れば長続きします。`;
    const cFamilyFutureFlow = `将来の話をした時に、${partnerDisplay}が具体的な時期や行動を示さずにはぐらかす場合は要注意です。今年中に具体的なライフプランを話し合えるかどうかが試金石になります。`;
    const cFamilyTalk = `「もしお二人が結婚や同居を考えるなら、愛だけで突っ走るのは危険です。${displayName}は家庭に入ると自分が無理をしてでも完璧にこなそうとしてしまいますが、それをやると${partnerDisplay}は何もしない人になってしまいます。結婚前に『お金の価値観』『家事の分担』『親族との距離感』をシビアに話し合って、ちゃんと向き合える相手かどうかを見極めてくださいね。」`;

    // 6. お互いの癒やし・健康＆メンタル支え合い運
    const cHealthCautions = `【辛口】${partnerDisplay}の不機嫌やストレスを${displayName}が真正面から受け止めすぎると、${displayName}の方が睡眠不足や胃腸の不調、自律神経の乱れで倒れてしまいます。相手の機嫌は相手の責任だと割り切ってください。`;
    const cHealthRefresh = `一緒にいて息が詰まる時は無理に会わず、別々に過ごしてリフレッシュする時間を取ることが二人の関係を長持ちさせます。`;
    const cHealthFutureFlow = `今年は感情の波が体調に直結しやすい年です。「会った後に元気が出るか、それともどっと疲れるか」をご自身の体でチェックしてください。`;
    const cHealthTalk = `「健康とメンタル面で気をつけてほしいのは、${partnerDisplay}のペースに巻き込まれて${displayName}が気疲れしてしまうことです。もしお相手と会った後に毎回どっと疲れたり、連絡を待つだけで眠れなくなるなら、それは今の距離感が間違っているサインです。まずはご自身の心と体の健康を最優先にしてくださいね。」`;

    // 7. 二人の総合相性運まとめ
    const cOverallSummary = `3占術（四柱推命・九星気学・令翠学）を統合すると、${coupleLabel}の相性スコアは${compScore}点です。惹かれ合う縁は強いものの、「お互いのエゴや甘えをぶつけ合うと一気に壊れ、自立して尊重し合えば最強のパートナーになる」というメリハリの激しい相性です。`;
    const cOverallKeyPoint = `「尽くしすぎない・察してちゃんにならない・ダメなことはNOと言う」の3つを守ることが、二人の関係を守る絶対条件です。`;
    const cOverallTalk = `「二人の相性のまとめです。お二人は強いご縁がありますが、それは『我慢すればうまくいく縁』ではなく、『対等に本音で向き合えるか試される縁』です。${displayName}が自分を犠牲にするのをやめて、堂々と自分の軸を持った時に初めて、${partnerDisplay}と本当に幸せな関係が築けますよ！」`;

    // 辛口・おすすめできない相手＆要注意ポイント総括
    const harshReview: HarshCompatibilityReview = {
      title: `【辛口診断】${partnerDisplay}との相性で気をつけるべきこと＆おすすめできない危険サイン`,
      harshCautions: [
        comp?.methods.fourPillars.harshCaution || '',
        comp?.methods.nineStar.harshCaution || '',
        comp?.methods.reisui.harshCaution || '',
      ].filter(Boolean),
      unrecommendedPartnerTraits: [
        `話し合いをしようとすると不機嫌になる・無視する・話をすり替えて${displayName}を悪者にする場合（モラハラ化の危険大）`,
        `「忙しい」「また今度ね」と口先だけで、3ヶ月以上具体的な行動や将来の約束を果たさない場合（都合のいい関係止まりの危険）`,
        `お金の貸し借り、ギャンブル、異性関係のルーズさ、または${displayName}の仕事や人間関係を否定して孤立させようとする場合（運気を奪う相剋の悪癖）`,
      ],
      talkScript: `「ここで占い師として、${displayName}が絶対に損をしないようにあえて辛口でお伝えしますね。お二人の星回りを見ると、もし${partnerDisplay}に『話し合いから逃げて不機嫌でコントロールしようとする』『口先だけで行動が伴わない』『自分の非を絶対に認めない』という態度があるなら、正直おすすめできません。そのまま我慢して付き合い続けると、${displayName}の運気も自己肯定感もどんどん削られてしまいます。逆に、耳の痛いことを伝えてもちゃんと向き合って行動を変えてくれるなら、本物のパートナーになります。ここを冷静に見極めてくださいね。」`,
    };

    // 8. 二人のお悩みに対する具体的なアドバイス ＆ ヒアリング質問提案
    const activeTrouble = troubleText || previousTroubleText;
    const cEmpatheticOpening = activeTrouble
      ? `お二人の関係に関する「${activeTrouble.replace(/\n/g, ' / ')}」というご相談について、甘い気休めではなく、二人の星回りから見た現実的かつ具体的な解決策をお伝えします。`
      : `${coupleLabel}の関係で後悔しないための具体的なアドバイスと、本音を見極めるヒアリング質問をご案内します。`;

    const cAdviceParagraphs: string[] = [];
    if (previousTroubleText && troubleText) {
      cAdviceParagraphs.push(
        `【前回のご相談からの変化】前回は「${previousTroubleText.replace(/\n/g, ' / ')}」について悩まれていましたが、今回「${troubleText}」という状況になっているのは、お二人の関係で「曖昧にしていた課題」にいよいよ決着をつける時期が来ているサインです。`
      );
    }
    if (activeTrouble) {
      cAdviceParagraphs.push(
        `【二人の星から見た辛口・現実的解決策】「${activeTrouble.replace(/\n/g, ' / ')}」というお悩みに対して、一番やってはいけないのは「私がもっと我慢すれば変わるかも」と待ち続けることです。${partnerDisplay}の星（${p2.nineStar.honmeiStar}・日干${p2.fourPillars.dayStem}・${p2.reisui.star}）は、言葉でハッキリ境界線を示されない限り、今のままでいいと甘え続ける性質があります。`
      );
    }
    cAdviceParagraphs.push(
      `【今月の具体的なアプローチ】感情的に責めたり泣いたりするのではなく、落ち着いたトーンで「私はこうしたい」「これが続くなら悲しいから距離を置く」と、短くハッキリ伝えて一歩引いてみてください。そこで相手が慌てて行動を改めるか、それとも逆ギレや逃亡をするかで、今後の価値が100%判明します。`
    );
    if (hearingMemoText) {
      cAdviceParagraphs.push(
        `【ヒアリング内容（${hearingMemoText}）を踏まえた補足】今のお話を聞く限り、${displayName}がかなり気を使って消耗されています。期限（いつまでにどうならなければ次へ行くか）を心の中で決めて動くことが何より大切です。`
      );
    }

    const cActionSteps = [
      `${partnerDisplay}の「言葉」ではなく「直近1ヶ月の実際の行動」だけを紙に書き出して冷静に採点する`,
      `相手に合わせすぎるのをやめ、連絡のペースや会う頻度を「${displayName}が心地よいペース」に引き戻す`,
      `どうしても譲れない条件と期限（例：〇月までに進展・改善がなければ距離を置く）を自分の中で決める`,
    ];

    const cHearingQuestions: HearingQuestionItem[] = [
      {
        question: `「ぶっちゃけでお聞きしますが、${partnerDisplay}と一緒にいる時、『安心感・幸せ』と『不安・気疲れ』の割合は何対何くらいですか？」`,
        purpose: 'クライアントが我慢や執着でボロボロになっていないか、現実の消耗度合いを直視してもらうため',
        followUpHint: '不安や気疲れが半分を超えているなら、「それは相性の悪癖（相剋）が出ています。今のやり方を変える必要がありますよ」と辛口で切り込んでください。',
      },
      {
        question: `「これまで${partnerDisplay}に不満やお願いを伝えた時、相手は『ちゃんと話し合って行動を変えてくれる人』でしたか？ それとも『不機嫌になる・はぐらかす人』でしたか？」`,
        purpose: 'おすすめできない相手（モラハラ・逃亡型・口先だけ型）かどうかを判定するため',
        followUpHint: '後者だった場合は「星回りから見ても、あなたが我慢し続けるとどんどん悪化します。一度毅然と突き放すくらいが正解です」と伝えてください。',
      },
      {
        question: `「もし親友が今の${displayName}と全く同じ状況で悩んでいたら、${displayName}はその親友に『その人と付き合い続けなよ』と勧めますか？ それとも『やめておきなよ』と止めますか？」`,
        purpose: '恋愛フィルターを外して、客観的に相手がおすすめできる人物か気づいてもらうため',
        followUpHint: '「やめておきなよと言う」と答えたら、「それが${displayName}の本当の直感ですよ！」と背中を押してあげてください。',
      },
      {
        question: `「半年後・1年後までに${partnerDisplay}との関係がどう変わっていなかったら、きっぱり見切りをつけますか？」`,
        purpose: 'ダラダラと都合のいい関係が続くのを防ぎ、次回の鑑定日（決断の時期）を設定するため',
        followUpHint: '運気の転機（来月や数ヶ月後）を期限に設定し、「そこまでに相手の行動がどう変わるか一緒に見極めましょう」と提案してください。',
      },
    ];

    const nextMonthInfo = result.fortuneExplanations.overall.nextMonth;
    const cNextProposals: NextSessionProposalItem[] = [
      {
        title: '① 一歩引いた後の「相手の本性・反応チェック」の提案',
        timingBadge: '2週間〜1ヶ月後がおすすめ',
        talkScript: `「今日お話しした通り、少し尽くすのをやめて一歩引いてみると、${partnerDisplay}の『本当の人間性と本気度』が必ず行動に出ます。2週間〜1ヶ月後にその反応を教えていただければ、このまま進むべきか、見切りをつけるべきかハッキリ判定できますので、また作戦会議に来てくださいね！」`,
      },
      {
        title: '② 二人の運気がぶつかる・動く来月の転機に合わせた提案',
        timingBadge: `${nextMonthInfo.period}頃がおすすめ`,
        talkScript: `「来月（${nextMonthInfo.period}）はお二人の関係にとって白黒がつきやすい重要な時期に入ります。感情的に動くと失敗しやすい月なので、動く前に『いつ・どんなLINEを送るか』を一緒に決めに、来月頭にまたいらしてください！」`,
      },
      {
        title: '③ 本当に相性の良い「別の候補・新しい出会い」の時期鑑定の提案',
        timingBadge: '次回テーマの予告',
        talkScript: `「今回は${partnerDisplay}との相性を辛口も含めてしっかり見ましたが、実は${displayName}には本来もっと無条件で愛されて運気を上げてくれる『相生・干合の星回り』のお相手も存在します。次回は${partnerDisplay}の経過を見つつ、${displayName}が本当に幸せになれる最高の出会いの時期も詳しく占ってみましょう！」`,
      },
    ];

    return {
      clientName: coupleLabel,
      catchphrase: `${coupleLabel}の相性統合テーマ`,
      compatibleStars,
      harshCompatibilityReview: harshReview,
      personality: {
        summary: cPersonalitySummary,
        strengths: cStrengths,
        talkScript: cPersonalityTalk,
      },
      relationships: {
        cautions: cRelationshipCautions,
        tips: cRelationshipTips,
        talkScript: cRelationshipTalk,
      },
      work: {
        suitableJobs: cSuitableRoles,
        currentJobMatch: cWorkMatch,
        cautions: cWorkCautions,
        futureFlow: cWorkFutureFlow,
        talkScript: cWorkTalk,
      },
      romance: {
        suitablePartner: cRomanceSuitable,
        partnerAdvice: cRomanceAdvice,
        cautions: cRomanceCautions,
        futureFlow: cRomanceFutureFlow,
        talkScript: cRomanceTalk,
      },
      family: {
        cautions: cFamilyCautions,
        familyAdvice: cFamilyAdvice,
        futureFlow: cFamilyFutureFlow,
        talkScript: cFamilyTalk,
      },
      health: {
        cautions: cHealthCautions,
        refreshTip: cHealthRefresh,
        futureFlow: cHealthFutureFlow,
        talkScript: cHealthTalk,
      },
      overall: {
        summary: cOverallSummary,
        keyPoint: cOverallKeyPoint,
        talkScript: cOverallTalk,
      },
      troubleAdvice: {
        hasSpecificTrouble: Boolean(activeTrouble || hearingMemoText),
        empatheticOpening: cEmpatheticOpening,
        concreteAdvice: cAdviceParagraphs.join('\n\n'),
        actionSteps: cActionSteps,
        hearingQuestions: cHearingQuestions,
      },
      nextSessionProposals: cNextProposals,
    };
  }

  // 1人用ガイドでも「辛口・おすすめできない相手＆要注意ポイント」を生成
  const singleHarshReview: HarshCompatibilityReview = {
    title: `【辛口警告】${displayName}が絶対におすすめできない相手・気をつけるべき恋愛の罠`,
    harshCautions: [
      compatibleStars.nineStar.harshWarningSummary,
      compatibleStars.fourPillars.harshWarningSummary,
      compatibleStars.reisui.harshWarningSummary,
    ],
    unrecommendedPartnerTraits: [
      `あなたの優しさと責任感につけ込んで、お金・家事・感情のケアをすべて丸投げしてくる依存体質な相手`,
      `機嫌が悪いと黙り込んだり高圧的な態度を取り、「お前が悪い」と罪悪感を植え付けてくるモラハラ気質の相手`,
      `口先では「好き」「大事にする」と言いながら、約束や時間を守らず、あなたを不安にさせてばかりの相手`,
    ],
    talkScript: `「ここで、${displayName}が変な相手に引っかかって苦労しないように、あえて辛口でお伝えしますね。${displayName}は優しくて我慢強いので、『私が支えてあげなきゃ』とダメンズや自己中心的な人を引き寄せやすい一面があります。特に上記に出ている『相剋・七冲』の星回り（生まれ年・生年月日）の人で、少しでも高圧的だったりお金や時間にルーズな人は絶対におすすめできません！${displayName}を本当に幸せにするのは、不安にさせる人ではなく、行動で安心をくれる人だけですよ。」`,
  };

  // 専門用語を日常語に変換したキャッチフレーズ
  const natureCatch = fourPillars.dayStemNature || '自然体の輝き';
  const cleanStrengths = [
    ...(nineStar.strengths.slice(0, 2)),
    ...(fourPillars.strengths.slice(0, 1)),
    ...(reisui.strengths.slice(0, 1)),
  ];

  // 1. 性格
  const personalitySummary = `${displayName}は、「${natureCatch}」のように芯がしっかりしていて、周りから自然と頼りにされる魅力を持った方です。普段は穏やかで気配り上手ですが、自分の中に確かなこだわりと責任感を持っています。`;
  const personalityTalk = `「${displayName}の生まれ持った性質を一言でいうと、『優しさと芯の強さをあわせ持った頑張り屋さん』です。周りからは落ち着いていて頼りになる人に見られやすいですが、実は繊細で、人の気持ちをすごくよく察する方ではないですか？ 一度やると決めたことは最後までやり抜く素晴らしい力を持っていますよ。」`;

  // 2. 人間関係で気をつけること
  const relationshipCautions = [
    '周りの空気を読みすぎて、自分の本音や「しんどい」という気持ちを我慢してしまうこと',
    '責任感が強いあまり、「自分がやった方が早い」と一人で抱え込んでしまうこと',
    '相手に気を遣いすぎて疲れてしまい、ある日突然すべての連絡を遮断したくなること',
  ];
  const relationshipTips = `${nineStar.communication} 特に「全部自分で背負わなくていい」と心に決めて、7割くらいの力で人と接すると人間関係がぐっと楽になります。`;
  const relationshipTalk = `「人間関係で一番気をつけてほしいのは、『いい人を頑張りすぎないこと』です。${displayName}は相手の顔色や空気をすぐ察知できるので、無意識のうちに自分の言いたいことを飲み込んでしまいがちです。頼まれると断れないところがあるので、『今はここまでなら手伝えるよ』と最初に線を引くだけで、ストレスが劇的に減りますよ。」`;

  // 3. 仕事運
  const suitableJobsList = Array.from(new Set([
    ...nineStar.suitableJobs.slice(0, 2),
    ...fourPillars.suitableJobs.slice(0, 2),
    ...reisui.suitableJobs.slice(0, 1),
  ]));
  const currentJobMatch = jobText
    ? `現在のお仕事（${jobText}）では、${displayName}の「丁寧な気配り」と「責任感の強さ」が現場の信頼を支える大きな武器になります。言われた作業をこなすだけでなく、独自の工夫や人へのフォロー役で特に評価が高まります。`
    : `${fourPillars.suitableJobDetail} 自分のペースで専門性を高められる環境や、人から直接「ありがとう」と感謝される役割で才能が開花します。`;
  const workCautions = `完璧を求めすぎてオーバーワークになりやすい点に注意してください。「80点できたら十分合格」と考えて、周囲にうまく頼ることが仕事運アップの鍵です。`;
  const workFutureFlow = `今年（2026年）は「これまでの頑張りが評価され、次のステージへ道が開ける流れ」に入っています。${overall.yearFlows.thisYear.work} 来年（2027年）に向けては、さらに自分の得意分野を伸ばすチャンスが広がります。`;
  const workTalk = jobText
    ? `「お仕事運についてお伝えしますね。今の『${jobText}』というお仕事でも、${displayName}の面倒見の良さと丁寧さはすごく活かされていますよ。気をつけることは、真面目すぎて人の分まで仕事を抱え込んでしまうこと。今年はこれまでの努力が認められやすい追い風の時期なので、一人で無理をせず周りを巻き込むと、さらに良い流れに乗れますよ。」`
    : `「お仕事運を見ると、${displayName}は人をサポートしたり、専門的なスキルをコツコツ磨くお仕事がすごく向いています。気をつけることは、完璧主義になって自分を追い込みすぎないこと。今年はこれまでの頑張りが形になりやすい時期なので、新しい挑戦や環境の見直しにもとても良い流れが来ていますよ。」`;

  // 4. 恋愛運
  const suitablePartnerDesc = `表面的なノリの良さよりも、「言葉に裏表がなく誠実な人」「${displayName}の頑張りを認めて、穏やかに話を聞いてくれる包容力のある人」と相性が抜群です。`;
  const partnerAdvice = partnerText
    ? `お相手（${partnerText}）との関係では、遠慮して本音を隠すよりも「私はこうしてもらえると嬉しいな」と素直に可愛く伝えることが二人の距離をぐっと縮めます。`
    : `これから出会うお相手は、最初から燃え上がるような刺激的な恋よりも、「一緒にいてホッとする」「自然体で話せる」と感じる人の中に本命が隠れています。`;
  const romanceCautions = `相手のペースに合わせすぎて自分の気持ちを後回しにしたり、「どうせ言ってもわかってくれない」とすねて心のシャッターを閉めてしまうことに気をつけましょう。`;
  const romanceFutureFlow = `${overall.yearFlows.thisYear.romance} 特に今後の婚期・パートナー運の大きな波として「${result.turningPoints.overall.marriage.year}」前後に強い追い風が巡ってきます。`;
  const romanceTalk = partnerText
    ? `「恋愛運についてですね。${displayName}は本来、誠実で穏やかに見守ってくれるお相手ととても相性が良い方です。今気になっている『${partnerText}』とのことでも、嫌われないようにと我慢しすぎるより、嬉しいことや小さなお願いを素直に言葉にするのがポイントです。今年は心の距離が深まりやすい良い運気ですよ。」`
    : `「恋愛運を見ると、${displayName}に向いているのは、刺激的で振り回してくる人よりも『穏やかで誠実に向き合ってくれる安心感のある人』です。気をつけることは、相手に気を遣いすぎて疲れてしまうこと。素の自分で笑える相手を選ぶと、今年から来年にかけてとても温かいご縁が育っていきますよ。」`;

  // 5. 家庭運
  const familyCautions = `家族や身近な人に対して「私がしっかりしなきゃ」と母親・大黒柱のように背負い込みすぎないことが大切です。家族だからこそ、弱音や甘えを見せることで家庭内の空気が柔らかくなります。`;
  const familySpecificAdvice = familyText
    ? `現在の家族構成（${familyText}）の中でも、${displayName}が家庭の空気を明るくする要（かなめ）になっています。少し自分のための一人時間や息抜きの時間を作ることで、ご家族にもさらに優しく接することができます。`
    : `家庭やプライベートな空間を「自分が一番リラックスできる居場所」に整えることで、外での仕事運や対人運も大きく底上げされます。`;
  const familyFutureFlow = `今年は家族間の絆が深まり、お祝い事や嬉しいニュースが増えやすい温かい流れです。来年に向けては、住環境を整えたり家族で新しい習慣を始めるとさらに運気が安定します。`;
  const familyTalk = familyText
    ? `「家庭運についてですが、今『${familyText}』という環境の中で、${displayName}がすごく頑張って家の空気を支えていらっしゃいますね。気をつけることは、家族のために自分のことを一番後回しにしてしまうこと。${displayName}が笑顔でリラックスしていることが家族全体の運気を上げる一番の鍵なので、家事や役割は少しずつ手抜きして大丈夫ですよ。」`
    : `「家庭運はとても温かい星を持っています。気をつけることは、身内に対してほど遠慮して我慢するか、逆に言わなくていい一言を我慢の限界でぶつけてしまうこと。日頃から『ありがとう』と『ちょっと手伝って』をこまめに伝えると、これからさらに居心地の良い家庭運になっていきますよ。」`;

  // 6. 健康運
  const healthCautions = `気疲れからくる「睡眠の質の低下」「胃腸の疲れ」「首・肩のこり・冷え」に出やすい体質です。体が疲れているのに気力で動けてしまうため、早めの休養が何より大切です。`;
  const healthRefreshTip = `湯船にゆっくり浸かって体を温めること、スマホを置いて頭を空っぽにする時間を作ること、自然の多い場所やカフェで一人の時間を持つことが最高の厄除け・リフレッシュになります。`;
  const healthFutureFlow = `今年は活動量が増える分、季節の変わり目に疲れが出やすい流れです。「少し疲れたな」と感じたら無理をせず予定を空けて休むことで、大きな不調を防いで元気に過ごせます。`;
  const healthTalk = `「健康運で気をつけてほしいのは、『気疲れと冷え、そして睡眠不足』です。${displayName}は責任感で動けてしまうので、気づいた時には電池切れになりやすいんです。今年は特に頭を休める時間と、お風呂でしっかり温まる習慣を意識してくださいね。それだけで運気の巡りがぐっと良くなります。」`;

  // 7. 総合運（全体的なこと）
  const overallSummary = `全体を通して見ると、${displayName}はこれまで周りに気を配りながら本当によく頑張ってこられました。去年の「準備と我慢の時期」を抜けて、今年から来年にかけては「自分らしさを取り戻し、蒔いた種がしっかり花開く上昇期」に入っています。`;
  const overallKeyPoint = `「人に遠慮せず、自分の『こうしたい！』という気持ちを一番に選ぶこと」が開運の最大のポイントです。`;
  const overallTalk = `「総合運として全体的なことをお伝えしますね。これまでの${displayName}は、周りの人のためにたくさん気を遣って、自分のことを後回しにしてきた時期が長かったと思います。でも、その頑張りはちゃんと運気の土台になっています。今年からは『自分の気持ちを主役にしていい時期』に入っていますので、迷ったら『自分がワクワクする方・心がラクになる方』を選んで大丈夫ですよ！」`;

  // 8. 悩みに対する具体的なアドバイス ＆ ヒアリング質問提案
  const hasSpecificTrouble = Boolean(troubleText || previousTroubleText || jobText || partnerText || familyText || hearingMemoText);

  let empatheticOpening = '';
  let concreteAdvice = '';
  const actionSteps: string[] = [];
  const hearingQuestions: HearingQuestionItem[] = [];

  if (troubleText && previousTroubleText) {
    empatheticOpening = `前回の「${previousTroubleText.replace(/\n/g, ' / ')}」というご相談からの流れも踏まえ、今回の「${troubleText}」について具体的な解決策をお伝えします。`;
  } else if (troubleText) {
    empatheticOpening = `今回ご相談の「${troubleText}」というお悩みについて、${displayName}の生まれ持った性質と今の運気の流れから具体的な解決策をお伝えします。`;
  } else if (previousTroubleText) {
    empatheticOpening = `前回ご相談いただいた「${previousTroubleText.replace(/\n/g, ' / ')}」のその後の経過確認と、今回の運気の流れに沿った具体的なアドバイスをご案内します。`;
  } else {
    empatheticOpening = `${displayName}が今抱えているモヤモヤや迷いを解消するために、運気の流れに沿った具体的なアドバイスと、さらに深く掘り下げるためのヒアリング質問をご案内します。`;
  }

  const activeTroubleForAnalysis = troubleText || previousTroubleText;

  // 悩みのジャンル判定（仕事・恋愛・家庭/人間関係・将来/全般）
  const isWorkTrouble = /(仕事|職場|転職|退職|上司|同僚|キャリア|独立|起業|給料|収入|お金|副業)/.test(activeTroubleForAnalysis + jobText);
  const isRomanceTrouble = /(恋愛|彼|彼女|結婚|復縁|片思い|好き|相性|出会い|パートナー|連絡|浮気|離婚|夫婦)/.test(activeTroubleForAnalysis + partnerText);
  const isFamilyTrouble = /(家族|親|子供|子ども|夫|妻|旦那|義母|実家|家庭|育児|子育て)/.test(activeTroubleForAnalysis + familyText);

  const adviceParagraphs: string[] = [];
  if (previousTroubleText && troubleText) {
    adviceParagraphs.push(
      `【前回の悩みからの変化】前回は「${previousTroubleText.replace(/\n/g, ' / ')}」についてお話しされていましたが、今回「${troubleText}」へとテーマが動いているのは、${displayName}の中で状況が一歩前に進んでいる証拠です。`
    );
  }
  if (troubleText) {
    adviceParagraphs.push(
      `【今回のお悩みへの結論】今回ご相談いただいた「${troubleText}」は、${displayName}の真面目さと優しさがあるからこそ生じているものです。運気の流れを見ると、今は「一人で我慢して現状維持を続ける」よりも、「自分の心の負担を減らし、新しい風を入れる」ことで一気に状況が好転するタイミングに来ています。`
    );
  } else if (previousTroubleText) {
    adviceParagraphs.push(
      `【前回のお悩み（${previousTroubleText.replace(/\n/g, ' / ')}）のフォロー】前回のお悩みについて、その後いかがでしょうか？ 今期の運気は「これまでの我慢が報われ、自分のペースを取り戻せる時期」に入っていますので、少しでも変化や新しいお悩みがあれば下の「現在の悩み・相談内容」に入力してください。`
    );
  }
  if (isWorkTrouble) {
    adviceParagraphs.push(
      `【お仕事面の具体策】${jobText ? `（現在：${jobText}）` : ''} 今の環境で「自分がやらなければ」と抱えている業務をまず棚卸ししてみてください。転職や新しい働き方を考えている場合は、今年の春〜秋にかけて情報収集や面接に動くのが大吉です。焦って衝動的に辞めるのではなく、「自分の強みが評価される場所」を基準に選ぶと必ず良いご縁が見つかります。`
    );
  }
  if (isRomanceTrouble) {
    adviceParagraphs.push(
      `【恋愛・パートナー面の具体策】${partnerText ? `（お相手：${partnerText}）` : ''} 相手の反応を深読みして不安になる時間を減らし、「自分がどうしたいか」に軸足を戻しましょう。重い話し合いをいきなりするのではなく、まずは短い明るい連絡や「いつもありがとう」という感謝の一言から空気を変えることで、相手の態度が柔らかく変化していきます。`
    );
  }
  if (isFamilyTrouble) {
    adviceParagraphs.push(
      `【ご家族・人間関係の具体策】${familyText ? `（ご家族：${familyText}）` : ''} 身近な人との問題は、${displayName}が「全部解決してあげよう」としなくて大丈夫です。「相手の課題」と「自分の課題」を切り分け、まずは${displayName}自身がホッと息をつける時間と場所を確保してください。`
    );
  }
  if (hearingMemoText) {
    adviceParagraphs.push(
      `【ヒアリング内容（${hearingMemoText}）を踏まえた補足】お話しいただいた状況からも、やはり${displayName}が無理をして周りに合わせすぎているサインが出ています。今月はまず「嫌なこと・負担なことを1つやめる」ことから始めてみましょう。`
    );
  }
  if (adviceParagraphs.length === 0) {
    adviceParagraphs.push(
      `${displayName}は本来、直感力と粘り強さの両方を持っています。今の迷いを晴らす一番の近道は、頭の中だけで考え続けず、信頼できる人に話して気持ちを言葉にすること、そして「期限を決めて小さな一歩を試してみること」です。今年は動いた分だけしっかり追い風が吹く年回りですので、安心して一歩を踏み出してください。`
    );
  }
  concreteAdvice = adviceParagraphs.join('\n\n');

  // 今すぐできる3つのアクション
  actionSteps.push(
    '今週中に「本当はやりたくないけれど我慢してやっていること」を1つだけ減らす・断ってみる',
    '頭の中のモヤモヤや理想の未来をノートやスマホに書き出して、「自分が一番優先したいこと」を1つ決める',
    '運気が切り替わる今月〜来月の間に、気になっていた場所へ行ったり新しい行動を1つ試してみる'
  );

  // 占い師からクライアントにヒアリングするための提案質問リスト
  if (isWorkTrouble) {
    hearingQuestions.push(
      {
        question: '「今のお仕事の中で、一番ストレスを感じているのは『人間関係』『仕事量（お給料）』『将来へのやりがい』のどれですか？」',
        purpose: '悩みの本当の原因（人なのか、環境なのか、評価なのか）を特定するため',
        followUpHint: '人間関係なら「距離の取り方」、やりがいなら「今年の運気を活かしたスキルアップ・転職時期」を提案してください。',
      },
      {
        question: '「もし何の制限もなかったら、半年後・1年後にどんな働き方ができていたら一番嬉しいですか？」',
        purpose: 'クライアント自身の本音（現状維持したいのか、環境を変えたいのか）を引き出すため',
        followUpHint: '出てきた理想に対して「今年の運気ならその方向へ動いて大吉ですよ！」と背中を押してあげてください。',
      }
    );
  }
  if (isRomanceTrouble) {
    hearingQuestions.push(
      {
        question: '「お相手の方に対して、本当は言いたいけれど我慢して飲み込んでいる言葉はありますか？」',
        purpose: '我慢癖によるすれ違いのポイントを見つけるため',
        followUpHint: '「それを責める言い方ではなく、『こうしてくれたら嬉しい』と伝えると関係がすごく良くなりますよ」とアドバイスできます。',
      },
      {
        question: '「お相手の生年月日（または大体の年代・性格）はわかりますか？ また、半年後にどうなっていたいですか？」',
        purpose: '相性診断への展開や、具体的なアプローチ時期を絞るため',
        followUpHint: '生年月日がわかれば上部の「相性を占う」モードに切り替えて、お相手との詳しい相性もその場で占えます。',
      }
    );
  }
  if (isFamilyTrouble) {
    hearingQuestions.push(
      {
        question: '「ご家族の中で、今一番気がかりな方はどなたですか？ また、ご自身が一人でホッと休める時間はありますか？」',
        purpose: '家庭内での抱え込み度合いと、特定のご家族との相性・距離感を確認するため',
        followUpHint: 'ご家族の生年月日を聞いて「実はこの方はこういう性質だから、こう接すると楽になりますよ」と広げられます。',
      }
    );
  }

  // 共通で必ず役立つヒアリング質問を追加（常に4個程度になるように調整）
  hearingQuestions.push(
    {
      question: '「今のお悩みは、いつ頃から特に強く感じるようになりましたか？（きっかけになった出来事はありますか？）」',
      purpose: '運気のバイオリズム（過去の充電期や転機）と照らし合わせて納得感を高めるため',
      followUpHint: '「実はその時期は運気の切り替え時期だったんですよ。だから悩んで当然だったんです」と伝えると深い信頼に繋がります。',
    },
    {
      question: '「今日この鑑定が終わったあと、一番スッキリ解決して持ち帰りたいことは何ですか？」',
      purpose: '鑑定のゴールを明確にし、クライアントの満足度を最大化するため',
      followUpHint: 'クライアントが挙げたテーマに対して、上記の「仕事運」「恋愛運」「総合運」のトーク例を重点的にお伝えしてください。',
    }
  );

  // 9. 次回鑑定に来てもらうための提案の言葉（リピート促進トーク例）
  const nextMonthInfo = result.fortuneExplanations.overall.nextMonth;
  const nextSessionProposals: NextSessionProposalItem[] = [
    {
      title: '① 運気の切り替わり（来月・次の転機）に合わせた提案',
      timingBadge: `${nextMonthInfo.period}頃がおすすめ`,
      talkScript: `「${displayName}、実は来月（${nextMonthInfo.period}）から運気の流れがまた一段と切り替わって、『行動と進展の時期』に入っていきます。今日お話ししたアドバイスを1ヶ月ほど試してみて、来月の運気の波にどう乗るか、また${nextMonthInfo.period}の初め頃に一緒に答え合わせと作戦会議をしませんか？」`,
    },
    {
      title: '② 悩みの経過確認・心のメンテナンスとしての提案',
      timingBadge: '2週間〜1ヶ月後がおすすめ',
      talkScript: `「${displayName}は普段とても頑張り屋さんで、気づかないうちにまた一人で抱え込んでしまいやすい性質があります。状況が少し動いたタイミングや、『またモヤモヤしてきたな』と感じた時に軌道修正すると一気に楽になりますので、まずは2週間〜1ヶ月後くらいに経過を聞かせに来てくださいね。」`,
    },
    {
      title: '③ 気になるお相手・ご家族との「相性・動くべき吉日」の提案',
      timingBadge: '次回テーマの予告',
      talkScript: `「今回は${displayName}ご自身の運気を中心に占いましたが、次回は${partnerText ? `『${partnerText}』` : '気になるお相手や職場の方・ご家族'}の生年月日も詳しく掛け合わせて、『具体的に何月何日にどう動くと一番うまくいくか』というピンポイントな吉日と相性の攻略法を出しましょう！ぜひ次回お相手の生年月日をメモして持ってきてくださいね。」`,
    },
  ];

  return {
    clientName: displayName,
    catchphrase: overall.lifeTheme,
    compatibleStars,
    harshCompatibilityReview: singleHarshReview,
    personality: {
      summary: personalitySummary,
      strengths: cleanStrengths,
      talkScript: personalityTalk,
    },
    relationships: {
      cautions: relationshipCautions,
      tips: relationshipTips,
      talkScript: relationshipTalk,
    },
    work: {
      suitableJobs: suitableJobsList,
      currentJobMatch,
      cautions: workCautions,
      futureFlow: workFutureFlow,
      talkScript: workTalk,
    },
    romance: {
      suitablePartner: suitablePartnerDesc,
      partnerAdvice,
      cautions: romanceCautions,
      futureFlow: romanceFutureFlow,
      talkScript: romanceTalk,
    },
    family: {
      cautions: familyCautions,
      familyAdvice: familySpecificAdvice,
      futureFlow: familyFutureFlow,
      talkScript: familyTalk,
    },
    health: {
      cautions: healthCautions,
      refreshTip: healthRefreshTip,
      futureFlow: healthFutureFlow,
      talkScript: healthTalk,
    },
    overall: {
      summary: overallSummary,
      keyPoint: overallKeyPoint,
      talkScript: overallTalk,
    },
    troubleAdvice: {
      hasSpecificTrouble,
      empatheticOpening,
      concreteAdvice,
      actionSteps,
      hearingQuestions: hearingQuestions.slice(0, 4),
    },
    nextSessionProposals,
  };
}

// ============================================================================
// 吉方位・三盤（年盤・月盤・日盤）揃い日の計算ロジック
// ============================================================================
export type DirectionName = '北' | '北東' | '東' | '東南' | '南' | '南西' | '西' | '北西';

export interface DirectionMeta {
  name: DirectionName;
  baseStar: number; // 後天定位の九星番号 (1..9, 5は中宮)
  opposite: DirectionName;
  branches: string[]; // その方位に属する十二支
  meaning: string; // 方位の象意・開運効果
  actionExamples: string; // おすすめの開運行動
}

export const EIGHT_DIRECTIONS: DirectionMeta[] = [
  {
    name: '北',
    baseStar: 1,
    opposite: '南',
    branches: ['子'],
    meaning: '恋愛運・夫婦円満・子宝・信頼関係・心の癒やし・秘密の悩み解決',
    actionExamples: '温泉・水辺の散策・静かな神社参拝・パートナーとの深い対話',
  },
  {
    name: '北東',
    baseStar: 8,
    opposite: '南西',
    branches: ['丑', '寅'],
    meaning: '現状打破・転職成功・不動産運・相続・貯蓄運・悪縁を断ち良縁を招く大転換',
    actionExamples: '山や高台の神社参拝・引越し・模様替え・新しい挑戦の決断',
  },
  {
    name: '東',
    baseStar: 3,
    opposite: '西',
    branches: ['卯'],
    meaning: '仕事発展・新規スタート・やる気と若返り・良い知らせ・商売繁盛・企画成功',
    actionExamples: '朝一番の行動・新しい仕事道具の購入・カフェでの計画立案',
  },
  {
    name: '東南',
    baseStar: 4,
    opposite: '北西',
    branches: ['辰', '巳'],
    meaning: '良縁成就・結婚運・対人運・信用獲得・商談成立・SNSや口コミでの人気運',
    actionExamples: 'デート・出会いの場・遠方への旅行・大切な連絡や契約',
  },
  {
    name: '南',
    baseStar: 9,
    opposite: '北',
    branches: ['午'],
    meaning: '直感力・才能開花・美容と華やかさ・昇進・名誉・悪縁切り・試験合格',
    actionExamples: '美容院やエステ・美術館や展望台・資格勉強・不要な縁の手放し',
  },
  {
    name: '南西',
    baseStar: 2,
    opposite: '北東',
    branches: ['未', '申'],
    meaning: '家庭円満・結婚の安定・不動産・コツコツ努力の結実・健康と胃腸の安定',
    actionExamples: '家族での食事・地元グルメ・家庭菜園や自然散策・日用品の新調',
  },
  {
    name: '西',
    baseStar: 7,
    opposite: '東',
    branches: ['酉'],
    meaning: '金運アップ・臨時収入・恋愛のときめき・グルメや趣味の充実・商売の喜び',
    actionExamples: '美味しい食事やスイーツ・財布の新調・デート・楽しい買い物',
  },
  {
    name: '北西',
    baseStar: 6,
    opposite: '東南',
    branches: ['戌', '亥'],
    meaning: '出世運・事業成功・玉の輿・目上や支援者からの引き立て・大金運・勝負運',
    actionExamples: '格式高い神社仏閣への参拝・高級ホテルのラウンジ・投資や事業の決断',
  },
];

const NINE_STAR_ELEMENT: Record<string, '水' | '土' | '木' | '金' | '火'> = {
  '一白水星': '水',
  '二黒土星': '土',
  '三碧木星': '木',
  '四緑木星': '木',
  '五黄土星': '土',
  '六白金星': '金',
  '七赤金星': '金',
  '八白土星': '土',
  '九紫火星': '火',
};

const ELEMENT_SHENG_NEXT: Record<'水' | '土' | '木' | '金' | '火', '水' | '土' | '木' | '金' | '火'> = {
  '木': '火',
  '火': '土',
  '土': '金',
  '金': '水',
  '水': '木',
};

function isCompatibleElementForKippo(myElem: '水' | '土' | '木' | '金' | '火', targetElem: '水' | '土' | '木' | '金' | '火'): boolean {
  return (
    myElem === targetElem ||
    ELEMENT_SHENG_NEXT[myElem] === targetElem ||
    ELEMENT_SHENG_NEXT[targetElem] === myElem
  );
}

// 中宮の九星番号 (1..9) から、指定した基本宮 (baseStar: 1..9) に回座する九星番号 (1..9) を返す
function getFlyingStarAtPalace(centerStarNum: number, palaceBaseStar: number): number {
  return ((centerStarNum + (palaceBaseStar - 5) - 1 + 9) % 9) + 1;
}

export interface SingleBoardDirectionEval {
  direction: DirectionName;
  starNum: number;
  starName: string;
  isGood: boolean;
  isMaxGood: boolean; // 本命星・月命星ともに吉（最大吉方）
  badReason: string | null; // 五黄殺・暗剣殺・破・本命殺・本命的殺など
}

function evaluateBoardDirections(
  centerStarName: string,
  branch: string,
  honmeiStar: string,
  getsumeiStar: string,
  haLabel: '歳破' | '月破' | '日破'
): Record<DirectionName, SingleBoardDirectionEval> {
  const centerNum = Math.max(1, NINE_STARS.indexOf(centerStarName) + 1);
  const honmeiElem = NINE_STAR_ELEMENT[honmeiStar] || '水';
  const getsumeiElem = NINE_STAR_ELEMENT[getsumeiStar] || '水';

  const result = {} as Record<DirectionName, SingleBoardDirectionEval>;

  for (const dir of EIGHT_DIRECTIONS) {
    const oppMeta = EIGHT_DIRECTIONS.find(d => d.name === dir.opposite)!;
    const starNum = getFlyingStarAtPalace(centerNum, dir.baseStar);
    const oppStarNum = getFlyingStarAtPalace(centerNum, oppMeta.baseStar);
    const starName = NINE_STARS[starNum - 1];
    const oppStarName = NINE_STARS[oppStarNum - 1];

    let badReason: string | null = null;
    if (starNum === 5) {
      badReason = '五黄殺（大凶）';
    } else if (oppStarNum === 5) {
      badReason = '暗剣殺（大凶）';
    } else if (oppMeta.branches.includes(branch)) {
      badReason = `${haLabel}（凶）`;
    } else if (starName === honmeiStar) {
      badReason = '本命殺（凶）';
    } else if (oppStarName === honmeiStar) {
      badReason = '本命的殺（凶）';
    }

    const targetElem = NINE_STAR_ELEMENT[starName] || '水';
    const matchesHonmei = isCompatibleElementForKippo(honmeiElem, targetElem);
    const matchesGetsumei =
      isCompatibleElementForKippo(getsumeiElem, targetElem) &&
      starName !== getsumeiStar &&
      oppStarName !== getsumeiStar;

    const isGood = badReason === null && matchesHonmei;
    const isMaxGood = isGood && matchesGetsumei;

    if (!isGood && badReason === null) {
      badReason = '相剋（本命星と反発）';
    }

    result[dir.name] = {
      direction: dir.name,
      starNum,
      starName,
      isGood,
      isMaxGood,
      badReason,
    };
  }

  return result;
}

export interface AlignedDirectionDetail {
  direction: DirectionName;
  yearStar: string;
  monthStar: string;
  dayStar: string;
  isMaxKippo: boolean; // 最大吉方を含むか
  isAllThreeSameStar: boolean; // 年・月・日の回座星まで完全一致
  rankLabel: '👑 特大吉（三盤完全一致）' | '🌟 極大吉（最大吉方×三盤揃い）' | '◎ 大吉（三盤吉方揃い）';
  meaning: string;
  actionExamples: string;
}

export interface TripleAlignedDayEntry {
  dateStr: string; // YYYY-MM-DD
  displayDate: string; // 2026年11月5日（木）
  yearMonthKey: string; // YYYY-MM
  yearCenterStar: string;
  monthCenterStar: string;
  dayCenterStar: string;
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  isExactThreeBoardMatch: boolean; // 年盤中宮 === 月盤中宮 === 日盤中宮
  isDoubleBoardMatch: boolean; // 年＝月 または 月＝日 または 年＝日
  alignedDirections: AlignedDirectionDetail[];
}

export interface YearDirectionSummary {
  direction: DirectionName;
  starName: string;
  isGood: boolean;
  isMaxGood: boolean;
  statusLabel: string; // 最大吉方 / 吉方位 / 五黄殺 など
  meaning: string;
  actionExamples: string;
}

export interface LuckyDirectionGuide {
  honmeiStar: string;
  getsumeiStar: string;
  nichimeiStar: string;
  currentYear: number;
  yearCenterStar: string;
  yearPillar: string;
  yearDirections: YearDirectionSummary[];
  exactBoardMatchDays: TripleAlignedDayEntry[]; // 年盤・月盤・日盤の盤配置そのものが完全一致する日
  tripleAlignedGoodDays: TripleAlignedDayEntry[]; // 年盤・月盤・日盤すべてで吉方位が揃う日と方角
  coupleSharedDays?: TripleAlignedDayEntry[]; // 相性モード時：二人とも同時に三盤吉方位になる日と方角
  talkScript: string;
}

const WEEKDAY_JA = ['日', '月', '火', '水', '木', '金', '土'];

export function calculateLuckyDirections(
  result: FortuneResult,
  clientName?: string,
  partnerName?: string,
  isCompatibilityMode?: boolean
): LuckyDirectionGuide {
  const honmeiStar = result.nature.nineStar.honmeiStar;
  const getsumeiStar = result.nature.nineStar.getsumeiStar;
  const nichimeiStar = result.nature.nineStar.nichimeiStar;

  const partnerHonmei = isCompatibilityMode && result.partnerNature ? result.partnerNature.nineStar.honmeiStar : undefined;
  const partnerGetsumei = isCompatibilityMode && result.partnerNature ? result.partnerNature.nineStar.getsumeiStar : undefined;

  // 2026年（立春後）の年盤情報
  const currentYear = 2026;
  const yearPillarObj = getPillar(currentYear, 6, 15);
  const yearCenterStar = getHonmeiStar(currentYear, 6, 15);
  const yearBranch = yearPillarObj.year.charAt(1);
  const yearEval = evaluateBoardDirections(yearCenterStar, yearBranch, honmeiStar, getsumeiStar, '歳破');

  const yearDirections: YearDirectionSummary[] = EIGHT_DIRECTIONS.map(meta => {
    const ev = yearEval[meta.name];
    return {
      direction: meta.name,
      starName: ev.starName,
      isGood: ev.isGood,
      isMaxGood: ev.isMaxGood,
      statusLabel: ev.isMaxGood
        ? '🌟 最大吉方（大吉）'
        : ev.isGood
        ? '◎ 吉方位（好相性）'
        : `✕ ${ev.badReason || '凶方位'}`,
      meaning: meta.meaning,
      actionExamples: meta.actionExamples,
    };
  });

  // 2026年1月1日〜2027年12月31日までスキャンして「日盤・月盤・年盤が揃う日と方角」を抽出
  const exactBoardMatchDays: TripleAlignedDayEntry[] = [];
  const tripleAlignedGoodDays: TripleAlignedDayEntry[] = [];
  const coupleSharedDays: TripleAlignedDayEntry[] = [];

  const startUTC = Date.UTC(2026, 0, 1);
  const endUTC = Date.UTC(2027, 11, 31);

  for (let t = startUTC; t <= endUTC; t += 86400000) {
    const dt = new Date(t);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    const w = WEEKDAY_JA[dt.getUTCDay()];

    const pillars = getPillar(y, m, d);
    const yStar = getHonmeiStar(y, m, d);
    const mStar = getGetsumeiStar(yStar, m, d);
    const dStar = getNichimeiStar(y, m, d);

    const yEval = evaluateBoardDirections(yStar, pillars.year.charAt(1), honmeiStar, getsumeiStar, '歳破');
    const mEval = evaluateBoardDirections(mStar, pillars.month.charAt(1), honmeiStar, getsumeiStar, '月破');
    const dEval = evaluateBoardDirections(dStar, pillars.day.charAt(1), honmeiStar, getsumeiStar, '日破');

    const isExactThreeBoardMatch = yStar === mStar && mStar === dStar;
    const isDoubleBoardMatch = yStar === mStar || mStar === dStar || yStar === dStar;

    const alignedDirs: AlignedDirectionDetail[] = [];

    for (const meta of EIGHT_DIRECTIONS) {
      const dir = meta.name;
      const ye = yEval[dir];
      const me = mEval[dir];
      const de = dEval[dir];

      if (ye.isGood && me.isGood && de.isGood) {
        const isAllThreeSameStar = ye.starName === me.starName && me.starName === de.starName;
        const isMaxKippo = ye.isMaxGood && (me.isMaxGood || de.isMaxGood);
        const rankLabel = isAllThreeSameStar
          ? '👑 特大吉（三盤完全一致）'
          : isMaxKippo
          ? '🌟 極大吉（最大吉方×三盤揃い）'
          : '◎ 大吉（三盤吉方揃い）';

        alignedDirs.push({
          direction: dir,
          yearStar: ye.starName,
          monthStar: me.starName,
          dayStar: de.starName,
          isMaxKippo,
          isAllThreeSameStar,
          rankLabel,
          meaning: meta.meaning,
          actionExamples: meta.actionExamples,
        });
      }
    }

    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const yearMonthKey = `${y}-${String(m).padStart(2, '0')}`;
    const displayDate = `${y}年${m}月${d}日（${w}）`;

    if (alignedDirs.length > 0) {
      const entry: TripleAlignedDayEntry = {
        dateStr,
        displayDate,
        yearMonthKey,
        yearCenterStar: yStar,
        monthCenterStar: mStar,
        dayCenterStar: dStar,
        yearPillar: pillars.year,
        monthPillar: pillars.month,
        dayPillar: pillars.day,
        isExactThreeBoardMatch,
        isDoubleBoardMatch,
        alignedDirections: alignedDirs,
      };
      tripleAlignedGoodDays.push(entry);
      if (isExactThreeBoardMatch) {
        exactBoardMatchDays.push(entry);
      }
    } else if (isExactThreeBoardMatch) {
      // 盤自体は3つ一致しているが、歳破等の関係で三盤とも吉方がない場合は年盤・日盤で使える吉方を参考表示
      const fallbackDirs: AlignedDirectionDetail[] = EIGHT_DIRECTIONS
        .filter(meta => yEval[meta.name].isGood)
        .map(meta => ({
          direction: meta.name,
          yearStar: yEval[meta.name].starName,
          monthStar: mEval[meta.name].starName,
          dayStar: dEval[meta.name].starName,
          isMaxKippo: yEval[meta.name].isMaxGood,
          isAllThreeSameStar: true,
          rankLabel: '👑 特大吉（三盤完全一致）',
          meaning: meta.meaning,
          actionExamples: meta.actionExamples,
        }));
      if (fallbackDirs.length > 0) {
        exactBoardMatchDays.push({
          dateStr,
          displayDate,
          yearMonthKey,
          yearCenterStar: yStar,
          monthCenterStar: mStar,
          dayCenterStar: dStar,
          yearPillar: pillars.year,
          monthPillar: pillars.month,
          dayPillar: pillars.day,
          isExactThreeBoardMatch: true,
          isDoubleBoardMatch: true,
          alignedDirections: fallbackDirs,
        });
      }
    }

    // 相性診断モード時：二人とも同時に三盤（または年盤＋日盤）で吉方位になる日と方角
    if (partnerHonmei && partnerGetsumei && alignedDirs.length > 0) {
      const p2YEval = evaluateBoardDirections(yStar, pillars.year.charAt(1), partnerHonmei, partnerGetsumei, '歳破');
      const p2MEval = evaluateBoardDirections(mStar, pillars.month.charAt(1), partnerHonmei, partnerGetsumei, '月破');
      const p2DEval = evaluateBoardDirections(dStar, pillars.day.charAt(1), partnerHonmei, partnerGetsumei, '日破');

      const sharedDirs = alignedDirs.filter(ad => {
        const d = ad.direction;
        return p2YEval[d].isGood && p2MEval[d].isGood && p2DEval[d].isGood;
      });

      if (sharedDirs.length > 0) {
        coupleSharedDays.push({
          dateStr,
          displayDate,
          yearMonthKey,
          yearCenterStar: yStar,
          monthCenterStar: mStar,
          dayCenterStar: dStar,
          yearPillar: pillars.year,
          monthPillar: pillars.month,
          dayPillar: pillars.day,
          isExactThreeBoardMatch,
          isDoubleBoardMatch,
          alignedDirections: sharedDirs,
        });
      }
    }
  }

  const displayName = clientName ? `${clientName}さん` : 'お客様';
  const partnerDisplay = partnerName ? `${partnerName}さん` : 'お相手';
  const goodYearDirsText = yearDirections
    .filter(d => d.isGood)
    .map(d => `「${d.direction}（${d.starName}）」`)
    .join('・');
  const badYearDirsText = yearDirections
    .filter(d => !d.isGood && (d.statusLabel.includes('五黄殺') || d.statusLabel.includes('暗剣殺') || d.statusLabel.includes('歳破') || d.statusLabel.includes('本命殺')))
    .map(d => `「${d.direction}」`)
    .join('・');

  const firstExact = exactBoardMatchDays[0];
  const talkScript = isCompatibilityMode && partnerHonmei
    ? `「${displayName}と${partnerDisplay}のお二人が開運するための『吉方位（日盤・月盤・年盤が揃う特別な開運日と方角）』をお伝えしますね。まず${displayName}にとって今年の年盤の吉方位は${goodYearDirsText || '吉方'}です。特に年盤・月盤・日盤の3つの盤のパワーが重なる『三盤揃い日』に、その方角へ旅行やデート、神社参拝に出かけると、普段の何倍もの開運パワー（祐気）を受け取ることができますよ！逆に${badYearDirsText}は今年は凶方位になりますので、引越しや長距離の旅行では避けるようにしてくださいね。」`
    : `「${displayName}（本命星：${honmeiStar}・月命星：${getsumeiStar}）の運気を一気に引き上げる『吉方位』をお伝えしますね！今年（2026年）の年盤で見ると、${displayName}にとっての吉方位は${goodYearDirsText || '吉方'}です。さらに、1年の中でも『年盤・月盤・日盤』の3つすべてで同じ方角が吉方位としてピタリと揃う特別な開運日があります${firstExact ? `（特に盤そのものが完全一致する${firstExact.displayDate}など）` : ''}。この日にその方角へお出かけや神社参拝、お買い物に行くと、金運や良縁、仕事運が劇的に動きますよ！反対に、今年の${badYearDirsText}は凶方位なので、引越しや大事な遠出では避けてくださいね。」`;

  return {
    honmeiStar,
    getsumeiStar,
    nichimeiStar,
    currentYear,
    yearCenterStar,
    yearPillar: yearPillarObj.year,
    yearDirections,
    exactBoardMatchDays,
    tripleAlignedGoodDays,
    coupleSharedDays: isCompatibilityMode ? coupleSharedDays : undefined,
    talkScript,
  };
}

export interface ThreeBoardsDateSnapshot {
  dateStr: string;
  yearCenterStar: string;
  monthCenterStar: string;
  dayCenterStar: string;
  yearPillar: string;
  monthPillar: string;
  dayPillar: string;
  yearBoard: Record<DirectionName, SingleBoardDirectionEval>;
  monthBoard: Record<DirectionName, SingleBoardDirectionEval>;
  dayBoard: Record<DirectionName, SingleBoardDirectionEval>;
  tripleGoodDirections: DirectionName[];
}

/**
 * 指定日（YYYY-MM-DD）における年盤・月盤・日盤それぞれの全8方位の九星と吉凶を算出する（円盤描画用）
 */
export function getThreeBoardsForDate(
  dateStr: string,
  honmeiStar: string,
  getsumeiStar: string
): ThreeBoardsDateSnapshot {
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr) || 2026;
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;

  const yStar = getHonmeiStar(y, m, d);
  const mStar = getGetsumeiStar(yStar, m, d);
  const dStar = getNichimeiStar(y, m, d);
  const pillars = getPillar(y, m, d);

  const yearBoard = evaluateBoardDirections(yStar, pillars.year.charAt(1), honmeiStar, getsumeiStar, '歳破');
  const monthBoard = evaluateBoardDirections(mStar, pillars.month.charAt(1), honmeiStar, getsumeiStar, '月破');
  const dayBoard = evaluateBoardDirections(dStar, pillars.day.charAt(1), honmeiStar, getsumeiStar, '日破');

  const tripleGoodDirections: DirectionName[] = EIGHT_DIRECTIONS
    .filter(meta => yearBoard[meta.name].isGood && monthBoard[meta.name].isGood && dayBoard[meta.name].isGood)
    .map(meta => meta.name);

  return {
    dateStr,
    yearCenterStar: yStar,
    monthCenterStar: mStar,
    dayCenterStar: dStar,
    yearPillar: pillars.year,
    monthPillar: pillars.month,
    dayPillar: pillars.day,
    yearBoard,
    monthBoard,
    dayBoard,
    tripleGoodDirections,
  };
}

export interface GoodDirectionOption {
  direction: DirectionName;
  starName: string;
  isMaxGood: boolean;
  meaning: string;
  actionExamples: string;
}

export interface NearbyGoodDateOption {
  dateStr: string;
  displayDate: string;
  dayStarName: string;
  isMaxGoodOnDay: boolean;
  isAlsoMonthGood: boolean;
  isAlsoYearGood: boolean;
}

export interface DestinationDirectionAdvice {
  dateStr: string;
  targetDirection: DirectionName;
  targetMeaning: string;
  dayEval: SingleBoardDirectionEval;
  monthEval: SingleBoardDirectionEval;
  yearEval: SingleBoardDirectionEval;
  overallStatus: 'triple_good' | 'day_and_month_good' | 'day_good_only' | 'caution_needed';
  overallTitle: string;
  dayGoodDirections: GoodDirectionOption[]; // 当日の日盤の吉方位（寄り道・方違え・吉貯金スポット用）
  monthGoodDirections: GoodDirectionOption[]; // 今月の月盤の吉方位（月間の吉貯金用）
  nearbyGoodDatesForTarget: NearbyGoodDateOption[]; // 前後でこの方角が日盤吉方になる日
  detourAdviceText: string; // 悪い方角へ行く時の「日盤の吉方位の近場で一度時間を過ごしてから出かける」アドバイス
  kichiChokinAdviceText: string; // 「吉貯金」の考え方と日盤・月盤活用アドバイス
  talkScript: string;
}

export function getDestinationDirectionAdvice(
  dateStr: string,
  targetDirection: DirectionName,
  honmeiStar: string,
  getsumeiStar: string,
  destinationLabel?: string
): DestinationDirectionAdvice {
  const snap = getThreeBoardsForDate(dateStr, honmeiStar, getsumeiStar);
  const dirMeta = EIGHT_DIRECTIONS.find(d => d.name === targetDirection) || EIGHT_DIRECTIONS[0];

  const dayEval = snap.dayBoard[targetDirection];
  const monthEval = snap.monthBoard[targetDirection];
  const yearEval = snap.yearBoard[targetDirection];

  const dayGoodDirections: GoodDirectionOption[] = EIGHT_DIRECTIONS
    .filter(m => snap.dayBoard[m.name].isGood)
    .map(m => ({
      direction: m.name,
      starName: snap.dayBoard[m.name].starName,
      isMaxGood: snap.dayBoard[m.name].isMaxGood,
      meaning: m.meaning,
      actionExamples: m.actionExamples,
    }))
    .sort((a, b) => (a.isMaxGood === b.isMaxGood ? 0 : a.isMaxGood ? -1 : 1));

  const monthGoodDirections: GoodDirectionOption[] = EIGHT_DIRECTIONS
    .filter(m => snap.monthBoard[m.name].isGood)
    .map(m => ({
      direction: m.name,
      starName: snap.monthBoard[m.name].starName,
      isMaxGood: snap.monthBoard[m.name].isMaxGood,
      meaning: m.meaning,
      actionExamples: m.actionExamples,
    }))
    .sort((a, b) => (a.isMaxGood === b.isMaxGood ? 0 : a.isMaxGood ? -1 : 1));

  // 指定日の前後（-2日〜+14日）で targetDirection が「日盤で吉方位」になる日を検索
  const [yStr, mStr, dStr] = dateStr.split('-');
  const baseUTC = Date.UTC(Number(yStr) || 2026, (Number(mStr) || 1) - 1, Number(dStr) || 1);
  const nearbyGoodDatesForTarget: NearbyGoodDateOption[] = [];

  for (let offset = -2; offset <= 14; offset++) {
    const dt = new Date(baseUTC + offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    const w = WEEKDAY_JA[dt.getUTCDay()];
    const ds = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const s = getThreeBoardsForDate(ds, honmeiStar, getsumeiStar);
    const de = s.dayBoard[targetDirection];
    if (de.isGood) {
      nearbyGoodDatesForTarget.push({
        dateStr: ds,
        displayDate: `${m}月${d}日（${w}）`,
        dayStarName: de.starName,
        isMaxGoodOnDay: de.isMaxGood,
        isAlsoMonthGood: s.monthBoard[targetDirection].isGood,
        isAlsoYearGood: s.yearBoard[targetDirection].isGood,
      });
    }
  }

  let overallStatus: DestinationDirectionAdvice['overallStatus'] = 'caution_needed';
  let overallTitle = '';

  if (dayEval.isGood && monthEval.isGood && yearEval.isGood) {
    overallStatus = 'triple_good';
    overallTitle = `👑 日盤・月盤・年盤すべて「吉方位」！最高の大開運ルートです`;
  } else if (dayEval.isGood && monthEval.isGood) {
    overallStatus = 'day_and_month_good';
    overallTitle = `🌟 日盤・月盤ともに「吉方位」！日帰り〜短期旅行にとても良いタイミングです`;
  } else if (dayEval.isGood) {
    overallStatus = 'day_good_only';
    overallTitle = `◎ その日の「日盤」が吉方位！日帰りのお出かけや用事なら問題なく吉を取れます`;
  } else {
    overallStatus = 'caution_needed';
    overallTitle = `💡 この日の「${targetDirection}」は注意方位（${dayEval.badReason || '凶'}）―『吉貯金』＆『日盤吉方への寄り道』で対策しましょう！`;
  }

  const destName = destinationLabel?.trim() ? `「${destinationLabel.trim()}」（${targetDirection}方面）` : `「${targetDirection}」方面`;
  const bestDayGoodText = dayGoodDirections.length > 0
    ? dayGoodDirections.map(g => `【${g.direction}（${g.starName}${g.isMaxGood ? '・最大吉方' : ''}）】`).join(' または ')
    : '別日の吉方位';
  const primaryDayGood = dayGoodDirections[0]?.direction || '吉方位';
  const monthGoodText = monthGoodDirections.length > 0
    ? monthGoodDirections.map(g => `【${g.direction}（${g.starName}）】`).join('・')
    : '日盤の吉方位';

  const detourAdviceText = dayGoodDirections.length > 0
    ? `悪い方角（または気になる方角）である${destName}へ出かける時は、ご自宅から真っ直ぐ向かうのではなく、まずその日の日盤で吉方位になっている${bestDayGoodText}の近場（ご自宅から見て${primaryDayGood}方向にあるカフェ・コンビニ・神社・公園・商業施設など）へ一度立ち寄りましょう。そこで30分〜1時間ほどお茶を飲んだり休憩して「その日の日盤の吉の気」を体に馴染ませてから目的地へ向かうと、最初に動いた方位が「吉方位」としてカウントされ、凶作用をリセット・緩和することができます。`
    : `この日は日盤の吉方位が少ないため、前日や翌日の日盤吉方位で事前にカフェや神社へ立ち寄って『吉貯金』をしておくか、現地で神社参拝や粗塩・温泉などで浄化を意識すると安心です。`;

  const kichiChokinAdviceText = `九星気学には「吉貯金（きちちょきん）」という実践的な開運法があります。普段から日盤や月盤の吉方位（今月の月盤なら${monthGoodText}、当日の日盤なら${bestDayGoodText}）にある近場のカフェで温かい飲み物を飲んだり、お散歩・お買い物をして『吉のエネルギー』をコツコツ貯金しておくことで、仕事や旅行・冠婚葬祭などでどうしても悪い方角へ行かなければならない時でも、貯めておいた吉貯金がバリアとなって運気ダウンを防いでくれます。`;

  const talkScript =
    overallStatus === 'caution_needed'
      ? `「行きたい場所である${destName}をこの日（${dateStr}）の盤で見ると、日盤が『${dayEval.badReason || '凶方位'}』、月盤が『${monthEval.isGood ? '吉方位' : monthEval.badReason || '凶方位'}』となっています。でも安心してくださいね！気学には『吉貯金』という考え方があります。悪い方角へ行く時は、ご自宅から直行するのではなく、まずその日の日盤で良い方位になっている${bestDayGoodText}の近場（カフェや神社、お店など）に一度立ち寄って、30分〜1時間ほどお茶をしたり時間を過ごしてから出かけると良いですよ！そうすると最初にその日の吉パワーをチャージできるので、凶方位の影響を和らげて安心してお出かけできます。また普段から今月の月盤吉方である${monthGoodText}へお出かけして『吉貯金』を貯めておくのもすごくおすすめです！」`
      : overallStatus === 'day_good_only'
      ? `「行きたい場所である${destName}は、年盤や月盤では注意方位ですが、お出かけ当日の『日盤』ではしっかり吉方位（${dayEval.starName}）になっています！日帰りのお出かけや用事であれば、日盤の吉パワーが味方してくれるのでその日に行って大丈夫ですよ。さらに運気を盤石にしたい場合は、普段から今月の月盤吉方である${monthGoodText}の近場でカフェやお散歩をして『吉貯金』をしておくと、より安心してお出かけを楽しめます！」`
      : `「行きたい場所である${destName}は、この日の日盤でも月盤でもしっかり『吉方位』に入っています！寄り道などをしなくても、ご自宅からそのまま真っ直ぐ向かって大吉です。現地で美味しいものを食べたり、ゆっくり時間を過ごすことで、たっぷりと『吉貯金（開運エネルギーの貯金）』ができますよ！」`;

  return {
    dateStr,
    targetDirection,
    targetMeaning: dirMeta.meaning,
    dayEval,
    monthEval,
    yearEval,
    overallStatus,
    overallTitle,
    dayGoodDirections,
    monthGoodDirections,
    nearbyGoodDatesForTarget,
    detourAdviceText,
    kichiChokinAdviceText,
    talkScript,
  };
}




