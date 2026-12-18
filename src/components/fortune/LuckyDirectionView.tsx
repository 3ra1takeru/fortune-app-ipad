"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  FortuneResult,
  DirectionName,
  EIGHT_DIRECTIONS,
  calculateFortune,
  calculateLuckyDirections,
  getThreeBoardsForDate,
  getDestinationDirectionAdvice,
  SingleBoardDirectionEval,
} from '@/lib/fortune';
import {
  geocodeJapaneseAddress,
  searchShrinesByDirection,
  calculateDistanceAndBearing,
  bearingToDirection,
  calculateMagneticDeclinationWest,
  LocatedShrineTemple,
  GeoPoint,
} from '@/lib/shrine-finder';
import { LuckyDirectionMap } from '@/components/fortune/LuckyDirectionMap';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Compass,
  Sparkles,
  Calendar,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Copy,
  Check,
  Heart,
  Crown,
  Search,
  Navigation,
  ExternalLink,
  RotateCw,
  Loader2,
  Coffee,
  ArrowRight,
  Coins,
  Route,
  Home,
  Users,
} from 'lucide-react';

interface LuckyDirectionViewProps {
  result: FortuneResult;
  clientName?: string;
  partnerName?: string;
  isCompatibilityMode?: boolean;
  compact?: boolean;
  customerAddress?: string;
  householdHeadName?: string;
  householdHeadBirthdate?: string;
  onUpdateCustomerDirectionProfile?: (updates: {
    address?: string;
    householdHeadName?: string;
    householdHeadBirthdate?: string;
  }) => void;
}

// 方位ごとの基準角度（北=0°, 東=90°, 南=180°, 西=270°）
const DIRECTION_ANGLES: Record<DirectionName, { angle: number; span: number; shortLabel: string }> = {
  '北':   { angle: 0,   span: 30, shortLabel: '北 (N)' },
  '北東': { angle: 45,  span: 60, shortLabel: '北東 (NE)' },
  '東':   { angle: 90,  span: 30, shortLabel: '東 (E)' },
  '東南': { angle: 135, span: 60, shortLabel: '東南 (SE)' },
  '南':   { angle: 180, span: 30, shortLabel: '南 (S)' },
  '南西': { angle: 225, span: 60, shortLabel: '南西 (SW)' },
  '西':   { angle: 270, span: 30, shortLabel: '西 (W)' },
  '北西': { angle: 315, span: 60, shortLabel: '北西 (NW)' },
};

