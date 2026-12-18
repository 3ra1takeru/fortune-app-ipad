import { DirectionName } from '@/lib/fortune';

export interface GeoPoint {
  lat: number;
  lng: number;
  displayName: string;
}

export interface ShrineTempleEntry {
  id: string;
  name: string;
  kind: '神社' | '寺院';
  prefecture: string;
  addressHint: string;
  lat: number;
  lng: number;
  benefit: string;
  isFamousPowerSpot?: boolean;
}

export interface LocatedShrineTemple extends ShrineTempleEntry {
  distanceKm: number;
  bearingDeg: number; // 真北基準の方位角 (0=真北, 90=東, 180=南, 270=西)
  magneticBearingDeg: number; // 磁北（偏角補正後）の方位角
  declinationWestDeg: number; // 出発地の西偏角（度：例 7.6°）
  direction: DirectionName; // 九星気学の8方位
  distanceCategory: '近距離（日盤・お散歩参拝向き：〜10km）' | '中距離（日帰り祐気取り向き：10〜60km）' | '遠距離（吉方旅行・宿泊参拝向き：60km〜）';
  googleMapsUrl: string;
}

// ----------------------------------------------------------------------------
// 0. 国土地理院の地磁気モデルに基づく日本国内の磁気偏角（西偏・度）の自動計算
//    （例：那覇 約5.3°、福岡 約6.9°、大阪 約7.6°、東京 約7.6°、仙台 約8.1°、札幌 約9.5°）
// ----------------------------------------------------------------------------
export function calculateMagneticDeclinationWest(lat: number, lng: number): number {
  const dLat = lat - 37.0;
  const dLng = lng - 138.0;
  const raw =
    7.95 +
    0.345 * dLat -
    0.075 * dLng -
    0.006 * dLat * dLat -
    0.002 * dLat * dLng -
    0.006 * dLng * dLng;
  const clamped = Math.max(4.0, Math.min(11.5, raw));
  return Math.round(clamped * 10) / 10;
}

// ----------------------------------------------------------------------------
// 1. 球面三角法による2点間の距離（km）と方位角（0〜360度：北=0, 東=90, 南=180, 西=270）
// ----------------------------------------------------------------------------
export function calculateDistanceAndBearing(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): { distanceKm: number; bearingDeg: number } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const R = 6371; // 地球半径 (km)
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c * 10) / 10;

  // 方位角（Forward Azimuth）
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  const brng = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const bearingDeg = Math.round(brng);

  return { distanceKm, bearingDeg };
}

// ----------------------------------------------------------------------------
// 2. 方位角（0〜360度）から九星気学の8方位への変換
//   - useKigaku3060 = true（気学標準）：東西南北が各30度、四隅（北東・東南・南西・北西）が各60度
//   - useKigaku3060 = false（8等分）：全8方位とも45度ずつ
// ----------------------------------------------------------------------------
export function bearingToDirection(
  bearingDeg: number,
  useKigaku3060 = true,
  declinationWestDeg = 0
): DirectionName {
  // 磁北が真北より西に declinationWestDeg 度傾いている場合、磁北基準の方位角は (真北方位角 + 西偏角) となる
  const deg = (((bearingDeg + declinationWestDeg) % 360) + 360) % 360;

  if (useKigaku3060) {
    // 北: 345°〜15° (30°)
    // 北東: 15°〜75° (60°)
    // 東: 75°〜105° (30°)
    // 東南: 105°〜165° (60°)
    // 南: 165°〜195° (30°)
    // 南西: 195°〜255° (60°)
    // 西: 255°〜285° (30°)
    // 北西: 285°〜345° (60°)
    if (deg >= 345 || deg < 15) return '北';
    if (deg >= 15 && deg < 75) return '北東';
    if (deg >= 75 && deg < 105) return '東';
    if (deg >= 105 && deg < 165) return '東南';
    if (deg >= 165 && deg < 195) return '南';
    if (deg >= 195 && deg < 255) return '南西';
    if (deg >= 255 && deg < 285) return '西';
    return '北西';
  } else {
    if (deg >= 337.5 || deg < 22.5) return '北';
    if (deg >= 22.5 && deg < 67.5) return '北東';
    if (deg >= 67.5 && deg < 112.5) return '東';
    if (deg >= 112.5 && deg < 157.5) return '東南';
    if (deg >= 157.5 && deg < 202.5) return '南';
    if (deg >= 202.5 && deg < 247.5) return '南西';
    if (deg >= 247.5 && deg < 292.5) return '西';
    return '北西';
  }
}