const ORDERED_DIRS: DirectionName[] = ['北', '北東', '東', '東南', '南', '南西', '西', '北西'];

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTopClockwise: number) {
  const rad = ((angleDegFromTopClockwise - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createDonutSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngle: number,
  endAngle: number
) {
  const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
  const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
  const startInner = polarToCartesian(cx, cy, rInner, endAngle);
  const endInner = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', startOuter.x, startOuter.y,
    'A', rOuter, rOuter, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    'L', endInner.x, endInner.y,
    'A', rInner, rInner, 0, largeArcFlag, 1, startInner.x, startInner.y,
    'Z',
  ].join(' ');
}

function shortStarName(star: string): string {
  return star
    .replace('一白水星', '一白')
    .replace('二黒土星', '二黒')
    .replace('三碧木星', '三碧')
    .replace('四緑木星', '四緑')
    .replace('五黄土星', '五黄')
    .replace('六白金星', '六白')
    .replace('七赤金星', '七赤')
    .replace('八白土星', '八白')
    .replace('九紫火星', '九紫');
}

function shortEvalBadge(evalItem: SingleBoardDirectionEval): string {
  if (evalItem.isMaxGood) return '🌟最大吉';
  if (evalItem.isGood) return '◎吉方';
  const br = evalItem.badReason || '';
  if (br.includes('五黄殺')) return '✕五黄殺';
  if (br.includes('暗剣殺')) return '✕暗剣殺';
  if (br.includes('歳破')) return '✕歳破';
  if (br.includes('月破')) return '✕月破';
  if (br.includes('日破')) return '✕日破';
  if (br.includes('本命殺')) return '✕本命殺';
  if (br.includes('本命的殺')) return '✕的殺';
  return '△凶方';
}

interface NineStarCompassDiskProps {
  title: string;
  subtitle?: string;
  centerStar: string;
  pillarText?: string;
  board: Record<DirectionName, SingleBoardDirectionEval>;
  tripleGoodDirections?: DirectionName[];
  southUp: boolean;
  size?: 'large' | 'small';
  selectedDirection?: DirectionName | 'ALL';
  onSelectDirection?: (dir: DirectionName) => void;
}

/**
 * 視覚的な八方位・九星円盤コンポーネント（SVG）
 * 「北が上（地図と同じ）」または「南が上（気学伝統）」を切替可能
 */
function NineStarCompassDisk({
  title,
  subtitle,
  centerStar,
  pillarText,
  board,
  tripleGoodDirections = [],
  southUp,
  size = 'large',
  selectedDirection = 'ALL',
  onSelectDirection,
}: NineStarCompassDiskProps) {
  const svgSize = size === 'large' ? 360 : 250;
  const cx = svgSize / 2;
  const cy = svgSize / 2;
  const rOuter = size === 'large' ? 156 : 108;
  const rInner = size === 'large' ? 54 : 38;
  const rLabel = size === 'large' ? 107 : 74;
  const rDirBadge = size === 'large' ? 140 : 97;

  return (
    <div className="flex flex-col items-center bg-white rounded-2xl border border-zinc-200/90 p-3 sm:p-4 shadow-2xs">
      <div className="text-center mb-1.5">
        <div className="text-xs sm:text-sm font-bold text-zinc-900 flex items-center justify-center gap-1.5">
          <Compass className="w-4 h-4 text-amber-600" />
          {title}
        </div>
        {subtitle && (
          <p className="text-[11px] text-zinc-500 font-medium">{subtitle}</p>
        )}
      </div>

      <div className="relative w-full flex justify-center">
        <svg
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className={size === 'large' ? 'w-full max-w-[340px] h-auto select-none' : 'w-full max-w-[230px] h-auto select-none'}
        >
          {/* 外周の装飾リング */}
          <circle
            cx={cx}
            cy={cy}
            r={rOuter + 14}
            fill="#fafaf9"
            stroke="#e4e4e7"
            strokeWidth="1.5"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rOuter}
            fill="none"
            stroke="#d4d4d8"
            strokeWidth="1"
          />

          {/* 8方位の扇形セクター */}
          {ORDERED_DIRS.map((dir) => {
            const evalItem = board[dir];
            const isTripleGood = tripleGoodDirections.includes(dir);
            const isSelected = selectedDirection === dir;

            // 北が上なら angle そのまま、南が上なら +180°回転
            const baseCenterAngle = DIRECTION_ANGLES[dir].angle + (southUp ? 180 : 0);
            const halfSpan = 22.5;
            const startAngle = baseCenterAngle - halfSpan;
            const endAngle = baseCenterAngle + halfSpan;

            const pathData = createDonutSectorPath(cx, cy, rInner, rOuter, startAngle, endAngle);
            const labelPos = polarToCartesian(cx, cy, rLabel, baseCenterAngle);
            const dirPos = polarToCartesian(cx, cy, rDirBadge, baseCenterAngle);
            const starPos = polarToCartesian(cx, cy, size === 'large' ? 80 : 56, baseCenterAngle);

            let fill = '#f4f4f5';
            let stroke = '#d4d4d8';
            let textColor = '#3f3f46';
            let statusColor = '#71717a';

            if (isTripleGood) {
              fill = '#fef3c7';
              stroke = '#d97706';
              textColor = '#78350f';
              statusColor = '#b45309';
            } else if (evalItem?.isMaxGood) {
              fill = '#dcfce7';
              stroke = '#16a34a';
              textColor = '#065f46';
              statusColor = '#15803d';
            } else if (evalItem?.isGood) {
              fill = '#ecfdf5';
              stroke = '#34d399';
              textColor = '#065f46';
              statusColor = '#059669';
            } else if (
              evalItem?.badReason?.includes('五黄殺') ||
              evalItem?.badReason?.includes('暗剣殺') ||
              evalItem?.badReason?.includes('破') ||
              evalItem?.badReason?.includes('本命')
            ) {
              fill = '#fff1f2';
              stroke = '#fda4af';
              textColor = '#881337';
              statusColor = '#e11d48';
            }

            if (isSelected) {
              stroke = '#18181b';
            }

            const statusShort = isTripleGood
              ? '👑三盤吉'
              : evalItem
              ? shortEvalBadge(evalItem)
              : '';

            return (
              <g
                key={dir}
                onClick={() => onSelectDirection && onSelectDirection(dir)}
                className={onSelectDirection ? 'cursor-pointer transition-opacity hover:opacity-90' : ''}
              >
                <path
                  d={pathData}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isTripleGood || isSelected ? 2.5 : 1.2}
                />

                {/* 方角名（外周寄り） */}
                <text
                  x={dirPos.x}
                  y={dirPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={textColor}
                  fontSize={size === 'large' ? '12' : '9.5'}
                  fontWeight="800"
                >
                  {dir}
                </text>

                {/* 吉凶バッジ（中間） */}
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={statusColor}
                  fontSize={size === 'large' ? '10.5' : '8'}
                  fontWeight="700"
                >
                  {statusShort}
                </text>

                {/* 九星名（内周寄り） */}
                <text
                  x={starPos.x}
                  y={starPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={textColor}
                  fontSize={size === 'large' ? '11' : '8.5'}
                  fontWeight="600"
                >
                  {evalItem ? (size === 'large' ? evalItem.starName.replace('水星', '').replace('土星', '').replace('木星', '').replace('金星', '').replace('火星', '') : shortStarName(evalItem.starName)) : ''}
                </text>
              </g>
            );
          })}

          {/* 中宮（センター円） */}
          <circle
            cx={cx}
            cy={cy}
            r={rInner}
            fill="#ffffff"
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <text
            x={cx}
            y={cy - (size === 'large' ? 14 : 10)}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#78350f"
            fontSize={size === 'large' ? '10' : '8'}
            fontWeight="700"
          >
            中宮{pillarText ? `（${pillarText}）` : ''}
          </text>
          <text
            x={cx}
            y={cy + (size === 'large' ? 5 : 4)}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#18181b"
            fontSize={size === 'large' ? '14' : '10.5'}
            fontWeight="800"
          >
            {centerStar}
          </text>
          {size === 'large' && (
            <text
              x={cx}
              y={cy + 24}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#71717a"
              fontSize="9"
              fontWeight="600"
            >
              {southUp ? '▲南が上（気学）' : '▲北が上（地図）'}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}

export function LuckyDirectionView({
  result,
  clientName = '',
  partnerName = '',
  isCompatibilityMode = false,
  compact = false,
  customerAddress = '',
  householdHeadName = '',
  householdHeadBirthdate = '',
  onUpdateCustomerDirectionProfile,
}: LuckyDirectionViewProps) {
  const [targetPerson, setTargetPerson] = useState<'person1' | 'person2' | 'shared' | 'householdHead' | 'familyRelocation'>('person1');
  const [selectedDirection, setSelectedDirection] = useState<DirectionName | 'ALL'>('ALL');
  const [copied, setCopied] = useState(false);
  const [copiedAdvice, setCopiedAdvice] = useState(false);
  const [savedProfileBadge, setSavedProfileBadge] = useState<string | null>(null);

  // ご家族での引っ越し（ご主人・世帯主）の入力ステート
  const [headNameInput, setHeadNameInput] = useState<string>(householdHeadName || '');
  const [headBirthdateInput, setHeadBirthdateInput] = useState<string>(householdHeadBirthdate || '');

  useEffect(() => {
    setHeadNameInput(householdHeadName || '');
  }, [householdHeadName]);

  useEffect(() => {
    setHeadBirthdateInput(householdHeadBirthdate || '');
  }, [householdHeadBirthdate]);

  // 円盤の向き（デフォルトは地図と見比べやすい「北が上」）
  const [southUp, setSouthUp] = useState<boolean>(false);

  const hasPartner = Boolean(isCompatibilityMode && result.partnerNature);

  // 1人目用の吉方位ガイド（ご本人）
  const guidePerson1 = useMemo(
    () => calculateLuckyDirections(result, clientName, partnerName, isCompatibilityMode),
    [result, clientName, partnerName, isCompatibilityMode]
  );

  // 2人目用の吉方位ガイド（相性モード時）
  const guidePerson2 = useMemo(() => {
    if (!hasPartner || !result.partnerNature) return null;
    const swappedResult: FortuneResult = {
      ...result,
      nature: result.partnerNature,
    };
    return calculateLuckyDirections(swappedResult, partnerName || 'お相手', clientName, false);
  }, [hasPartner, result, partnerName, clientName]);

  // ご主人・世帯主用の吉方位ガイド（ご家族での引っ越し用）
  const guideHouseholdHead = useMemo(() => {
    const trimmedBirth = headBirthdateInput.trim();
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmedBirth)) {
      try {
        const displayName = headNameInput.trim() || 'ご主人（世帯主）';
        const headFortune = calculateFortune(trimmedBirth, displayName, 'male');
        return calculateLuckyDirections(headFortune, displayName, clientName, false);
      } catch {
        // fallback below
      }
    }
    if (guidePerson2) {
      return guidePerson2;
    }
    return null;
  }, [headBirthdateInput, headNameInput, clientName, guidePerson2]);

  const activeGuide = useMemo(() => {
    if ((targetPerson === 'householdHead' || targetPerson === 'familyRelocation') && guideHouseholdHead) {
      return guideHouseholdHead;
    }
    if (targetPerson === 'person2' && guidePerson2) {
      return guidePerson2;
    }
    return guidePerson1;
  }, [targetPerson, guideHouseholdHead, guidePerson2, guidePerson1]);

  const person1Display = clientName.trim() ? `${clientName.trim()}さん` : 'ご本人（あなた）';
  const person2Display = partnerName.trim() ? `${partnerName.trim()}さん` : '2人目（お相手）';
  const headDisplay = headNameInput.trim()
    ? `${headNameInput.trim()}さん（ご主人・世帯主）`
    : hasPartner && partnerName.trim()
    ? `${partnerName.trim()}さん（ご主人・世帯主）`
    : 'ご主人（世帯主）';

  // 円盤表示用の選択日（初期値は最初の三盤完全一致日、なければ今日の日付）
  const defaultBoardDate = useMemo(() => {
    if (activeGuide.exactBoardMatchDays.length > 0) {
      return activeGuide.exactBoardMatchDays[0].dateStr;
    }
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [activeGuide]);

  const [selectedBoardDate, setSelectedBoardDate] = useState<string>(defaultBoardDate);

  useEffect(() => {
    setSelectedBoardDate(defaultBoardDate);
  }, [defaultBoardDate]);

  // 選択された日の年盤・月盤・日盤の全8方位データ
  const rawBoardSnapshot = useMemo(
    () => getThreeBoardsForDate(selectedBoardDate, activeGuide.honmeiStar, activeGuide.getsumeiStar),
    [selectedBoardDate, activeGuide.honmeiStar, activeGuide.getsumeiStar]
  );

  // ご家族全員安心モード時：ご主人が吉方 かつ ご本人も凶方位にならない方角に絞り込んだスナップショット
  const person1BoardSnapshot = useMemo(
    () => getThreeBoardsForDate(selectedBoardDate, guidePerson1.honmeiStar, guidePerson1.getsumeiStar),
    [selectedBoardDate, guidePerson1.honmeiStar, guidePerson1.getsumeiStar]
  );

  const boardSnapshot = useMemo(() => {
    if (targetPerson !== 'familyRelocation' || !guideHouseholdHead) {
      return rawBoardSnapshot;
    }
    const mergeBoard = (
      headBoard: Record<DirectionName, SingleBoardDirectionEval>,
      selfBoard: Record<DirectionName, SingleBoardDirectionEval>
    ): Record<DirectionName, SingleBoardDirectionEval> => {
      const merged = {} as Record<DirectionName, SingleBoardDirectionEval>;
      for (const dir of ORDERED_DIRS) {
        const hEv = headBoard[dir];
        const sEv = selfBoard[dir];
        const selfHasSevereBad = Boolean(sEv?.badReason);
        const bothSafeGood = Boolean(hEv?.isGood && !selfHasSevereBad);
        merged[dir] = {
          ...hEv,
          isGood: bothSafeGood,
          isMaxGood: Boolean(bothSafeGood && (hEv.isMaxGood || sEv.isGood)),
          badReason: hEv.badReason
            ? `ご主人:${hEv.badReason}`
            : selfHasSevereBad
            ? `ご主人◎だがご本人:${sEv.badReason}`
            : null,
        };
      }
      return merged;
    };

    const yBoard = mergeBoard(rawBoardSnapshot.yearBoard, person1BoardSnapshot.yearBoard);
    const mBoard = mergeBoard(rawBoardSnapshot.monthBoard, person1BoardSnapshot.monthBoard);
    const dBoard = mergeBoard(rawBoardSnapshot.dayBoard, person1BoardSnapshot.dayBoard);
    const tripleDirs = ORDERED_DIRS.filter(
      (dir) => yBoard[dir].isGood && mBoard[dir].isGood && dBoard[dir].isGood
    );

    return {
      ...rawBoardSnapshot,
      yearBoard: yBoard,
      monthBoard: mBoard,
      dayBoard: dBoard,
      tripleGoodDirections: tripleDirs,
    };
  }, [targetPerson, guideHouseholdHead, rawBoardSnapshot, person1BoardSnapshot]);

  // ============================================================================
  // 共通の出発地（ご自宅など）＆ 神社仏閣検索ステート
  // ============================================================================
  const [addressQuery, setAddressQuery] = useState<string>(customerAddress || '');
  const [originLocation, setOriginLocation] = useState<GeoPoint | null>(null);
  const [shrineResults, setShrineResults] = useState<LocatedShrineTemple[]>([]);
  const [isSearchingShrines, setIsSearchingShrines] = useState<boolean>(false);
  const [shrineError, setShrineError] = useState<string | null>(null);
  const [shrineFilterMode, setShrineFilterMode] = useState<'triple' | 'yearGood' | 'dayGood' | 'allGood'>('triple');
  const [distanceFilter, setDistanceFilter] = useState<'all' | 'near' | 'middle' | 'far'>('all');
  const [useKigaku3060, setUseKigaku3060] = useState<boolean>(true);
  // 磁気偏角（磁北）を初期状態で考慮ONにする
  const [useMagneticNorth, setUseMagneticNorth] = useState<boolean>(true);
  const lastAutoSearchedCustomerAddressRef = useRef<string>('');

  const originDeclinationWest = useMemo(
    () =>
      originLocation
        ? calculateMagneticDeclinationWest(originLocation.lat, originLocation.lng)
        : 7.6,
    [originLocation]
  );

  // 偏角ON/OFFや30°/60°切替に即座に連動した神社仏閣リスト
  const resolvedShrineResults = useMemo(() => {
    return shrineResults.map((s) => {
      const dec = useMagneticNorth ? s.declinationWestDeg : 0;
      return {
        ...s,
        direction: bearingToDirection(s.bearingDeg, useKigaku3060, dec),
      };
    });
  }, [shrineResults, useKigaku3060, useMagneticNorth]);

  // ============================================================================
  // 行きたい場所（目的地）の方角判定＆吉貯金・寄り道アドバイス用ステート
  // ============================================================================
  const [destinationQuery, setDestinationQuery] = useState<string>('');
  const [destinationPoint, setDestinationPoint] = useState<{
    name: string;
    lat: number;
    lng: number;
    distanceKm: number;
    bearingDeg: number;
    direction: DirectionName;
  } | null>(null);
  const [adviceDirection, setAdviceDirection] = useState<DirectionName>('南');
  const [isCalculatingDest, setIsCalculatingDest] = useState<boolean>(false);
  const [destError, setDestError] = useState<string | null>(null);

  // 円盤で方角が選択されたらアドバイスの方角にも連動
  const handleSelectDirectionOnDisk = useCallback((dir: DirectionName) => {
    setSelectedDirection(prev => (prev === dir ? 'ALL' : dir));
    setAdviceDirection(dir);
  }, []);

  // 選択中の「行きたい方角（adviceDirection）」に対する日盤・月盤・年盤アドバイス＆吉貯金プラン
  const destinationAdvice = useMemo(
    () =>
      getDestinationDirectionAdvice(
        selectedBoardDate,
        adviceDirection,
        activeGuide.honmeiStar,
        activeGuide.getsumeiStar,
        destinationPoint?.direction === adviceDirection ? destinationPoint.name : undefined
      ),
    [selectedBoardDate, adviceDirection, activeGuide.honmeiStar, activeGuide.getsumeiStar, destinationPoint]
  );

  // 出発地と目的地から方角・距離を自動判定する
  const handleDiagnoseDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    const destTrimmed = destinationQuery.trim();
    if (!destTrimmed) {
      setDestError('行きたい場所（都市名・駅名・観光地・住所など）を入力するか、下の方角ボタンをタップしてください。');
      return;
    }

    setIsCalculatingDest(true);
    setDestError(null);
    try {
      let currentOrigin = originLocation;
      if (!currentOrigin) {
        const originTrimmed = addressQuery.trim();
        if (!originTrimmed) {
          setDestError('方角を計算するため、出発地（ご自宅の市区町村や最寄り駅）も入力してください。');
          setIsCalculatingDest(false);
          return;
        }
        const resolvedOrigin = await geocodeJapaneseAddress(originTrimmed);
        if (!resolvedOrigin) {
          setDestError('出発地の位置情報が見つかりませんでした（例：東京都新宿区、大阪駅など）。');
          setIsCalculatingDest(false);
          return;
        }
        currentOrigin = resolvedOrigin;
        setOriginLocation(resolvedOrigin);
        // 同時に神社リストも取得しておく
        searchShrinesByDirection(resolvedOrigin, useKigaku3060).then(setShrineResults).catch(() => {});
      }

      const resolvedDest = await geocodeJapaneseAddress(destTrimmed);
      if (!resolvedDest) {
        setDestError('行きたい場所の位置情報が見つかりませんでした。駅名や市区町村名で再度お試しいただくか、方角ボタンから直接選択してください。');
        setIsCalculatingDest(false);
        return;
      }

      const { distanceKm, bearingDeg } = calculateDistanceAndBearing(
        currentOrigin.lat,
        currentOrigin.lng,
        resolvedDest.lat,
        resolvedDest.lng
      );
      const dec = useMagneticNorth
        ? calculateMagneticDeclinationWest(currentOrigin.lat, currentOrigin.lng)
        : 0;
      const dir = bearingToDirection(bearingDeg, useKigaku3060, dec);

      setDestinationPoint({
        name: resolvedDest.displayName || destTrimmed,
        lat: resolvedDest.lat,
        lng: resolvedDest.lng,
        distanceKm,
        bearingDeg,
        direction: dir,
      });
      setAdviceDirection(dir);
    } catch (err) {
      console.error(err);
      setDestError('目的地の方角計算中に通信エラーが発生しました。');
    } finally {
      setIsCalculatingDest(false);
    }
  };

  const executeShrineSearch = useCallback(async (queryText: string, saveToProfile = true) => {
    const trimmed = queryText.trim();
    if (!trimmed) {
      setShrineError('ご自宅や出発地の住所・駅名・郵便番号を入力してください。');
      return;
    }
    setIsSearchingShrines(true);
    setShrineError(null);
    try {
      const loc = await geocodeJapaneseAddress(trimmed);
      if (!loc) {
        setShrineError('住所の位置情報が見つかりませんでした。市区町村名や駅名（例：東京都新宿区、横浜駅など）で再度お試しください。');
        setIsSearchingShrines(false);
        return;
      }
      setOriginLocation(loc);
      if (saveToProfile && onUpdateCustomerDirectionProfile && trimmed !== '現在地') {
        onUpdateCustomerDirectionProfile({ address: trimmed });
        setSavedProfileBadge('✓ お客様のご自宅住所に保存しました');
        setTimeout(() => setSavedProfileBadge(null), 3500);
      }
      const found = await searchShrinesByDirection(loc, useKigaku3060);
      setShrineResults(found);
    } catch (e) {
      console.error(e);
      setShrineError('神社仏閣の検索中に通信エラーが発生しました。');
    } finally {
      setIsSearchingShrines(false);
    }
  }, [useKigaku3060, onUpdateCustomerDirectionProfile]);

  // お客様情報に保存されている住所が読み込まれたら自動的にマップ＆神社仏閣を初期化する
  useEffect(() => {
    const trimmed = (customerAddress || '').trim();
    if (!trimmed) return;
    setAddressQuery(trimmed);
    if (lastAutoSearchedCustomerAddressRef.current !== trimmed) {
      lastAutoSearchedCustomerAddressRef.current = trimmed;
      executeShrineSearch(trimmed, false);
    }
  }, [customerAddress, executeShrineSearch]);

  const handleSaveHouseholdHeadProfile = () => {
    const trimmedBirth = headBirthdateInput.trim();
    const trimmedName = headNameInput.trim();
    if (onUpdateCustomerDirectionProfile) {
      onUpdateCustomerDirectionProfile({
        address: addressQuery.trim() || customerAddress || '',
        householdHeadName: trimmedName,
        householdHeadBirthdate: trimmedBirth,
      });
      setSavedProfileBadge('✓ ご主人（世帯主）情報・ご自宅住所をお客様情報に保存しました');
      setTimeout(() => setSavedProfileBadge(null), 3500);
    }
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmedBirth)) {
      setTargetPerson('householdHead');
    }
  };

  const handleOriginChangeFromMap = useCallback(async (newOrigin: GeoPoint) => {
    setOriginLocation(newOrigin);
    setShrineError(null);
    try {
      const found = await searchShrinesByDirection(newOrigin, useKigaku3060);
      setShrineResults(found);
    } catch (e) {
      console.error(e);
    }
  }, [useKigaku3060]);

  const handleUseCurrentGeolocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setShrineError('お使いの端末では現在地の取得がサポートされていません。住所を入力してください。');
      return;
    }
    setIsSearchingShrines(true);
    setShrineError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc: GeoPoint = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            displayName: `現在地（北緯${pos.coords.latitude.toFixed(3)}° 東経${pos.coords.longitude.toFixed(3)}°）`,
          };
          setOriginLocation(loc);
          setAddressQuery('現在地');
          const found = await searchShrinesByDirection(loc, useKigaku3060);
          setShrineResults(found);
        } catch (e) {
          console.error(e);
          setShrineError('現在地周辺の神社仏閣の検索に失敗しました。');
        } finally {
          setIsSearchingShrines(false);
        }
      },
      () => {
        setIsSearchingShrines(false);
        setShrineError('現在地の取得が許可されなかったか、取得できませんでした。住所や駅名を直接入力してください。');
      },
      { timeout: 8000 }
    );
  };

  // 吉方位でフィルタリングした神社仏閣リスト
  const filteredShrines = useMemo(() => {
    if (resolvedShrineResults.length === 0) return [];

    const yearGoodDirs = new Set<DirectionName>(
      activeGuide.yearDirections.filter(d => d.isGood).map(d => d.direction)
    );
    const tripleDirs = new Set<DirectionName>(boardSnapshot.tripleGoodDirections);
    const dayGoodDirs = new Set<DirectionName>(
      EIGHT_DIRECTIONS.filter(m => boardSnapshot.dayBoard[m.name].isGood).map(m => m.name)
    );

    return resolvedShrineResults.filter((shrine) => {
      if (selectedDirection !== 'ALL') {
        if (shrine.direction !== selectedDirection) return false;
      } else {
        if (shrineFilterMode === 'triple') {
          const targetSet = tripleDirs.size > 0 ? tripleDirs : yearGoodDirs.size > 0 ? yearGoodDirs : dayGoodDirs;
          if (!targetSet.has(shrine.direction)) return false;
        } else if (shrineFilterMode === 'yearGood') {
          if (!yearGoodDirs.has(shrine.direction)) return false;
        } else if (shrineFilterMode === 'dayGood') {
          if (!dayGoodDirs.has(shrine.direction)) return false;
        } else {
          if (!yearGoodDirs.has(shrine.direction) && !dayGoodDirs.has(shrine.direction)) return false;
        }
      }

      if (distanceFilter === 'near' && shrine.distanceKm > 15) return false;
      if (distanceFilter === 'middle' && (shrine.distanceKm <= 15 || shrine.distanceKm > 80)) return false;
      if (distanceFilter === 'far' && shrine.distanceKm <= 80) return false;
      return true;
    });
  }, [
    resolvedShrineResults,
    activeGuide.yearDirections,
    boardSnapshot.tripleGoodDirections,
    boardSnapshot.dayBoard,
    selectedDirection,
    shrineFilterMode,
    distanceFilter,
  ]);

  // 悪い方角へ行く時の「その日の日盤の吉方位の近場（15km以内）」にある神社仏閣候補
  const detourNearbyShrines = useMemo(() => {
    if (resolvedShrineResults.length === 0) return [];
    const dayGoodSet = new Set<DirectionName>(destinationAdvice.dayGoodDirections.map(d => d.direction));
    return resolvedShrineResults
      .filter(s => dayGoodSet.has(s.direction) && s.distanceKm <= 25)
      .slice(0, 3);
  }, [resolvedShrineResults, destinationAdvice.dayGoodDirections]);

  const handleCopyTalk = async () => {
    try {
      await navigator.clipboard.writeText(activeGuide.talkScript.replace(/^「|」$/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyAdviceTalk = async () => {
    try {
      await navigator.clipboard.writeText(destinationAdvice.talkScript.replace(/^「|」$/g, ''));
      setCopiedAdvice(true);
      setTimeout(() => setCopiedAdvice(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* ヘッダー＆初心者占い師向け吉方位トーク例 */}
      <Card className="border border-amber-200/90 shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-white">
        <CardHeader className="pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-amber-100/80">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-amber-600 hover:bg-amber-600 text-white border-0 px-3 py-0.5 text-[11px] font-semibold">
                <Compass className="w-3.5 h-3.5 mr-1" /> 九星気学・吉方位円盤＆吉貯金・神社仏閣ナビ
              </Badge>
              <Badge variant="outline" className="border-amber-300 text-amber-900 bg-white/90 text-[11px] font-semibold">
                {targetPerson === 'householdHead'
                  ? `🏠 引っ越し基準（${headDisplay}）`
                  : targetPerson === 'familyRelocation'
                  ? `👨‍👩‍👧 家族引っ越し共通（${headDisplay} × ${person1Display}）`
                  : `👤 ${person1Display}`}
                ｜本命星：{activeGuide.honmeiStar} ／ 月命星：{activeGuide.getsumeiStar} ／ 日命星：{activeGuide.nichimeiStar}
              </Badge>
              {savedProfileBadge && (
                <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white border-0 text-[10px]">
                  {savedProfileBadge}
                </Badge>
              )}
            </div>

            {hasPartner && (
              <div className="flex items-center gap-1 bg-white/90 p-1 rounded-xl border border-rose-200">
                <button
                  type="button"
                  onClick={() => setTargetPerson('person1')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    targetPerson === 'person1' ? 'bg-rose-500 text-white shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {person1Display}
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPerson('person2')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    targetPerson === 'person2' ? 'bg-rose-500 text-white shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {person2Display}
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPerson('shared')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                    targetPerson === 'shared' ? 'bg-rose-600 text-white shadow-2xs' : 'text-rose-700 hover:bg-rose-50'
                  }`}
                >
                  <Heart className="w-3 h-3" /> 二人共通
                </button>
              </div>
            )}
          </div>

          <CardTitle className="text-lg sm:text-xl font-bold text-zinc-900 mt-2 flex items-center gap-2" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
            吉方位円盤・行きたい場所の対策（吉貯金）＆ 吉方位の神社仏閣検索
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-zinc-600 mt-0.5">
            九星気学の八方位円盤（年盤・月盤・日盤）と特大開運日、行きたい場所が悪い方角だった場合の「吉貯金・日盤寄り道開運法」、住所からの吉方位神社仏閣検索をまとめて行えます。
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-5 space-y-4 bg-white/80">
          {/* ====================================================================
              🏠 お客様のご自宅住所設定 ＆ ご家族での引っ越し方位モード（ご主人・世帯主ベース）
             ==================================================================== */}
          <div className="bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/50 border-2 border-emerald-200/90 rounded-2xl p-3.5 sm:p-4 space-y-3.5 shadow-2xs">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-emerald-700 hover:bg-emerald-700 text-white border-0 text-[10px]">
                    <Home className="w-3 h-3 mr-1" /> お客様の住所設定 ＆ ご家族での引っ越し方位ルール
                  </Badge>
                  {customerAddress?.trim() ? (
                    <Badge variant="outline" className="bg-white border-emerald-300 text-emerald-900 text-[10px] font-bold">
                      📍 お客様情報に自宅住所設定済：{customerAddress}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-white border-zinc-300 text-zinc-600 text-[10px]">
                      📍 自宅住所：未設定（下から登録すると次回も自動表示されます）
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-zinc-800 leading-relaxed font-medium">
                  💡 <strong>ご家族での引っ越しの方位ルール：</strong>
                  個人の旅行・神社参拝・吉貯金は「ご本人（{person1Display}）」の星で見ますが、
                  <span className="text-emerald-900 font-bold underline decoration-emerald-400">
                    ご家族での引っ越し・転居・新築の場合は、一般的に一家の柱である「ご主人（世帯主）」をベースに行うのが良い
                  </span>
                  とされています。
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
              {/* 左：お客様のご自宅住所の設定・保存 */}
              <div className="lg:col-span-5 bg-white/95 border border-emerald-200/90 rounded-xl p-3 space-y-2">
                <label className="text-[11px] font-bold text-emerald-950 flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    お客様のご自宅住所（吉方位マップ・引っ越し基準地）
                  </span>
                  {originLocation && (
                    <span className="text-[10px] text-emerald-700 font-semibold">マップ連動中</span>
                  )}
                </label>
                <div className="flex gap-1.5">
                  <Input
                    type="text"
                    value={addressQuery}
                    onChange={(e) => setAddressQuery(e.target.value)}
                    placeholder="例：東京都世田谷区三軒茶屋、名古屋市千種区"
                    className="h-9 text-xs rounded-xl border-emerald-200 bg-white"
                  />
                  <Button
                    type="button"
                    disabled={isSearchingShrines}
                    onClick={() => executeShrineSearch(addressQuery, true)}
                    className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0"
                  >
                    {isSearchingShrines ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      '住所を保存＆反映'
                    )}
                  </Button>
                </div>
                <p className="text-[10px] text-zinc-500">
                  ※ここで設定した住所はお客様の顧客情報に保存され、次回呼び出し時にも自動で自宅からの方位線マップと吉方位神社を表示します。
                </p>
              </div>

              {/* 右：ご主人（世帯主）の生年月日設定 ＆ 引っ越し方位ワンタップ切替 */}
              <div className="lg:col-span-7 bg-white/95 border border-amber-200/90 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <span className="text-[11px] font-bold text-amber-950 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-amber-600" />
                    ご家族での引っ越し用：ご主人（世帯主）の生年月日・お名前
                  </span>
                  {guideHouseholdHead && (
                    <Badge className="bg-amber-100 text-amber-950 border border-amber-300 text-[10px]">
                      ご主人：{guideHouseholdHead.honmeiStar}（月命：{guideHouseholdHead.getsumeiStar}）
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-4">
                    <Input
                      type="text"
                      value={headNameInput}
                      onChange={(e) => setHeadNameInput(e.target.value)}
                      placeholder="ご主人のお名前（例：太郎）"
                      className="h-8 text-xs rounded-lg border-amber-200 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-5 flex items-center gap-1">
                    <span className="text-[10px] font-bold text-zinc-500 shrink-0">生年月日:</span>
                    <input
                      type="date"
                      value={headBirthdateInput}
                      onChange={(e) => setHeadBirthdateInput(e.target.value)}
                      className="h-8 w-full px-2 text-xs font-bold rounded-lg border border-amber-200 bg-white text-zinc-900"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSaveHouseholdHeadProfile}
                      className="w-full h-8 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold"
                    >
                      保存してご主人で鑑定
                    </Button>
                  </div>
                </div>

                {/* 方位の鑑定ベース切替ボタン（ご本人 / ご主人ベース / 家族全員共通） */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-amber-100">
                  <span className="text-[10px] font-bold text-zinc-600">方位の基準切替：</span>
                  <button
                    type="button"
                    onClick={() => setTargetPerson('person1')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      targetPerson === 'person1'
                        ? 'bg-zinc-900 text-white shadow-2xs'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    👤 ご本人ベース（個人旅行・参拝・吉貯金）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!guideHouseholdHead) {
                        alert('先にご主人（世帯主）の生年月日を入力してください（または相性モードでお相手を入力してください）。');
                        return;
                      }
                      setTargetPerson('householdHead');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      targetPerson === 'householdHead'
                        ? 'bg-amber-600 text-white shadow-2xs ring-2 ring-amber-300'
                        : 'bg-amber-50 text-amber-950 border border-amber-300 hover:bg-amber-100'
                    }`}
                  >
                    🏠 ご主人・世帯主ベース（家族での引っ越し基本）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!guideHouseholdHead) {
                        alert('先にご主人（世帯主）の生年月日を入力してください。');
                        return;
                      }
                      setTargetPerson('familyRelocation');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      targetPerson === 'familyRelocation'
                        ? 'bg-emerald-700 text-white shadow-2xs ring-2 ring-emerald-300'
                        : 'bg-emerald-50 text-emerald-950 border border-emerald-300 hover:bg-emerald-100'
                    }`}
                  >
                    👨‍👩‍👧 家族共通（ご主人吉方＋ご本人も凶なし）
                  </button>
                </div>

                {/* ご主人（世帯主）が設定されている場合の、今年の家族引っ越し年盤サマリー */}
                {guideHouseholdHead && (
                  <div className="bg-amber-50/80 border border-amber-200/80 rounded-lg px-2.5 py-2 text-[11px] text-zinc-800 space-y-1">
                    <div className="flex items-center justify-between flex-wrap gap-1 font-bold text-amber-950">
                      <span>
                        🏠 {guideHouseholdHead.currentYear}年 ご家族の引っ越し方位（ご主人：{guideHouseholdHead.honmeiStar} 基準）
                      </span>
                      <span className="text-[10px] text-amber-800">
                        ※引っ越しは「年盤・月盤」を重視します
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      { (() => {
                        const headGoodDirs = guideHouseholdHead.yearDirections.filter(d => d.isGood);
                        const selfBadDirMap = new Map(
                          guidePerson1.yearDirections.filter(d => !d.isGood).map(d => [d.direction, d.statusLabel])
                        );
                        if (headGoodDirs.length === 0) {
                          return <span className="text-rose-700 font-semibold">今年はご主人の年盤吉方位が少ないため、月盤の吉方位または方違えをご活用ください。</span>;
                        }
                        return headGoodDirs.map(hd => {
                          const selfBad = selfBadDirMap.get(hd.direction);
                          const isIdealForBoth = !selfBad || selfBad === '普通（吉凶なし）';
                          return (
                            <span
                              key={hd.direction}
                              className={`px-2 py-0.5 rounded-md font-bold border ${
                                isIdealForBoth
                                  ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                                  : 'bg-white text-amber-950 border-amber-300'
                              }`}
                            >
                              {isIdealForBoth ? '🌟家族全員◎' : '🏠ご主人吉方'}：【{hd.direction}】（{hd.starName}）
                              {!isIdealForBoth && <span className="text-[10px] text-zinc-600 ml-1">※ご本人は{selfBad}</span>}
                            </span>
                          );
                        });
                      })() }
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> そのまま使えるトーク例（吉方位・三盤揃い日の伝え方）
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyTalk}
                className="h-6 px-2 text-[11px] text-amber-800 hover:bg-amber-100/80 rounded-lg"
              >
                {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                {copied ? 'コピー済' : 'コピー'}
              </Button>
            </div>
            <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-medium">
              {activeGuide.talkScript}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ==========================================================================
          ① 視覚的な九星気学・八方位円盤（年盤・月盤・日盤の3連円盤 ＆ 統合円盤）
         ========================================================================== */}
      <Card className="border-2 border-amber-200/90 shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
        <CardHeader className="bg-gradient-to-r from-amber-50/90 via-orange-50/40 to-white border-b border-amber-200/70 py-3.5 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <Badge className="bg-amber-600 hover:bg-amber-600 text-white border-0 text-[10px] mb-1">
                視覚的にひと目でわかる八方位コンパス
              </Badge>
              <CardTitle className="text-sm sm:text-base md:text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-600" />
                八方位・九星円盤ビジュアル（年盤・月盤・日盤の吉凶配置）
              </CardTitle>
            </div>

            {/* 北が上 / 南が上 切替ボタン */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSouthUp(prev => !prev)}
                className="h-8 px-3 text-xs font-bold border-amber-300 bg-white text-amber-950 hover:bg-amber-50 rounded-xl"
              >
                <RotateCw className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                {southUp ? '現在：南が上（気学伝統）→ 北が上に切替' : '現在：北が上（地図と同じ）→ 南が上に切替'}
              </Button>
            </div>
          </div>

          {/* 円盤の日付セレクター（特大開運日ワンタップ切替 ＋ 任意日付入力） */}
          <div className="pt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-amber-600" /> 鑑定する日付（お出かけ予定日）：
            </span>
            <input
              type="date"
              value={selectedBoardDate}
              onChange={(e) => e.target.value && setSelectedBoardDate(e.target.value)}
              className="h-8 px-2.5 text-xs font-bold border border-amber-300 rounded-xl bg-white text-zinc-900"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const now = new Date();
                const y = now.getFullYear();
                const m = String(now.getMonth() + 1).padStart(2, '0');
                const d = String(now.getDate()).padStart(2, '0');
                setSelectedBoardDate(`${y}-${m}-${d}`);
              }}
              className="h-7 px-2.5 text-[11px] font-bold border-zinc-300 rounded-lg"
            >
              今日の日盤を見る
            </Button>
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 hide-scrollbar">
              {activeGuide.exactBoardMatchDays.slice(0, 5).map((d) => (
                <button
                  key={d.dateStr}
                  type="button"
                  onClick={() => setSelectedBoardDate(d.dateStr)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 transition-all ${
                    selectedBoardDate === d.dateStr
                      ? 'bg-amber-600 text-white shadow-2xs'
                      : 'bg-amber-100/80 text-amber-900 hover:bg-amber-200/70 border border-amber-300'
                  }`}
                >
                  👑 {d.displayDate}（三盤一致）
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-5">
          {/* 凡例と選択日の三盤揃いサマリー */}
          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-bold text-zinc-900 flex items-center gap-2 flex-wrap">
                <span>📅 選択日：{selectedBoardDate}</span>
                {boardSnapshot.tripleGoodDirections.length > 0 ? (
                  <Badge className="bg-amber-600 hover:bg-amber-600 text-white border-0 text-xs">
                    👑 三盤すべて吉方位で揃う方角：【{boardSnapshot.tripleGoodDirections.join('・')}】
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-emerald-300 text-emerald-900 bg-white text-xs">
                    🧭 この日の日盤の吉方位：【
                    {EIGHT_DIRECTIONS.filter(m => boardSnapshot.dayBoard[m.name].isGood)
                      .map(m => m.name)
                      .join('・') || 'なし'}
                    】
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-zinc-600">
                円盤の方角をタップすると、下の「行きたい場所アドバイス」や「神社仏閣リスト」がその方角に切り替わります。
                {selectedDirection !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedDirection('ALL')}
                    className="ml-2 text-amber-700 underline font-bold"
                  >
                    （現在「{selectedDirection}」を選択中 → 全方角に戻す）
                  </button>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] font-semibold">
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-400 text-amber-950">
                👑 三盤揃い吉方
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-400 text-emerald-950">
                ◎ 吉方位・最大吉方
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 text-rose-900">
                ✕ 凶方位（五黄殺・暗剣殺・破・本命殺）
              </span>
            </div>
          </div>

          {/* メイン円盤（年盤ベース＋三盤揃いハイライト） ＋ 年盤・月盤・日盤の3連円盤 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* 左：大円盤（三盤統合・吉方位コンパス） */}
            <div className="lg:col-span-5">
              <NineStarCompassDisk
                title={`総合吉方位円盤（${selectedBoardDate}）`}
                subtitle={
                  boardSnapshot.tripleGoodDirections.length > 0
                    ? `👑 三盤揃い吉方位：【${boardSnapshot.tripleGoodDirections.join('・')}】`
                    : `年盤中宮：${boardSnapshot.yearCenterStar}`
                }
                centerStar={boardSnapshot.yearCenterStar}
                pillarText={boardSnapshot.yearPillar}
                board={boardSnapshot.yearBoard}
                tripleGoodDirections={boardSnapshot.tripleGoodDirections}
                southUp={southUp}
                size="large"
                selectedDirection={selectedDirection}
                onSelectDirection={handleSelectDirectionOnDisk}
              />
            </div>

            {/* 右：年盤・月盤・日盤の3つの円盤を並べて視覚比較 */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-bold text-zinc-700 bg-zinc-50 px-3 py-2 rounded-xl border border-zinc-200/80 flex items-center justify-between flex-wrap gap-2">
                <span>🔍 年盤・月盤・日盤の3つの円盤（左から年・月・日）</span>
                <span className="text-[11px] text-amber-800 font-semibold">
                  {boardSnapshot.yearCenterStar === boardSnapshot.monthCenterStar &&
                  boardSnapshot.monthCenterStar === boardSnapshot.dayCenterStar
                    ? '👑 3つの盤の九星配置が100%完全一致しています！'
                    : '近場・日帰りは「③日盤」、1泊以上の旅行は「②月盤・③日盤」を重視します'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <NineStarCompassDisk
                  title="① 年盤（引越し・遠方）"
                  subtitle={`${boardSnapshot.yearPillar}年`}
                  centerStar={boardSnapshot.yearCenterStar}
                  board={boardSnapshot.yearBoard}
                  tripleGoodDirections={boardSnapshot.tripleGoodDirections}
                  southUp={southUp}
                  size="small"
                  selectedDirection={selectedDirection}
                  onSelectDirection={handleSelectDirectionOnDisk}
                />
                <NineStarCompassDisk
                  title="② 月盤（旅行・出張）"
                  subtitle={`${boardSnapshot.monthPillar}月`}
                  centerStar={boardSnapshot.monthCenterStar}
                  board={boardSnapshot.monthBoard}
                  tripleGoodDirections={boardSnapshot.tripleGoodDirections}
                  southUp={southUp}
                  size="small"
                  selectedDirection={selectedDirection}
                  onSelectDirection={handleSelectDirectionOnDisk}
                />
                <NineStarCompassDisk
                  title="③ 日盤（日帰り・吉貯金）"
                  subtitle={`${boardSnapshot.dayPillar}日`}
                  centerStar={boardSnapshot.dayCenterStar}
                  board={boardSnapshot.dayBoard}
                  tripleGoodDirections={boardSnapshot.tripleGoodDirections}
                  southUp={southUp}
                  size="small"
                  selectedDirection={selectedDirection}
                  onSelectDirection={handleSelectDirectionOnDisk}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ==========================================================================
          ② 特別枠：年に数回だけの特大開運日（三盤完全一致日）
         ========================================================================== */}
      {activeGuide.exactBoardMatchDays.length > 0 && (
        <Card className="border-2 border-amber-300/90 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50/80 via-yellow-50/30 to-white">
          <CardHeader className="bg-amber-100/60 border-b border-amber-200/80 py-3.5 px-4 sm:px-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-600 hover:bg-amber-600 text-white border-0 text-[10px]">
                  <Crown className="w-3 h-3 mr-1" /> 年に数回だけの特大開運日
                </Badge>
                <span className="text-xs font-bold text-amber-900">
                  年盤中宮 ＝ 月盤中宮 ＝ 日盤中宮（3つの盤が100%完全一致）
                </span>
              </div>
              <Badge variant="outline" className="bg-white border-amber-300 text-amber-900 text-[10px]">
                日付をタップすると上の円盤に反映されます
              </Badge>
            </div>
            <CardTitle className="text-sm sm:text-base md:text-lg font-bold text-amber-950 mt-1">
              👑 日盤・月盤・年盤の九星配置が完全に揃う「三盤完全一致日」とあなたの吉方位
            </CardTitle>
          </CardHeader>

          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeGuide.exactBoardMatchDays.slice(0, compact ? 6 : 9).map((day) => {
                const isSelectedDate = selectedBoardDate === day.dateStr;
                return (
                  <div
                    key={day.dateStr}
                    onClick={() => setSelectedBoardDate(day.dateStr)}
                    className={`cursor-pointer bg-white border-2 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between space-y-2.5 transition-all ${
                      isSelectedDate
                        ? 'border-amber-600 ring-2 ring-amber-400/40'
                        : 'border-amber-200/90 hover:border-amber-400'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-amber-600" /> {day.displayDate}
                        </span>
                        <Badge className="bg-amber-500 hover:bg-amber-500 text-white border-0 text-[10px]">
                          {isSelectedDate ? '円盤表示中' : '三盤一致'}
                        </Badge>
                      </div>
                      <div className="text-[11px] font-semibold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
                        年盤・月盤・日盤すべて中宮「{day.yearCenterStar}」
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <span className="text-[11px] font-bold text-emerald-800 block">
                          🧭 この日に揃っているあなたの吉方位（方角）：
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {day.alignedDirections.map((ad, idx) => (
                            <div
                              key={idx}
                              className="w-full bg-emerald-50/70 border border-emerald-200 px-2.5 py-2 rounded-xl space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-emerald-600" /> 方角：{ad.direction}
                                </span>
                                <span className="text-[10px] font-bold text-emerald-800 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                                  3盤とも「{ad.yearStar}」
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-700 leading-snug">
                                <strong>効果：</strong>{ad.meaning}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ==========================================================================
          ③ 行きたい場所がある場合の「日盤・月盤・年盤アドバイス＆『吉貯金・寄り道開運』診断」
         ========================================================================== */}
      <Card className="border-2 border-indigo-200/90 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-50/70 via-sky-50/30 to-white">
        <CardHeader className="bg-indigo-100/50 border-b border-indigo-200/80 py-4 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-indigo-600 hover:bg-indigo-600 text-white border-0 text-[11px]">
                <Route className="w-3.5 h-3.5 mr-1" /> 行きたい場所の方角アドバイス＆吉貯金対策
              </Badge>
              <Badge variant="outline" className="bg-white border-indigo-300 text-indigo-900 text-[10px]">
                悪い方角へ行く時の「日盤寄り道クッション法」対応
              </Badge>
            </div>
          </div>
          <CardTitle className="text-base sm:text-lg font-bold text-indigo-950 mt-1.5 flex items-center gap-2">
            🧭 行きたい場所がある場合の「日盤・月盤・年盤アドバイス」＆『吉貯金』開運法
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-zinc-700">
            旅行先・イベント会場・出張先など「行きたい場所（または方角）」と「お出かけ予定日」を選ぶと、日盤・月盤・年盤から吉凶を判定します。**悪い方角に行く場合でも、その日の日盤の良い方位の近場で一度時間を過ごしてから出かける「寄り道開運（方違え）」と「吉貯金」の具体的なアドバイス**を表示します。
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-4 bg-white/95">
          {/* 方法A：出発地＋行きたい場所（駅名・都市名・施設名）で方角を自動計算 ＆ 方法B：方角ボタン直接選択 */}
          <div className="bg-indigo-50/50 border border-indigo-200/80 rounded-2xl p-3.5 sm:p-4 space-y-3">
            <form onSubmit={handleDiagnoseDestination} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-4 space-y-1">
                <label className="text-[11px] font-bold text-indigo-950 block">
                  ① 出発地（ご自宅・最寄り駅）
                </label>
                <Input
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  placeholder="例：東京都新宿区、大阪駅"
                  className="h-10 rounded-xl border-indigo-200 bg-white text-xs sm:text-sm"
                />
              </div>
              <div className="sm:col-span-4 space-y-1">
                <label className="text-[11px] font-bold text-indigo-950 block">
                  ② 行きたい場所（目的地・旅行先・駅名）
                </label>
                <Input
                  type="text"
                  value={destinationQuery}
                  onChange={(e) => setDestinationQuery(e.target.value)}
                  placeholder="例：京都駅、熱海、舞浜駅、博多"
                  className="h-10 rounded-xl border-indigo-200 bg-white text-xs sm:text-sm"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-indigo-950 block">
                  ③ お出かけ予定日
                </label>
                <input
                  type="date"
                  value={selectedBoardDate}
                  onChange={(e) => e.target.value && setSelectedBoardDate(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl border border-indigo-200 bg-white text-xs font-bold text-zinc-900"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  disabled={isCalculatingDest}
                  className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                >
                  {isCalculatingDest ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5 mr-1" /> 方角と対策を診断
                    </>
                  )}
                </Button>
              </div>
            </form>

            {destError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl font-medium">
                {destError}
              </p>
            )}

            {destinationPoint && (
              <div className="bg-white border border-indigo-200 rounded-xl px-3.5 py-2 flex items-center justify-between flex-wrap gap-2 text-xs">
                <span className="font-bold text-indigo-950">
                  📍 判定結果：{originLocation?.displayName || '出発地'} ➔ {destinationPoint.name}
                </span>
                <div className="flex items-center gap-2">
                  <Badge className="bg-indigo-600 text-white border-0 text-xs">
                    方角：【{destinationPoint.direction}】（方位角 {destinationPoint.bearingDeg}° ／ 直線距離 {destinationPoint.distanceKm} km）
                  </Badge>
                </div>
              </div>
            )}

            {/* 方角がわかっている場合のワンタップ切替ボタン */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-indigo-200/60">
              <span className="text-[11px] font-bold text-indigo-950 mr-1">
                または行きたい方角を直接選択：
              </span>
              {EIGHT_DIRECTIONS.map((d) => {
                const isSelected = adviceDirection === d.name;
                const dayGood = boardSnapshot.dayBoard[d.name]?.isGood;
                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => setAdviceDirection(d.name)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-2xs ring-2 ring-indigo-300'
                        : 'bg-white border border-indigo-200 text-zinc-700 hover:bg-indigo-50'
                    }`}
                  >
                    <span>{d.name}</span>
                    <span className={`text-[10px] ${isSelected ? 'text-indigo-100' : dayGood ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {dayGood ? '◎日盤吉' : '✕日盤凶'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 診断結果ヘッダー＆日盤・月盤・年盤の3盤ステータス */}
          <div className="rounded-2xl border-2 border-indigo-200/90 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between flex-wrap gap-2 border-b border-zinc-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    className={`text-xs border-0 px-3 py-0.5 ${
                      destinationAdvice.overallStatus === 'triple_good'
                        ? 'bg-amber-600 text-white'
                        : destinationAdvice.overallStatus === 'day_and_month_good' || destinationAdvice.overallStatus === 'day_good_only'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {selectedBoardDate} に【{adviceDirection}】方面へ行く場合の判定
                  </Badge>
                  <span className="text-xs text-zinc-500 font-medium">
                    象意：{destinationAdvice.targetMeaning}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-zinc-900">
                  {destinationAdvice.overallTitle}
                </h4>
              </div>
            </div>

            {/* 日盤・月盤・年盤の3つの判定カード */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  label: '① 当日の「日盤」判定',
                  usage: '日帰り・お出かけ・当日の行動で最重要',
                  ev: destinationAdvice.dayEval,
                },
                {
                  label: '② 今月の「月盤」判定',
                  usage: '1泊〜数泊の旅行・出張で重視',
                  ev: destinationAdvice.monthEval,
                },
                {
                  label: '③ 今年の「年盤」判定',
                  usage: '遠方旅行・引越し・長期滞在で重視',
                  ev: destinationAdvice.yearEval,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl border space-y-1.5 ${
                    item.ev.isMaxGood
                      ? 'bg-amber-50/70 border-amber-300'
                      : item.ev.isGood
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-800">{item.label}</span>
                    <Badge
                      className={`text-[10px] border-0 ${
                        item.ev.isMaxGood
                          ? 'bg-amber-500 text-white'
                          : item.ev.isGood
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {item.ev.isMaxGood
                        ? '🌟 最大吉方'
                        : item.ev.isGood
                        ? '◎ 吉方位'
                        : `✕ ${item.ev.badReason || '凶方位'}`}
                    </Badge>
                  </div>
                  <div className="text-xs font-extrabold text-zinc-900">
                    回座星：{item.ev.starName}
                  </div>
                  <p className="text-[11px] text-zinc-600">{item.usage}</p>
                </div>
              ))}
            </div>

            {/* 💡 悪い方角に行く時の「日盤の良い方位の近場で一度時間を過ごしてから出かける（寄り道開運法）」＆「吉貯金」 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 pt-1">
              {/* 左：当日の日盤を使った「寄り道クッション開運法（方違え）」 */}
              <div className="bg-amber-50/80 border-2 border-amber-300/90 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-bold text-amber-950 flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-amber-600" />
                    悪い方角へ行く時の裏ワザ：「日盤の吉方位」で一度時間を過ごしてから出かける！
                  </span>
                </div>
                <p className="text-xs text-zinc-800 leading-relaxed">
                  {destinationAdvice.detourAdviceText}
                </p>

                {/* その日の日盤で良い方位リスト */}
                <div className="bg-white/90 border border-amber-200 rounded-xl p-3 space-y-2">
                  <span className="text-[11px] font-bold text-amber-900 block">
                    ✨ {selectedBoardDate} の「日盤」で良い方位（出発前に立ち寄るならこの方角の近場！）：
                  </span>
                  {destinationAdvice.dayGoodDirections.length === 0 ? (
                    <p className="text-xs text-zinc-600">
                      ※この日は日盤の吉方位がないため、前日までに日盤吉方で吉貯金をしておきましょう。
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {destinationAdvice.dayGoodDirections.map((dg) => (
                        <div
                          key={dg.direction}
                          className="bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5"
                        >
                          <Badge className={dg.isMaxGood ? 'bg-amber-500 text-white border-0 text-[10px]' : 'bg-emerald-600 text-white border-0 text-[10px]'}>
                            {dg.isMaxGood ? '🌟日盤・最大吉方' : '◎日盤・吉方'}
                          </Badge>
                          <span className="text-xs font-bold text-emerald-950">
                            【{dg.direction}】（{dg.starName}）
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ステップ図解 */}
                  {destinationAdvice.dayGoodDirections.length > 0 && (
                    <div className="pt-1 flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-amber-950">
                      <span className="bg-amber-100 px-2 py-1 rounded-lg">🏠 ご自宅</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                      <span className="bg-emerald-100 text-emerald-950 border border-emerald-300 px-2 py-1 rounded-lg">
                        ☕ 日盤吉方【{destinationAdvice.dayGoodDirections[0].direction}】の近場で30〜60分過ごす
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                      <span className="bg-indigo-100 text-indigo-950 px-2 py-1 rounded-lg">
                        🎯 目的地（{adviceDirection}方面）へ出発！
                      </span>
                    </div>
                  )}

                  {/* もし住所入力済みなら、その日の日盤吉方位の近場にある神社仏閣も具体名で提案 */}
                  {detourNearbyShrines.length > 0 && (
                    <div className="pt-1.5 border-t border-amber-100">
                      <span className="text-[11px] font-bold text-emerald-900 block mb-1">
                        ⛩️ 出発地から見て当日の日盤吉方位にある近場の立ち寄り神社・お寺候補：
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {detourNearbyShrines.map((s, idx) => (
                          <a
                            key={idx}
                            href={s.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg"
                          >
                            【{s.direction}】{s.name}（{s.distanceKm}km）
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 右：「吉貯金（きちちょきん）」の考え方＆日程調整できる場合の別日候補 */}
              <div className="bg-emerald-50/70 border-2 border-emerald-200/90 rounded-2xl p-4 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-emerald-600" />
                    日頃から運気を貯める『吉貯金』のすすめ（日盤・月盤の活用）
                  </span>
                  <p className="text-xs text-zinc-800 leading-relaxed">
                    {destinationAdvice.kichiChokinAdviceText}
                  </p>

                  <div className="bg-white/90 border border-emerald-200 rounded-xl p-2.5 space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-900 block">
                      📅 今月の「月盤」の吉方位（今月コツコツ吉貯金するのに最適な方角）：
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {destinationAdvice.monthGoodDirections.length === 0 ? (
                        <span className="text-xs text-zinc-500">今月は日盤の吉方位を中心に吉貯金しましょう</span>
                      ) : (
                        destinationAdvice.monthGoodDirections.map((mg) => (
                          <span
                            key={mg.direction}
                            className="text-xs font-bold text-emerald-900 bg-emerald-100/80 border border-emerald-300 px-2.5 py-0.5 rounded-lg"
                          >
                            【{mg.direction}】（{mg.starName}{mg.isMaxGood ? '・最大吉' : ''}）
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* 前後の日程で【adviceDirection】自体が日盤の吉方位になる日 */}
                {destinationAdvice.nearbyGoodDatesForTarget.length > 0 && (
                  <div className="bg-white/90 border border-indigo-200 rounded-xl p-2.5 space-y-1.5">
                    <span className="text-[11px] font-bold text-indigo-950 block">
                      🗓️ もし日程を選べるなら：【{adviceDirection}】が「日盤で吉方位」になる前後の日（タップで切替）：
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {destinationAdvice.nearbyGoodDatesForTarget.slice(0, 6).map((nd) => (
                        <button
                          key={nd.dateStr}
                          type="button"
                          onClick={() => setSelectedBoardDate(nd.dateStr)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            selectedBoardDate === nd.dateStr
                              ? 'bg-indigo-600 text-white'
                              : 'bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100'
                          }`}
                        >
                          {nd.displayDate}
                          {nd.isAlsoMonthGood ? '（月盤も吉！）' : nd.isMaxGoodOnDay ? '（日盤最大吉）' : '（日盤吉）'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 占い師用：行きたい場所＆吉貯金アドバイスそのままトークスクリプト */}
            <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  お客様にそのまま伝えられる「行きたい場所＆吉貯金・寄り道開運」トーク例
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyAdviceTalk}
                  className="h-6 px-2 text-[11px] text-indigo-800 hover:bg-indigo-100 rounded-lg"
                >
                  {copiedAdvice ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                  {copiedAdvice ? 'コピー済' : 'コピー'}
                </Button>
              </div>
              <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-medium">
                {destinationAdvice.talkScript}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ==========================================================================
          ④ ⛩️ ご自宅・出発地の住所から「吉方位にある神社仏閣」を探す
         ========================================================================== */}
      <Card className="border-2 border-emerald-300/90 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-50/70 via-teal-50/30 to-white">
        <CardHeader className="bg-emerald-100/50 border-b border-emerald-200/80 py-4 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-700 hover:bg-emerald-700 text-white border-0 text-[11px]">
                <MapPin className="w-3.5 h-3.5 mr-1" /> 住所から吉方位の神社仏閣を自動検索
              </Badge>
              <Badge variant="outline" className="bg-white border-emerald-300 text-emerald-900 text-[10px]">
                方位角・直線距離・Googleマップ経路つき
              </Badge>
            </div>
          </div>
          <CardTitle className="text-base sm:text-lg font-bold text-emerald-950 mt-1.5 flex items-center gap-2">
            ⛩️ ご自宅・出発地の住所から「吉方位にある神社仏閣」を探す
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-zinc-700">
            お客様の住所・郵便番号・最寄り駅を入力すると、そこから見た八方位と距離を計算し、**三盤揃いの吉方位**・**当日の日盤吉方位（吉貯金や寄り道に最適）**・**今年の年盤吉方位**に位置する神社・お寺を表示します。
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-4 bg-white/90">
          {/* 住所入力フォーム */}
          <div className="space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeShrineSearch(addressQuery);
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  placeholder="住所・郵便番号・駅名を入力（例：東京都新宿区西新宿、大阪市北区、名古屋駅など）"
                  className="pl-10 h-11 rounded-xl border-emerald-300 bg-white text-sm font-medium focus-visible:ring-emerald-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  disabled={isSearchingShrines}
                  className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shrink-0"
                >
                  {isSearchingShrines ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> 検索中...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-1.5" /> 吉方位の神社仏閣を検索
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSearchingShrines}
                  onClick={handleUseCurrentGeolocation}
                  className="h-11 px-3.5 rounded-xl border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-semibold text-xs shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5 mr-1" /> 現在地から探す
                </Button>
              </div>
            </form>

            {/* クイック主要拠点ボタン ＆ 角度ルール切替 */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-zinc-500">主要エリアで試す：</span>
                {['東京駅', '新宿区', '横浜駅', '名古屋駅', '京都市中京区', '大阪駅', '福岡市博多区', '札幌駅', '仙台駅'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setAddressQuery(sample);
                      executeShrineSearch(sample);
                    }}
                    className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setUseKigaku3060(prev => !prev)}
                className="text-[11px] font-semibold text-zinc-600 hover:text-zinc-900 underline"
              >
                方位角判定：{useKigaku3060 ? '九星気学伝統（東西南北30°・四隅60°）' : '均等8分割（45°ずつ）'}
              </button>
            </div>
          </div>

          {shrineError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {shrineError}
            </div>
          )}

          {/* 自宅からの方位線＆吉方位エリア＆神社仏閣ピン表示マップ */}
          <LuckyDirectionMap
            origin={originLocation}
            onOriginChange={handleOriginChangeFromMap}
            selectedDate={selectedBoardDate}
            boardSnapshot={boardSnapshot}
            useKigaku3060={useKigaku3060}
            onToggleKigaku3060={() => setUseKigaku3060(prev => !prev)}
            useMagneticNorth={useMagneticNorth}
            onToggleMagneticNorth={() => setUseMagneticNorth(prev => !prev)}
            shrines={resolvedShrineResults}
            destinationPoint={destinationPoint}
            selectedDirection={selectedDirection}
            onSelectDirection={handleSelectDirectionOnDisk}
          />

          {/* 検索結果表示 */}
          {originLocation && (
            <div className="space-y-4 pt-1">
              {/* 出発地情報＆フィルターバー */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-emerald-600" />
                    出発地（基準点）：{originLocation.displayName}
                  </div>
                  <span className="text-[11px] text-zinc-600 font-semibold">
                    （北緯 {originLocation.lat.toFixed(4)}° / 東経 {originLocation.lng.toFixed(4)}° ／ 磁気偏角：西偏 {originDeclinationWest}° {useMagneticNorth ? '考慮中' : 'OFF'}）
                  </span>
                </div>

                {/* 吉方位フィルタ＆距離フィルタ */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-200/60">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-emerald-900">表示する吉方位：</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDirection('ALL');
                        setShrineFilterMode('triple');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        selectedDirection === 'ALL' && shrineFilterMode === 'triple'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-50'
                      }`}
                    >
                      👑 選択日（{selectedBoardDate}）の三盤揃い吉方位
                      {boardSnapshot.tripleGoodDirections.length > 0 && `【${boardSnapshot.tripleGoodDirections.join('・')}】`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDirection('ALL');
                        setShrineFilterMode('dayGood');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        selectedDirection === 'ALL' && shrineFilterMode === 'dayGood'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-indigo-900 border border-indigo-300 hover:bg-indigo-50'
                      }`}
                    >
                      ☕ 選択日の「日盤」吉方位（吉貯金・寄り道用）
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDirection('ALL');
                        setShrineFilterMode('yearGood');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        selectedDirection === 'ALL' && shrineFilterMode === 'yearGood'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-50'
                      }`}
                    >
                      ◎ 今年の年盤吉方位【{activeGuide.yearDirections.filter(d => d.isGood).map(d => d.direction).join('・')}】
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDirection('ALL');
                        setShrineFilterMode('allGood');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        selectedDirection === 'ALL' && shrineFilterMode === 'allGood'
                          ? 'bg-zinc-800 text-white'
                          : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      すべての吉方位
                    </button>
                  </div>

                  {/* 距離帯フィルタ */}
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[11px] font-bold text-zinc-600">距離：</span>
                    {[
                      { key: 'all', label: 'すべて' },
                      { key: 'near', label: '近距離（〜15km：日盤・寄り道）' },
                      { key: 'middle', label: '中距離（15〜80km）' },
                      { key: 'far', label: '遠距離（80km〜）' },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setDistanceFilter(tab.key as 'all' | 'near' | 'middle' | 'far')}
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                          distanceFilter === tab.key
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white border border-emerald-200 text-zinc-700 hover:bg-emerald-50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 神社仏閣カード一覧 */}
              {filteredShrines.length === 0 ? (
                <div className="text-center py-8 px-4 rounded-2xl bg-zinc-50 border border-dashed border-zinc-300 text-xs sm:text-sm text-zinc-600">
                  該当する距離・方角の神社仏閣が見つかりませんでした。「距離：すべて」または「選択日の日盤吉方位」「今年の年盤吉方位」に切り替えてご覧ください。
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredShrines.slice(0, 18).map((shrine, idx) => {
                    const isTripleDir = boardSnapshot.tripleGoodDirections.includes(shrine.direction);
                    const isDayGoodDir = Boolean(boardSnapshot.dayBoard[shrine.direction]?.isGood);
                    const yearDirObj = activeGuide.yearDirections.find(d => d.direction === shrine.direction);
                    const isYearGood = Boolean(yearDirObj?.isGood);

                    return (
                      <div
                        key={`${shrine.name}-${idx}`}
                        className={`rounded-2xl p-4 border transition-all flex flex-col justify-between space-y-3 ${
                          isTripleDir
                            ? 'bg-amber-50/40 border-amber-300 shadow-2xs'
                            : 'bg-white border-emerald-200/90 hover:border-emerald-400'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                <Badge
                                  className={`text-[10px] border-0 ${
                                    isTripleDir
                                      ? 'bg-amber-600 text-white'
                                      : isYearGood
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-indigo-600 text-white'
                                  }`}
                                >
                                  <Compass className="w-3 h-3 mr-1" />
                                  {shrine.direction}（{useMagneticNorth ? `磁北角 ${shrine.magneticBearingDeg}°` : `真北角 ${shrine.bearingDeg}°`}）
                                </Badge>
                                <Badge variant="outline" className="text-[10px] border-zinc-300 bg-white text-zinc-700">
                                  {shrine.kind === '神社' ? '⛩️ 神社' : '🛕 寺院'}・{shrine.prefecture}
                                </Badge>
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-zinc-900">
                                {shrine.name}
                              </h4>
                            </div>

                            <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200 shrink-0">
                              {shrine.distanceKm < 10
                                ? `${shrine.distanceKm.toFixed(1)} km`
                                : `${Math.round(shrine.distanceKm)} km`}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isTripleDir && (
                              <span className="text-[10px] font-bold text-amber-900 bg-amber-100/90 px-2 py-0.5 rounded-md border border-amber-300">
                                👑 {selectedBoardDate}の三盤揃い吉方位
                              </span>
                            )}
                            {isDayGoodDir && (
                              <span className="text-[10px] font-bold text-indigo-900 bg-indigo-100/80 px-2 py-0.5 rounded-md border border-indigo-200">
                                ☕ 当日の日盤吉方（吉貯金・寄り道◎）
                              </span>
                            )}
                            {isYearGood && yearDirObj && (
                              <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-200">
                                ◎ 年盤：{yearDirObj.starName}（{yearDirObj.statusLabel}）
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-zinc-700 leading-relaxed">
                            <strong className="text-emerald-900">ご利益・特徴：</strong>
                            {shrine.benefit}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            所在地：{shrine.prefecture} {shrine.addressHint}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold text-zinc-500">
                            {shrine.distanceKm <= 15
                              ? '🚶 日帰り・吉貯金・寄り道参拝に最適'
                              : shrine.distanceKm <= 80
                              ? '🚃 半日〜日帰り吉方旅行に最適'
                              : '🚅 宿泊・遠方お水取り（大開運）に最適'}
                          </span>
                          <a
                            href={shrine.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-xl border border-emerald-200 transition-colors shrink-0"
                          >
                            Googleマップ <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ⑤ 今年の年盤（2026年）8方位の吉凶早見リスト */}
      {!compact && (
        <Card className="border border-zinc-200/90 shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
          <CardHeader className="bg-zinc-50/80 border-b border-zinc-200/70 py-3.5 px-4 sm:px-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-600" />
                {activeGuide.currentYear}年（年盤中宮：{activeGuide.yearCenterStar}・{activeGuide.yearPillar}年）の年間8方位吉凶リスト
              </CardTitle>
              <Badge variant="outline" className="text-[10px] border-zinc-300 text-zinc-700 bg-white">
                引越し・長距離旅行・神社参拝の基本方位
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {activeGuide.yearDirections.map((yd) => (
                <div
                  key={yd.direction}
                  className={`p-3 rounded-2xl border space-y-1.5 ${
                    yd.isMaxGood
                      ? 'bg-amber-50/60 border-amber-300'
                      : yd.isGood
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-rose-50/30 border-rose-200/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm font-bold text-zinc-900 flex items-center gap-1">
                      {yd.isGood ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-rose-500" />
                      )}
                      {yd.direction}（{yd.starName}）
                    </span>
                  </div>
                  <div>
                    <Badge
                      className={`text-[10px] border-0 ${
                        yd.isMaxGood
                          ? 'bg-amber-500 text-white'
                          : yd.isGood
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {yd.statusLabel}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-zinc-600 leading-relaxed">{yd.meaning}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