// ----------------------------------------------------------------------------
// 3. 住所・駅名・郵便番号のジオコーディング（国土地理院API ＋ OpenStreetMap Nominatim）
// ----------------------------------------------------------------------------
export async function geocodeJapaneseAddress(query: string): Promise<GeoPoint | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // 1) 国土地理院 住所検索API（無料・高速・CORS対応・日本の住所に非常に強い）
  try {
    const gsiUrl = `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(gsiUrl);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0 && data[0]?.geometry?.coordinates) {
        const [lng, lat] = data[0].geometry.coordinates;
        const title = data[0]?.properties?.title || trimmed;
        if (typeof lat === 'number' && typeof lng === 'number') {
          return { lat, lng, displayName: title };
        }
      }
    }
  } catch (e) {
    console.warn('GSI geocode fallback:', e);
  }

  // 2) OpenStreetMap Nominatim API（駅名・郵便番号・施設名にも対応）
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=jp&limit=1&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(nomUrl, {
      headers: { 'Accept-Language': 'ja' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
          return {
            lat,
            lng,
            displayName: data[0].display_name?.split(',').slice(0, 3).join(' ') || trimmed,
          };
        }
      }
    }
  } catch (e) {
    console.warn('Nominatim geocode fallback:', e);
  }

  return null;
}

// ----------------------------------------------------------------------------
// 4. 全国主要・有名神社仏閣マスターデータ（吉方位参拝・祐気取りの定番パワースポット）
// ----------------------------------------------------------------------------
export const FAMOUS_SHRINES_AND_TEMPLES: ShrineTempleEntry[] = [
  // 北海道・東北
  { id: 'hokkaido-jingu', name: '北海道神宮', kind: '神社', prefecture: '北海道', addressHint: '札幌市中央区宮ケ丘', lat: 43.0544, lng: 141.3078, benefit: '開拓運・仕事発展・金運・厄除け・良縁', isFamousPowerSpot: true },
  { id: 'hakodate-hachiman', name: '函館八幡宮', kind: '神社', prefecture: '北海道', addressHint: '函館市谷地頭町', lat: 41.7541, lng: 140.7198, benefit: '勝負運・事業繁栄・厄除け', isFamousPowerSpot: true },
  { id: 'iwaki-yama', name: '岩木山神社', kind: '神社', prefecture: '青森県', addressHint: '弘前市百沢', lat: 40.6258, lng: 140.3350, benefit: '開運招福・金運・農業商工業繁栄（津軽一宮）', isFamousPowerSpot: true },
  { id: 'chusonji', name: '中尊寺', kind: '寺院', prefecture: '岩手県', addressHint: '西磐井郡平泉町', lat: 39.0016, lng: 141.0998, benefit: '厄除け・心身浄化・家内安全', isFamousPowerSpot: true },
  { id: 'shiogama', name: '鹽竈神社', kind: '神社', prefecture: '宮城県', addressHint: '塩竈市一森山', lat: 38.3193, lng: 141.0124, benefit: '潮流を変える開運・安産・海上交通安全（陸奥一宮）', isFamousPowerSpot: true },
  { id: 'kinkasan', name: '金華山黄金山神社', kind: '神社', prefecture: '宮城県', addressHint: '石巻市鮎川浜金華山', lat: 38.2953, lng: 141.5608, benefit: '一生お金に困らない最強金運・商売繁盛', isFamousPowerSpot: true },
  { id: 'dewasanzan', name: '出羽三山神社（羽黒山）', kind: '神社', prefecture: '山形県', addressHint: '鶴岡市羽黒町', lat: 38.7031, lng: 139.9822, benefit: '再生と復活・人生の立て直し・心願成就', isFamousPowerSpot: true },
  { id: 'tsuga-tsutsukowake', name: '都々古別神社', kind: '神社', prefecture: '福島県', addressHint: '東白川郡棚倉町', lat: 37.0394, lng: 140.3911, benefit: '五穀豊穣・仕事運・勝負運（陸奥一宮）', isFamousPowerSpot: true },

  // 関東（東京・神奈川・埼玉・千葉・茨城・栃木・群馬）
  { id: 'meiji-jingu', name: '明治神宮', kind: '神社', prefecture: '東京都', addressHint: '渋谷区代々木神園町', lat: 35.6764, lng: 139.6993, benefit: '全体運底上げ・良縁・夫婦円満・清正井の浄化', isFamousPowerSpot: true },
  { id: 'tokyo-daijingu', name: '東京大神宮', kind: '神社', prefecture: '東京都', addressHint: '千代田区富士見', lat: 35.7001, lng: 139.7469, benefit: '恋愛成就・結婚良縁・復縁（東京のお伊勢さま）', isFamousPowerSpot: true },
  { id: 'kanda-myojin', name: '神田明神（神田神社）', kind: '神社', prefecture: '東京都', addressHint: '千代田区外神田', lat: 35.7020, lng: 139.7679, benefit: '仕事運・商売繁盛・勝負運・縁結び・厄除け', isFamousPowerSpot: true },
  { id: 'hie-jinja', name: '日枝神社', kind: '神社', prefecture: '東京都', addressHint: '千代田区永田町', lat: 35.6746, lng: 139.7403, benefit: '出世運・仕事発展・良縁・厄除け', isFamousPowerSpot: true },
  { id: 'sensoji', name: '浅草寺', kind: '寺院', prefecture: '東京都', addressHint: '台東区浅草', lat: 35.7148, lng: 139.7967, benefit: '所願成就・商売繁盛・金運・開運厄除け', isFamousPowerSpot: true },
  { id: 'zojoji', name: '増上寺', kind: '寺院', prefecture: '東京都', addressHint: '港区芝公園', lat: 35.6574, lng: 139.7483, benefit: '勝運（黒本尊）・厄除け・開運出世', isFamousPowerSpot: true },
  { id: 'koami-jinja', name: '小網神社', kind: '神社', prefecture: '東京都', addressHint: '中央区日本橋小網町', lat: 35.6842, lng: 139.7805, benefit: '強運厄除け・銭洗い金運・財運アップ', isFamousPowerSpot: true },
  { id: 'atago-jinja', name: '愛宕神社（出世の石段）', kind: '神社', prefecture: '東京都', addressHint: '港区愛宕', lat: 35.6647, lng: 139.7484, benefit: '出世運・キャリアアップ・勝負運・防火', isFamousPowerSpot: true },
  { id: 'ookunitama', name: '大國魂神社', kind: '神社', prefecture: '東京都', addressHint: '府中市宮町', lat: 35.6677, lng: 139.4793, benefit: '縁結び・厄除け・開運招福（武蔵国総社）', isFamousPowerSpot: true },
  { id: 'takaosan-yakuoin', name: '高尾山薬王院', kind: '寺院', prefecture: '東京都', addressHint: '八王子市高尾町', lat: 35.6259, lng: 139.2498, benefit: '開運招福・健脚健康・商売繁盛・天狗の除災', isFamousPowerSpot: true },
  { id: 'tsuruoka-hachiman', name: '鶴岡八幡宮', kind: '神社', prefecture: '神奈川県', addressHint: '鎌倉市雪ノ下', lat: 35.3258, lng: 139.5564, benefit: '勝負運・仕事運・再生と飛躍・良縁', isFamousPowerSpot: true },
  { id: 'samukawa-jinja', name: '寒川神社', kind: '神社', prefecture: '神奈川県', addressHint: '高座郡寒川町宮山', lat: 35.3748, lng: 139.3834, benefit: '全国唯一の八方除け・方位災難除け・大開運（相模一宮）', isFamousPowerSpot: true },
  { id: 'hakone-jinja', name: '箱根神社・九頭龍神社', kind: '神社', prefecture: '神奈川県', addressHint: '足柄下郡箱根町元箱根', lat: 35.2046, lng: 139.0253, benefit: '良縁成就・金運・勝負運・心願成就', isFamousPowerSpot: true },
  { id: 'enoshima-jinja', name: '江島神社', kind: '神社', prefecture: '神奈川県', addressHint: '藤沢市江の島', lat: 35.2998, lng: 139.4800, benefit: '金運財運（弁財天）・芸能美容・恋愛成就', isFamousPowerSpot: true },
  { id: 'kawasaki-daishi', name: '川崎大師（平間寺）', kind: '寺院', prefecture: '神奈川県', addressHint: '川崎市川崎区大師町', lat: 35.5342, lng: 139.7347, benefit: '厄除け大師・諸願成就・健康長寿', isFamousPowerSpot: true },
  { id: 'oomiya-hikawa', name: '武蔵一宮 氷川神社', kind: '神社', prefecture: '埼玉県', addressHint: 'さいたま市大宮区高鼻町', lat: 35.9167, lng: 139.6295, benefit: '縁結び・家庭円満・仕事運・人間関係調和', isFamousPowerSpot: true },
  { id: 'mitsumine-jinja', name: '三峯神社', kind: '神社', prefecture: '埼玉県', addressHint: '秩父市三峰', lat: 35.9248, lng: 138.9325, benefit: '強い氣・目標達成・悪縁断ち・仕事大開運', isFamousPowerSpot: true },
  { id: 'kawagoe-hikawa', name: '川越氷川神社', kind: '神社', prefecture: '埼玉県', addressHint: '川越市宮下町', lat: 35.9275, lng: 139.4888, benefit: '恋愛成就・結婚良縁・夫婦円満', isFamousPowerSpot: true },
  { id: 'naritasan', name: '成田山新勝寺', kind: '寺院', prefecture: '千葉県', addressHint: '成田市成田', lat: 35.7861, lng: 140.3183, benefit: '開運厄除け・商売繁盛・出世・交通安全', isFamousPowerSpot: true },
  { id: 'katori-jingu', name: '香取神宮', kind: '神社', prefecture: '千葉県', addressHint: '香取市香取', lat: 35.8861, lng: 140.5286, benefit: '勝運・道開き・仕事突破力（下総一宮・東国三社）', isFamousPowerSpot: true },
  { id: 'awa-jinja', name: '安房神社', kind: '神社', prefecture: '千葉県', addressHint: '館山市大神宮', lat: 34.9228, lng: 139.8364, benefit: '日本三大金運神社・事業繁栄・ものづくり（安房一宮）', isFamousPowerSpot: true },
  { id: 'kashima-jingu', name: '鹿島神宮', kind: '神社', prefecture: '茨城県', addressHint: '鹿嶋市宮中', lat: 35.9689, lng: 140.6314, benefit: '人生の旅立ち・勝利と決断・邪気払い（常陸一宮・東国三社）', isFamousPowerSpot: true },
  { id: 'oarai-isosaki', name: '大洗磯前神社', kind: '神社', prefecture: '茨城県', addressHint: '東茨城郡大洗町磯浜町', lat: 36.3147, lng: 140.5872, benefit: '難局突破・健康回復・良縁・開運', isFamousPowerSpot: true },
  { id: 'nikko-toshogu', name: '日光東照宮・二荒山神社', kind: '神社', prefecture: '栃木県', addressHint: '日光市山内', lat: 36.7581, lng: 139.5989, benefit: '仕事運・勝負運・良縁・金運・大開運', isFamousPowerSpot: true },
  { id: 'haruna-jinja', name: '榛名神社', kind: '神社', prefecture: '群馬県', addressHint: '高崎市榛名山町', lat: 36.4628, lng: 138.8700, benefit: '願望実現・商売繁盛・金運・良縁', isFamousPowerSpot: true },

  // 甲信越・北陸・東海
  { id: 'suwa-taisha', name: '諏訪大社（上社本宮・下社秋宮）', kind: '神社', prefecture: '長野県', addressHint: '諏訪市中洲宮山', lat: 35.9981, lng: 138.1194, benefit: '生命力強化・勝負運・商売繁盛（信濃一宮）', isFamousPowerSpot: true },
  { id: 'zenkoji', name: '善光寺', kind: '寺院', prefecture: '長野県', addressHint: '長野市元善町', lat: 36.6617, lng: 138.1877, benefit: '厄除け・極楽往生・良縁・家内安全', isFamousPowerSpot: true },
  { id: 'togakushi-jinja', name: '戸隠神社（奥社・中社）', kind: '神社', prefecture: '長野県', addressHint: '長野市戸隠', lat: 36.7575, lng: 138.0747, benefit: '天岩戸開きの開運・才能開花・心願成就', isFamousPowerSpot: true },
  { id: 'arayer-shinto', name: '新屋山神社', kind: '神社', prefecture: '山梨県', addressHint: '富士吉田市新屋', lat: 35.4694, lng: 138.7950, benefit: '日本三大金運神社・商売繁盛・財運向上', isFamousPowerSpot: true },
  { id: 'kitaguchi-hongu', name: '北口本宮冨士浅間神社', kind: '神社', prefecture: '山梨県', addressHint: '富士吉田市上吉田', lat: 35.4664, lng: 138.7989, benefit: '良縁・夫婦円満・道開き・富士山信仰', isFamousPowerSpot: true },
  { id: 'yahiko-jinja', name: '彌彦神社', kind: '神社', prefecture: '新潟県', addressHint: '西蒲原郡弥彦村弥彦', lat: 37.7067, lng: 138.8261, benefit: '仕事運・縁結び・財運（越後一宮）', isFamousPowerSpot: true },
  { id: 'shirayama-hime', name: '白山比咩神社', kind: '神社', prefecture: '石川県', addressHint: '白山市三宮町', lat: 36.4350, lng: 136.6356, benefit: '縁結び（菊理媛神）・人間関係修復・みそぎ浄化（加賀一宮）', isFamousPowerSpot: true },
  { id: 'keta-taisha', name: '氣多大社', kind: '神社', prefecture: '石川県', addressHint: '羽咋市寺家町', lat: 36.9258, lng: 136.7681, benefit: '恋愛成就・復縁・強い氣の充填（能登一宮）', isFamousPowerSpot: true },
  { id: 'eiheiji', name: '永平寺', kind: '寺院', prefecture: '福井県', addressHint: '吉田郡永平寺町', lat: 36.0508, lng: 136.3556, benefit: '精神安定・自己研鑽・厄除け', isFamousPowerSpot: true },
  { id: 'fuji-hongu-sengen', name: '富士山本宮浅間大社', kind: '神社', prefecture: '静岡県', addressHint: '富士宮市宮町', lat: 35.2272, lng: 138.6100, benefit: '美容と愛情運・安産・お水取り（湧玉池・駿河一宮）', isFamousPowerSpot: true },
  { id: 'mishima-taisha', name: '三嶋大社', kind: '神社', prefecture: '静岡県', addressHint: '三島市大宮町', lat: 35.1225, lng: 138.9189, benefit: '商売繁盛・事業再起・勝負運（伊豆一宮）', isFamousPowerSpot: true },
  { id: 'kunozan-toshogu', name: '久能山東照宮', kind: '神社', prefecture: '静岡県', addressHint: '静岡市駿河区根古屋', lat: 34.9647, lng: 138.4678, benefit: '出世・平和・財運・仕事大成', isFamousPowerSpot: true },
  { id: 'atsuta-jingu', name: '熱田神宮', kind: '神社', prefecture: '愛知県', addressHint: '名古屋市熱田区神宮', lat: 35.1275, lng: 136.9086, benefit: '必勝・出世・家内安全・厄除け（草薙神剣）', isFamousPowerSpot: true },
  { id: 'toyokawa-inari', name: '豊川稲荷（妙厳寺）', kind: '寺院', prefecture: '愛知県', addressHint: '豊川市豊川町', lat: 34.8253, lng: 137.3911, benefit: '商売繁盛・金運アップ・悪縁切り', isFamousPowerSpot: true },
  { id: 'masumida-jinja', name: '真清田神社', kind: '神社', prefecture: '愛知県', addressHint: '一宮市真清田', lat: 35.3075, lng: 136.8017, benefit: '仕事運・お水取り（神水舎）・芸能（尾張一宮）', isFamousPowerSpot: true },
  { id: 'ise-jingu-naiku', name: '伊勢神宮（皇大神宮・内宮）', kind: '神社', prefecture: '三重県', addressHint: '伊勢市宇治館町', lat: 34.4550, lng: 136.7258, benefit: '日本最高峰の総氏神・感謝と全体運の飛躍・開運', isFamousPowerSpot: true },
  { id: 'ise-jingu-geku', name: '伊勢神宮（豊受大神宮・外宮）', kind: '神社', prefecture: '三重県', addressHint: '伊勢市豊川町', lat: 34.4875, lng: 136.7036, benefit: '衣食住・産業・仕事運・金運の充実', isFamousPowerSpot: true },
  { id: 'tsubaki-okamiyashiro', name: '椿大神社', kind: '神社', prefecture: '三重県', addressHint: '鈴鹿市山本町', lat: 34.9628, lng: 136.4525, benefit: 'みちびき・転職や人生の岐路・縁結び（かなえ滝・伊勢一宮）', isFamousPowerSpot: true },

  // 関西（京都・大阪・兵庫・奈良・滋賀・和歌山）
  { id: 'fushimi-inari', name: '伏見稲荷大社', kind: '神社', prefecture: '京都府', addressHint: '京都市伏見区深草薮之内町', lat: 34.9671, lng: 135.7727, benefit: '商売繁盛・金運・事業拡大・願望成就（稲荷総本宮）', isFamousPowerSpot: true },
  { id: 'yasaka-jinja', name: '八坂神社', kind: '神社', prefecture: '京都府', addressHint: '京都市東山区祇園町', lat: 35.0037, lng: 135.7786, benefit: '厄除け・美容運（美御前社）・縁結び', isFamousPowerSpot: true },
  { id: 'shimogamo-jinja', name: '下鴨神社（賀茂御祖神社）', kind: '神社', prefecture: '京都府', addressHint: '京都市左京区下鴨泉川町', lat: 35.0392, lng: 135.7731, benefit: '良縁結婚（相生社）・美容・家庭円満（山城一宮）', isFamousPowerSpot: true },
  { id: 'kamigamo-jinja', name: '上賀茂神社（賀茂別雷神社）', kind: '神社', prefecture: '京都府', addressHint: '京都市北区上賀茂本山', lat: 35.0603, lng: 135.7525, benefit: '厄除け・方除け・必勝運（山城一宮）', isFamousPowerSpot: true },
  { id: 'kifune-jinja', name: '貴船神社', kind: '神社', prefecture: '京都府', addressHint: '京都市左京区鞍馬貴船町', lat: 35.1217, lng: 135.7628, benefit: '縁結び・復縁・お水取り・運気隆昌（氣生根）', isFamousPowerSpot: true },
  { id: 'yasui-konpiragu', name: '安井金比羅宮', kind: '神社', prefecture: '京都府', addressHint: '京都市東山区下弁天町', lat: 34.9994, lng: 135.7758, benefit: '悪縁切り・良縁結び（縁切り縁結び碑）', isFamousPowerSpot: true },
  { id: 'kiyomizudera', name: '清水寺', kind: '寺院', prefecture: '京都府', addressHint: '京都市東山区清水', lat: 34.9949, lng: 135.7850, benefit: '開運出世・良縁・延命健康（音羽の滝）', isFamousPowerSpot: true },
  { id: 'sumiyoshi-taisha', name: '住吉大社', kind: '神社', prefecture: '大阪府', addressHint: '大阪市住吉区住吉', lat: 34.6125, lng: 135.4928, benefit: '祓い浄化・商売繁盛・金運・旅の安全（摂津一宮）', isFamousPowerSpot: true },
  { id: 'osaka-tenmangu', name: '大阪天満宮', kind: '神社', prefecture: '大阪府', addressHint: '大阪市北区天神橋', lat: 34.6961, lng: 135.5125, benefit: '学業・資格合格・知恵とキャリアアップ', isFamousPowerSpot: true },
  { id: 'imamiya-ebisu', name: '今宮戎神社', kind: '神社', prefecture: '大阪府', addressHint: '大阪市浪速区恵美須西', lat: 34.6556, lng: 135.5025, benefit: '商売繁盛・金運招福（えべっさん）', isFamousPowerSpot: true },
  { id: 'ishikiri-tsurugiya', name: '石切劔箭神社（石切さん）', kind: '神社', prefecture: '大阪府', addressHint: '東大阪市東石切町', lat: 34.6800, lng: 135.6478, benefit: '病気平癒・腫れ物平癒・難局突破', isFamousPowerSpot: true },
  { id: 'ikuta-jinja', name: '生田神社', kind: '神社', prefecture: '兵庫県', addressHint: '神戸市中央区下山手通', lat: 34.6947, lng: 135.1911, benefit: '恋愛成就・縁結び・健康長寿・再生', isFamousPowerSpot: true },
  { id: 'nishinomiya-jinja', name: '西宮神社', kind: '神社', prefecture: '兵庫県', addressHint: '西宮市社家町', lat: 34.7336, lng: 135.3358, benefit: '商売繁盛・金運財運（えびす宮総本社）', isFamousPowerSpot: true },
  { id: 'izanagi-jingu', name: '伊弉諾神宮', kind: '神社', prefecture: '兵庫県', addressHint: '淡路市多賀', lat: 34.4594, lng: 134.8522, benefit: '夫婦円満・良縁・国生みの大開運（淡路一宮）', isFamousPowerSpot: true },
  { id: 'kasuga-taisha', name: '春日大社', kind: '神社', prefecture: '奈良県', addressHint: '奈良市春日野町', lat: 34.6814, lng: 135.8483, benefit: '家内安全・良縁・出世開運', isFamousPowerSpot: true },
  { id: 'oomiwa-jinja', name: '大神神社（三輪明神）', kind: '神社', prefecture: '奈良県', addressHint: '桜井市三輪', lat: 34.5297, lng: 135.8531, benefit: '日本最古の神社・人生全般の守護・お水取り（狭井神社・大和一宮）', isFamousPowerSpot: true },
  { id: 'kashihara-jingu', name: '橿原神宮', kind: '神社', prefecture: '奈良県', addressHint: '橿原市久米町', lat: 34.4883, lng: 135.7867, benefit: '開運招福・仕事発展・健康長寿', isFamousPowerSpot: true },
  { id: 'hiyoshi-taisha', name: '日吉大社', kind: '神社', prefecture: '滋賀県', addressHint: '大津市坂本', lat: 35.0717, lng: 135.8625, benefit: '魔除け・厄除け・方除け・縁結び', isFamousPowerSpot: true },
  { id: 'taga-taisha', name: '多賀大社', kind: '神社', prefecture: '滋賀県', addressHint: '犬上郡多賀町多賀', lat: 35.2225, lng: 136.2906, benefit: '延命長寿・縁結び・厄除け（お多賀さん）', isFamousPowerSpot: true },
  { id: 'kumano-hongu', name: '熊野本宮大社', kind: '神社', prefecture: '和歌山県', addressHint: '田辺市本宮町本宮', lat: 33.8406, lng: 135.7736, benefit: '蘇り（再生）・人生のやり直し・道開き（八咫烏）', isFamousPowerSpot: true },
  { id: 'kumano-nachi', name: '熊野那智大社・那智の滝', kind: '神社', prefecture: '和歌山県', addressHint: '東牟婁郡那智勝浦町', lat: 33.6689, lng: 135.8897, benefit: '延命長寿・心身浄化・良縁成就', isFamousPowerSpot: true },
  { id: 'koyasan', name: '高野山金剛峯寺・奥之院', kind: '寺院', prefecture: '和歌山県', addressHint: '伊都郡高野町高野山', lat: 34.2139, lng: 135.5844, benefit: '厄除け・精神浄化・先祖供養・諸願成就', isFamousPowerSpot: true },

  // 中国・四国
  { id: 'izumo-taisha', name: '出雲大社', kind: '神社', prefecture: '島根県', addressHint: '出雲市大社町杵築東', lat: 35.4020, lng: 132.6856, benefit: '日本最高峰の縁結び（恋愛・結婚・仕事・人脈の良縁）・出雲一宮', isFamousPowerSpot: true },
  { id: 'yaegaki-jinja', name: '八重垣神社', kind: '神社', prefecture: '島根県', addressHint: '松江市佐草町', lat: 35.4294, lng: 133.0736, benefit: '恋愛成就・結婚良縁（鏡の池の縁占い）', isFamousPowerSpot: true },
  { id: 'itsukushima-jinja', name: '厳島神社', kind: '神社', prefecture: '広島県', addressHint: '廿日市市宮島町', lat: 34.2958, lng: 132.3197, benefit: '金運財運・勝負運・海上交通安全・美容（安芸一宮）', isFamousPowerSpot: true },
  { id: 'kibitsu-jinja', name: '吉備津神社', kind: '神社', prefecture: '岡山県', addressHint: '岡山市北区吉備津', lat: 34.6708, lng: 133.8506, benefit: '金運・長寿・厄除け・鳴釜神事（備中一宮）', isFamousPowerSpot: true },
  { id: 'sumiyoshi-shimonoseki', name: '住吉神社（下関）', kind: '神社', prefecture: '山口県', addressHint: '下関市一の宮住吉', lat: 34.0003, lng: 130.9531, benefit: '祓い清め・開運厄除け（長門一宮）', isFamousPowerSpot: true },
  { id: 'kotohira-gu', name: '金刀比羅宮（こんぴらさん）', kind: '神社', prefecture: '香川県', addressHint: '仲多度郡琴平町', lat: 34.1839, lng: 133.8094, benefit: '金運招福・商売繁盛・医薬健康・海上安全', isFamousPowerSpot: true },
  { id: 'ishizuchi-jinja', name: '石鎚神社', kind: '神社', prefecture: '愛媛県', addressHint: '西条市西田', lat: 33.8997, lng: 133.1511, benefit: '願望成就・家内安全・厄除け', isFamousPowerSpot: true },
  { id: 'ooyamazumi-jinja', name: '大山祇神社', kind: '神社', prefecture: '愛媛県', addressHint: '今治市大三島町宮浦', lat: 34.2478, lng: 133.0056, benefit: '勝負運・出世・事業発展（伊予一宮）', isFamousPowerSpot: true },
  { id: 'ooasahiko-jinja', name: '大麻比古神社', kind: '神社', prefecture: '徳島県', addressHint: '鳴門市大麻町板東', lat: 34.1636, lng: 134.5025, benefit: '方除け・厄除け・交通安全（阿波一宮）', isFamousPowerSpot: true },
  { id: 'tosa-jinja', name: '土佐神社', kind: '神社', prefecture: '高知県', addressHint: '高知市一宮しなね', lat: 33.5889, lng: 133.5758, benefit: '開運招福・しなね様（土佐一宮）', isFamousPowerSpot: true },

  // 九州・沖縄
  { id: 'dazaifu-tenmangu', name: '太宰府天満宮', kind: '神社', prefecture: '福岡県', addressHint: '太宰府市宰府', lat: 33.5215, lng: 130.5349, benefit: '学業資格・仕事運・厄除け・誠の道開き', isFamousPowerSpot: true },
  { id: 'munakata-taisha', name: '宗像大社（辺津宮）', kind: '神社', prefecture: '福岡県', addressHint: '宗像市田島', lat: 33.8311, lng: 130.5142, benefit: '道開き・交通安全・金運・芸事上達', isFamousPowerSpot: true },
  { id: 'miyajidake-jinja', name: '宮地嶽神社', kind: '神社', prefecture: '福岡県', addressHint: '福津市宮司元町', lat: 33.7786, lng: 130.4861, benefit: '何事にも打ち勝つ開運神・商売繁盛・光の道', isFamousPowerSpot: true },
  { id: 'hakozaki-gu', name: '筥崎宮', kind: '神社', prefecture: '福岡県', addressHint: '福岡市東区箱崎', lat: 33.6147, lng: 130.4222, benefit: '勝運・厄除け・運気盛り返し（筑前一宮）', isFamousPowerSpot: true },
  { id: 'kushida-jinja', name: '櫛田神社', kind: '神社', prefecture: '福岡県', addressHint: '福岡市博多区上川端町', lat: 33.5931, lng: 130.4106, benefit: '商売繁盛・不老長寿（お櫛田さん）', isFamousPowerSpot: true },
  { id: 'yutoku-inari', name: '祐徳稲荷神社', kind: '神社', prefecture: '佐賀県', addressHint: '鹿島市古枝', lat: 33.0736, lng: 130.1078, benefit: '日本三大稲荷・商売繁盛・金運・良縁', isFamousPowerSpot: true },
  { id: 'suwa-nagasaki', name: '鎮西大社 諏訪神社', kind: '神社', prefecture: '長崎県', addressHint: '長崎市上西山町', lat: 32.7544, lng: 129.8825, benefit: '厄除け・縁結び・海上安全', isFamousPowerSpot: true },
  { id: 'aso-jinja', name: '阿蘇神社', kind: '神社', prefecture: '熊本県', addressHint: '阿蘇市一の宮町宮地', lat: 32.9478, lng: 131.1158, benefit: '縁結び（高砂の松）・願掛け・厄除け（肥後一宮）', isFamousPowerSpot: true },
  { id: 'usa-jingu', name: '宇佐神宮', kind: '神社', prefecture: '大分県', addressHint: '宇佐市南宇佐', lat: 33.5261, lng: 131.3747, benefit: '全国八幡宮の総本宮・仕事運・勝負運・縁結び（豊前一宮）', isFamousPowerSpot: true },
  { id: 'takachiho-jinja', name: '高千穂神社・天岩戸神社', kind: '神社', prefecture: '宮崎県', addressHint: '西臼杵郡高千穂町', lat: 32.7064, lng: 131.3022, benefit: '夫婦円満・縁結び・厄除け・大開運', isFamousPowerSpot: true },
  { id: 'aoshima-jinja', name: '青島神社', kind: '神社', prefecture: '宮崎県', addressHint: '宮崎市青島', lat: 31.8042, lng: 131.4753, benefit: '恋愛成就・結婚良縁・安産', isFamousPowerSpot: true },
  { id: 'udo-jingu', name: '鵜戸神宮', kind: '神社', prefecture: '宮崎県', addressHint: '日南市宮浦', lat: 31.6503, lng: 131.4664, benefit: '夫婦円満・子宝安産・運玉投げの願望成就', isFamousPowerSpot: true },
  { id: 'kirishima-jingu', name: '霧島神宮', kind: '神社', prefecture: '鹿児島県', addressHint: '霧島市霧島田口', lat: 31.8586, lng: 130.8714, benefit: '天孫降臨・新しいスタート・仕事大成・家内安全', isFamousPowerSpot: true },
  { id: 'naminoue-gu', name: '波上宮', kind: '神社', prefecture: '沖縄県', addressHint: '那覇市若狭', lat: 26.2206, lng: 127.6711, benefit: '良縁・安産・航海安全・開運招福（琉球八社筆頭）', isFamousPowerSpot: true },
];

// ----------------------------------------------------------------------------
// 5. Overpass API を併用したご自宅周辺の神社仏閣のリアルタイム取得
// ----------------------------------------------------------------------------
async function fetchNearbyShrinesFromOSM(lat: number, lng: number, radiusMeters = 12000): Promise<ShrineTempleEntry[]> {
  try {
    const query = `[out:json][timeout:6];(node["amenity"="place_of_worship"]["name"](around:${radiusMeters},${lat},${lng});way["amenity"="place_of_worship"]["name"](around:${radiusMeters},${lat},${lng}););out center 60;`;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = (await res.json()) as { elements?: Array<{ id: number; lat?: number; lon?: number; center?: { lat?: number; lon?: number }; tags?: Record<string, string> }> };
    if (!Array.isArray(json.elements)) return [];

    const items: ShrineTempleEntry[] = [];
    const seenNames = new Set<string>();

    for (const el of json.elements) {
      const name = el.tags?.name?.trim();
      if (!name || seenNames.has(name)) continue;
      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

      const religion = el.tags?.religion || '';
      const isShinto = religion === 'shinto' || /(神社|神宮|大社|八幡|天満宮|天神|稲荷|明神|氷川|熊野|諏訪|日枝|愛宕|浅間|弁財天)/.test(name);
      const isBuddhist = religion === 'buddhist' || /(寺|院|大師|観音|不動|薬師|地蔵|阿弥陀|如来)/.test(name);
      if (!isShinto && !isBuddhist) continue;

      seenNames.add(name);
      items.push({
        id: `osm-${el.id}`,
        name,
        kind: isShinto ? '神社' : '寺院',
        prefecture: el.tags?.['addr:province'] || '周辺エリア',
        addressHint: [el.tags?.['addr:city'], el.tags?.['addr:suburb'], el.tags?.['addr:street']].filter(Boolean).join('') || 'ご指定住所の周辺',
        lat: elLat,
        lng: elLng,
        benefit: isShinto ? '地域鎮守・開運招福・日盤の吉方参り' : '厄除け・心身安穏・所願成就',
        isFamousPowerSpot: false,
      });
    }
    return items;
  } catch (e) {
    console.warn('Overpass API fallback to famous shrine DB only:', e);
    return [];
  }
}

// ----------------------------------------------------------------------------
// 6. 指定座標から見て各方位にある神社仏閣を計算・分類して返す
// ----------------------------------------------------------------------------
export async function searchShrinesByDirection(
  origin: GeoPoint,
  useKigaku3060 = true,
  useMagneticNorth = true
): Promise<LocatedShrineTemple[]> {
  const nearbyOsm = await fetchNearbyShrinesFromOSM(origin.lat, origin.lng, 15000);
  const declinationWestDeg = calculateMagneticDeclinationWest(origin.lat, origin.lng);
  const activeDeclination = useMagneticNorth ? declinationWestDeg : 0;

  // 有名社寺DBとOSM周辺社寺をマージ（重複名を除外）
  const combined: ShrineTempleEntry[] = [...FAMOUS_SHRINES_AND_TEMPLES];
  const existingNames = new Set(FAMOUS_SHRINES_AND_TEMPLES.map(s => s.name));
  for (const item of nearbyOsm) {
    if (!existingNames.has(item.name)) {
      combined.push(item);
      existingNames.add(item.name);
    }
  }

  const results: LocatedShrineTemple[] = [];

  for (const s of combined) {
    const { distanceKm, bearingDeg } = calculateDistanceAndBearing(origin.lat, origin.lng, s.lat, s.lng);
    if (distanceKm < 0.2 || distanceKm > 550) continue; // 550km以内を対象

    const magneticBearingDeg = Math.round((((bearingDeg + declinationWestDeg) % 360) + 360) % 360);
    const direction = bearingToDirection(bearingDeg, useKigaku3060, activeDeclination);
    const distanceCategory =
      distanceKm <= 10
        ? '近距離（日盤・お散歩参拝向き：〜10km）'
        : distanceKm <= 60
        ? '中距離（日帰り祐気取り向き：10〜60km）'
        : '遠距離（吉方旅行・宿泊参拝向き：60km〜）';

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${origin.lat},${origin.lng}`)}&destination=${encodeURIComponent(s.name + ' ' + s.prefecture)}`;

    results.push({
      ...s,
      distanceKm,
      bearingDeg,
      magneticBearingDeg,
      declinationWestDeg,
      direction,
      distanceCategory,
      googleMapsUrl,
    });
  }

  // 有名社寺優先＆距離の近い順にソート
  results.sort((a, b) => {
    if (a.distanceKm <= 40 && b.distanceKm > 40) return -1;
    if (a.distanceKm > 40 && b.distanceKm <= 40) return 1;
    return a.distanceKm - b.distanceKm;
  });

  return results;
}
