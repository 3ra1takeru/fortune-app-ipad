"use client";

import React, { useState, useMemo } from 'react';
import { 
  FortuneResult, 
  NineStarNatureDetail, 
  FourPillarsNatureDetail, 
  ReisuiNatureDetail, 
  OverallNatureDetail,
  YearFlowDetail,
  AgePeriodLifeStage,
  MethodCompatibleStarsInfo,
  getCompatibleStarsInfo,
  generateBeginnerGuide
} from '@/lib/fortune';
import { CustomerConsultationInfo } from '@/lib/db';
import { LuckyDirectionView } from '@/components/fortune/LuckyDirectionView';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Sparkles, Compass, BookOpen, Heart, Briefcase, ShieldAlert, 
  Lightbulb, Coins, Users, Activity, Clock, CheckCircle2, 
  AlertCircle, Calendar, MapPin, Flame, Droplets, Trees, Sun, 
  Award, ArrowRight, Star, UserCheck, MessageCircle, Info,
  Copy, Check, HelpCircle, Mic, StopCircle, Wand2, ChevronDown, ChevronUp, Home, CalendarCheck
} from 'lucide-react';

interface NatureDetailViewProps {
  result: FortuneResult;
  method: 'overall' | 'fourPillars' | 'nineStar' | 'reisui';
  isCompatibilityMode?: boolean;
  clientName?: string;
  partnerName?: string;
  consultation?: CustomerConsultationInfo;
  onUpdateHearingMemo?: (memo: string) => void;
  onToggleHearingVoice?: () => void;
  isRecordingHearingMemo?: boolean;
  aiCustomAdvice?: string;
  onGenerateAiCustomAdvice?: () => void;
  isGeneratingAiAdvice?: boolean;
  onUpdateCustomerDirectionProfile?: (updates: {
    address?: string;
    householdHeadName?: string;
    householdHeadBirthdate?: string;
  }) => void;
}

export function NatureDetailView({
  result,
  method,
  isCompatibilityMode = false,
  clientName = '',
  partnerName = '',
  consultation,
  onUpdateHearingMemo,
  onToggleHearingVoice,
  isRecordingHearingMemo = false,
  aiCustomAdvice = '',
  onGenerateAiCustomAdvice,
  isGeneratingAiAdvice = false,
  onUpdateCustomerDirectionProfile,
}: NatureDetailViewProps) {
  const [selectedPerson, setSelectedPerson] = useState<'person1' | 'person2'>('person1');
  const hasPartnerNature = Boolean(isCompatibilityMode && result.partnerNature);
  const activeNature = (hasPartnerNature && selectedPerson === 'person2' && result.partnerNature)
    ? result.partnerNature
    : result.nature;
  const { overall, fourPillars, nineStar, reisui } = activeNature;
  const activeCompatibleStars = useMemo(() => getCompatibleStarsInfo(activeNature), [activeNature]);

  const person1Label = clientName.trim() ? `${clientName.trim()}さん` : '1人目（あなた）';
  const person2Label = partnerName.trim()
    ? `${partnerName.trim()}さん`
    : (consultation?.crushOrPartner?.trim() ? `${consultation.crushOrPartner.trim()}さん` : '2人目（お相手）');

  const methodCompatInfo = isCompatibilityMode && result.compatibility && method !== 'overall'
    ? result.compatibility.methods[method]
    : null;

  return (
    <div className="space-y-3 animate-in fade-in duration-300">
      {/* 相性モード時（九星・四柱推命・令翠学タブ）：二人の命式比較＆切り替えバー */}
      {hasPartnerNature && result.partnerNature && method !== 'overall' && (
        <Card className="border border-rose-200/80 shadow-xs rounded-2xl overflow-hidden bg-gradient-to-r from-rose-50/80 via-pink-50/40 to-amber-50/50">
          <CardContent className="p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-rose-500 hover:bg-rose-500 text-white border-0 text-[11px]">
                  <Heart className="w-3 h-3 mr-1" /> 二人の相性・命式比較
                </Badge>
                {methodCompatInfo && (
                  <span className="text-xs font-bold text-rose-900">
                    {methodCompatInfo.label}（スコア {methodCompatInfo.score}点）
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 bg-white/90 p-1 rounded-xl border border-rose-200/70">
                <button
                  type="button"
                  onClick={() => setSelectedPerson('person1')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    selectedPerson === 'person1'
                      ? 'bg-rose-500 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {person1Label}の性質詳細
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPerson('person2')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    selectedPerson === 'person2'
                      ? 'bg-rose-500 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {person2Label}の性質詳細
                </button>
              </div>
            </div>

            {methodCompatInfo?.calculationBasis && (
              <div className="text-[11px] font-semibold text-amber-900 bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-xl">
                📌 {methodCompatInfo.calculationBasis}
              </div>
            )}

            {/* 二人の星・命式の横並び比較 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className={`p-3 rounded-xl border transition-all ${selectedPerson === 'person1' ? 'bg-white border-rose-300 shadow-2xs' : 'bg-white/60 border-rose-100'}`}>
                <div className="font-bold text-zinc-800 mb-1 flex items-center justify-between">
                  <span>{person1Label}</span>
                  {selectedPerson === 'person1' && <Badge variant="outline" className="text-[10px] border-rose-300 text-rose-600">表示中</Badge>}
                </div>
                {method === 'nineStar' && (
                  <p className="text-zinc-600">本命星（生まれ年）：<strong className="text-zinc-900">{result.nature.nineStar.honmeiStar}</strong> ／ 月命星：{result.nature.nineStar.getsumeiStar} ／ 傾斜：{result.nature.nineStar.keisha}</p>
                )}
                {method === 'fourPillars' && (
                  <p className="text-zinc-600">日柱（生年月日）：<strong className="text-zinc-900">{result.nature.fourPillars.pillars.day}（日干：{result.nature.fourPillars.dayStem}・{result.nature.fourPillars.dayStemElement}）</strong> ／ 中心星：{result.nature.fourPillars.centerStar}</p>
                )}
                {method === 'reisui' && (
                  <p className="text-zinc-600">支配星（生年月日）：<strong className="text-zinc-900">{result.nature.reisui.star}</strong>（{result.nature.reisui.yinYang}）</p>
                )}
              </div>

              <div className={`p-3 rounded-xl border transition-all ${selectedPerson === 'person2' ? 'bg-white border-rose-300 shadow-2xs' : 'bg-white/60 border-rose-100'}`}>
                <div className="font-bold text-zinc-800 mb-1 flex items-center justify-between">
                  <span>{person2Label}</span>
                  {selectedPerson === 'person2' && <Badge variant="outline" className="text-[10px] border-rose-300 text-rose-600">表示中</Badge>}
                </div>
                {method === 'nineStar' && (
                  <p className="text-zinc-600">本命星（生まれ年）：<strong className="text-zinc-900">{result.partnerNature.nineStar.honmeiStar}</strong> ／ 月命星：{result.partnerNature.nineStar.getsumeiStar} ／ 傾斜：{result.partnerNature.nineStar.keisha}</p>
                )}
                {method === 'fourPillars' && (
                  <p className="text-zinc-600">日柱（生年月日）：<strong className="text-zinc-900">{result.partnerNature.fourPillars.pillars.day}（日干：{result.partnerNature.fourPillars.dayStem}・{result.partnerNature.fourPillars.dayStemElement}）</strong> ／ 中心星：{result.partnerNature.fourPillars.centerStar}</p>
                )}
                {method === 'reisui' && (
                  <p className="text-zinc-600">支配星（生年月日）：<strong className="text-zinc-900">{result.partnerNature.reisui.star}</strong>（{result.partnerNature.reisui.yinYang}）</p>
                )}
              </div>
            </div>

            {methodCompatInfo && (
              <div className="space-y-2">
                <p className="text-xs text-zinc-700 leading-relaxed bg-white/80 p-2.5 rounded-xl border border-rose-100">
                  <strong className="text-rose-800">💡 二人の相性の性質（{methodCompatInfo.starPair}）：</strong>{methodCompatInfo.overall}
                </p>
                {methodCompatInfo.harshCaution && (
                  <p className="text-xs text-rose-950 leading-relaxed bg-rose-100/70 p-2.5 rounded-xl border border-rose-300">
                    <strong className="text-rose-800">🌶️ 気をつけるべきこと（辛口）：</strong>{methodCompatInfo.harshCaution}
                  </p>
                )}
                {methodCompatInfo.unrecommendedTraits && (
                  <p className="text-xs text-zinc-800 leading-relaxed bg-zinc-900/5 p-2.5 rounded-xl border border-zinc-300">
                    <strong className="text-rose-700">⚠️ おすすめできない危険サイン：</strong>{methodCompatInfo.unrecommendedTraits}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {method === 'nineStar' && (
        <NineStarSection
          detail={nineStar}
          compatInfo={activeCompatibleStars.nineStar}
          result={result}
          clientName={clientName}
          partnerName={partnerName}
          isCompatibilityMode={isCompatibilityMode}
          consultation={consultation}
          onUpdateCustomerDirectionProfile={onUpdateCustomerDirectionProfile}
        />
      )}
      {method === 'fourPillars' && <FourPillarsSection detail={fourPillars} compatInfo={activeCompatibleStars.fourPillars} />}
      {method === 'reisui' && <ReisuiSection detail={reisui} compatInfo={activeCompatibleStars.reisui} />}
      {method === 'overall' && (
        <OverallSection 
          result={result}
          overall={overall} 
          nineStar={nineStar} 
          fourPillars={fourPillars} 
          reisui={reisui}
          isCompatibilityMode={isCompatibilityMode}
          clientName={clientName}
          partnerName={partnerName}
          consultation={consultation}
          onUpdateHearingMemo={onUpdateHearingMemo}
          onToggleHearingVoice={onToggleHearingVoice}
          isRecordingHearingMemo={isRecordingHearingMemo}
          aiCustomAdvice={aiCustomAdvice}
          onGenerateAiCustomAdvice={onGenerateAiCustomAdvice}
          isGeneratingAiAdvice={isGeneratingAiAdvice}
        />
      )}
    </div>
  );
}

// ============================================================================
// 占術別・相性の良い星回り＆おすすめできない星回り（算出基準付き）カード
// ============================================================================
function MethodCompatibleStarsCard({ info }: { info: MethodCompatibleStarsInfo }) {
  const isBirthYearBasis = info.basisType.includes('生まれ年');

  return (
    <Card className="border border-zinc-200/80 shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
      <CardHeader className="bg-gradient-to-r from-amber-50/70 via-rose-50/40 to-white border-b border-zinc-100 py-3.5 px-4 sm:px-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={isBirthYearBasis ? 'bg-blue-600 hover:bg-blue-600 text-white border-0 text-[11px]' : 'bg-purple-600 hover:bg-purple-600 text-white border-0 text-[11px]'}>
              判定基準：{info.basisType}
            </Badge>
            <span className="text-xs font-bold text-zinc-700">{info.yourStarLabel}</span>
          </div>
          <Badge variant="outline" className="border-rose-300 text-rose-700 bg-rose-50/70 text-[10px] font-bold">
            相性の良い星回り ＆ 辛口NG星回り
          </Badge>
        </div>
        <CardTitle className="text-sm sm:text-base font-bold text-zinc-900 mt-1.5 flex items-center gap-1.5">
          <Heart className="w-4 h-4 text-rose-500" /> {info.methodName}で見る「相性の良い星回り」と「おすすめできない星回り（辛口）」
        </CardTitle>
        <CardDescription className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
          {info.basisSummary}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* 相性の良い星回り */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 相性の良い星回り（吉相・おすすめのお相手）
            </div>
            {info.goodStars.map((g, idx) => (
              <div key={idx} className="bg-emerald-50/40 border border-emerald-200/70 p-3 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-emerald-950">{g.starName}</span>
                  <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white border-0 text-[10px]">
                    {g.relationLabel}
                  </Badge>
                </div>
                <div className="text-[11px] font-semibold text-emerald-800 bg-white/90 px-2.5 py-1 rounded-lg border border-emerald-100">
                  📅 {g.birthTargetExamples}
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed">{g.reason}</p>
              </div>
            ))}
          </div>

          {/* 辛口：おすすめできない星回り */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-600" /> 【辛口】おすすめできない・要注意の星回り（相剋・衝突）
            </div>
            {info.badStars.map((b, idx) => (
              <div key={idx} className="bg-rose-50/50 border border-rose-200/80 p-3 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-rose-950">{b.starName}</span>
                  <Badge className="bg-rose-600 hover:bg-rose-600 text-white border-0 text-[10px]">
                    {b.relationLabel}
                  </Badge>
                </div>
                <div className="text-[11px] font-semibold text-rose-900 bg-white/90 px-2.5 py-1 rounded-lg border border-rose-100">
                  📅 {b.birthTargetExamples}
                </div>
                <p className="text-xs text-zinc-800 leading-relaxed">{b.harshReason}</p>
              </div>
            ))}
            <div className="bg-zinc-900 text-white p-3 rounded-xl text-xs leading-relaxed">
              🌶️ {info.harshWarningSummary}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// 1. 九星気学セクション
// ============================================================================
function NineStarSection({
  detail,
  compatInfo,
  result,
  clientName = '',
  partnerName = '',
  isCompatibilityMode = false,
  consultation,
  onUpdateCustomerDirectionProfile,
}: {
  detail: NineStarNatureDetail;
  compatInfo: MethodCompatibleStarsInfo;
  result: FortuneResult;
  clientName?: string;
  partnerName?: string;
  isCompatibilityMode?: boolean;
  consultation?: CustomerConsultationInfo;
  onUpdateCustomerDirectionProfile?: (updates: {
    address?: string;
    householdHeadName?: string;
    householdHeadBirthdate?: string;
  }) => void;
}) {
  const [selectedYearTab, setSelectedYearTab] = useState<'2025' | '2026' | '2027'>('2026');

  const currentYearFlow: YearFlowDetail = 
    selectedYearTab === '2025' ? detail.yearFlows.lastYear :
    selectedYearTab === '2026' ? detail.yearFlows.thisYear :
    detail.yearFlows.nextYear;

  return (
    <div className="space-y-3">
      {/* 命式ヘッダーカード */}
      <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50/70 via-orange-50/30 to-white border border-amber-100/70">
        <CardHeader className="pb-3 sm:pb-4 pt-5 sm:pt-6 px-4 sm:px-6 md:px-8 border-b border-amber-100/50">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-amber-700/80 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> 九星気学・先天命盤
            </span>
            <span className="text-[11px] sm:text-xs text-amber-600 bg-amber-100/60 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
              本命・月命・日命・傾斜
            </span>
          </div>
          <CardTitle className="text-lg sm:text-xl md:text-2xl font-light text-zinc-800 mt-2" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
            星回りの本質と潜在能力
          </CardTitle>
          <CardDescription className="text-zinc-500 text-xs sm:text-sm">
            あなたの人生を導く4つの星と、天から授かった資質
          </CardDescription>
        </CardHeader>

        <CardContent className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          {/* 4つの星バナー */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="bg-white/90 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-200/60 shadow-xs flex flex-col items-center text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-600 mb-0.5 sm:mb-1 tracking-wider">本命星（年）</span>
              <span className="text-[11px] sm:text-xs text-zinc-400 mb-1 sm:mb-1.5">社会性・基本性格</span>
              <span className="text-base sm:text-lg md:text-xl font-medium text-zinc-800" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.honmeiStar}
              </span>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-200/60 shadow-xs flex flex-col items-center text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-600 mb-0.5 sm:mb-1 tracking-wider">月命星（月）</span>
              <span className="text-[11px] sm:text-xs text-zinc-400 mb-1 sm:mb-1.5">精神性・内面の気質</span>
              <span className="text-base sm:text-lg md:text-xl font-medium text-zinc-800" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.getsumeiStar}
              </span>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-200/60 shadow-xs flex flex-col items-center text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-600 mb-0.5 sm:mb-1 tracking-wider">日命星（日）</span>
              <span className="text-[11px] sm:text-xs text-zinc-400 mb-1 sm:mb-1.5">日常行動・とっさの反応</span>
              <span className="text-base sm:text-lg md:text-xl font-medium text-zinc-800" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.nichimeiStar}
              </span>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-200/60 shadow-xs flex flex-col items-center text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-600 mb-0.5 sm:mb-1 tracking-wider">傾斜宮</span>
              <span className="text-[11px] sm:text-xs text-zinc-400 mb-1 sm:mb-1.5">潜在能力・裏の才能</span>
              <span className="text-base sm:text-lg md:text-xl font-medium text-zinc-800" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.keisha}
              </span>
            </div>
          </div>

          {/* 傾斜宮の潜在能力 */}
          <div className="bg-amber-100/40 border border-amber-200/70 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl flex items-start gap-2.5 sm:gap-3">
            <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-amber-800 block mb-1">
                【傾斜宮が示す隠れた才能】{detail.keisha}
              </span>
              <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
                {detail.keishaMeaning}。普段はあまり表に出ませんが、いざという決断時や人生の岐路において、あなたを救う最大の突破力となります。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 性格・長所・短所・癖カード */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> 性格の本質と長所
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
              {detail.personality}
            </p>
            <div className="pt-2">
              <span className="text-xs font-semibold text-zinc-500 block mb-2">天から授かった長所</span>
              <div className="flex flex-wrap gap-2">
                {detail.strengths.map((str, idx) => (
                  <span key={idx} className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {str}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-500" /> 気を付ける点と「無意識の癖」
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="bg-rose-50/40 border border-rose-100 p-3 sm:p-3.5 rounded-xl text-xs sm:text-sm text-zinc-700 leading-relaxed">
              <span className="font-bold text-rose-700 block mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> 気を付けるべき点
              </span>
              {detail.cautions}
            </div>

            <div>
              <span className="text-xs font-semibold text-orange-700 block mb-1">【無意識の癖・思考パターン】</span>
              <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                {detail.habits}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-zinc-500 block mb-1">陥りやすい弱点</span>
              <div className="flex flex-wrap gap-1.5">
                {detail.weaknesses.map((w, idx) => (
                  <span key={idx} className="bg-zinc-100 text-zinc-600 text-xs px-2 py-0.5 rounded-md">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 適職・コミュニケーション・相性カード */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-blue-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-blue-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-blue-500" /> 向いてる仕事（適職）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.suitableJobs.map((job, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {job}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.suitableJobDetail}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-emerald-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-emerald-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-emerald-500" /> コミュニケーションの取り方
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
              {detail.communication}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-rose-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-rose-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500" /> 相性の良い相手（星）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.goodAffinity.map((star, idx) => (
                <span key={idx} className="bg-rose-50 text-rose-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {star}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.affinityDetail}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 九星気学：相性の良い星回り＆おすすめできない星回り（生まれ年基準） */}
      <MethodCompatibleStarsCard info={compatInfo} />

      {/* 九星気学：吉方位＆日盤・月盤・年盤が揃っている開運日と方角 */}
      <LuckyDirectionView
        result={result}
        clientName={clientName}
        partnerName={partnerName}
        isCompatibilityMode={isCompatibilityMode}
        customerAddress={consultation?.address}
        householdHeadName={consultation?.householdHeadName}
        householdHeadBirthdate={consultation?.householdHeadBirthdate}
        onUpdateCustomerDirectionProfile={onUpdateCustomerDirectionProfile}
      />

      {/* 去年・今年・来年の年盤からの詳細な流れ */}
      <YearFlowSection 
        selectedYearTab={selectedYearTab}
        setSelectedYearTab={setSelectedYearTab}
        flow={currentYearFlow}
        astrologyTitle="九星気学の年盤運勢"
      />

      {/* 〇才〜〇才の人生サイクル */}
      <LifeStagesSection stages={detail.lifeStages} astrologyName="九星気学" />
    </div>
  );
}

// ============================================================================
// 2. 四柱推命セクション
// ============================================================================
function FourPillarsSection({ detail, compatInfo }: { detail: FourPillarsNatureDetail; compatInfo: MethodCompatibleStarsInfo }) {
  const [selectedYearTab, setSelectedYearTab] = useState<'2025' | '2026' | '2027'>('2026');

  const currentYearFlow: YearFlowDetail = 
    selectedYearTab === '2025' ? detail.yearFlows.lastYear :
    selectedYearTab === '2026' ? detail.yearFlows.thisYear :
    detail.yearFlows.nextYear;

  return (
    <div className="space-y-3">
      {/* 命式ヘッダーカード */}
      <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-purple-50/70 via-indigo-50/30 to-white border border-purple-100/70">
        <CardHeader className="pb-3 sm:pb-4 pt-5 sm:pt-6 px-4 sm:px-6 md:px-8 border-b border-purple-100/50">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-purple-700/80 flex items-center gap-1.5">
              <Trees className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> 四柱推命・宿命鑑定
            </span>
            <span className="text-[11px] sm:text-xs text-purple-600 bg-purple-100/60 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
              日干・通変星・十二運
            </span>
          </div>
          <CardTitle className="text-lg sm:text-xl md:text-2xl font-light text-zinc-800 mt-2" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
            魂の本質と命式の骨格
          </CardTitle>
          <CardDescription className="text-zinc-500 text-xs sm:text-sm">
            自然界のエネルギーと十干十二支が織りなす宿命
          </CardDescription>
        </CardHeader>

        <CardContent className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          {/* 三柱表示 */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-center bg-white/80 backdrop-blur-sm p-3.5 sm:p-6 rounded-xl sm:rounded-2xl border border-purple-100 shadow-xs">
            <div className="flex justify-around w-full max-w-md">
              <div className="flex flex-col items-center">
                <span className="text-[10px] sm:text-[11px] text-zinc-400 mb-1 sm:mb-2 tracking-wider sm:tracking-widest font-semibold">年柱（ルーツ）</span>
                <span className="text-2xl sm:text-3xl text-zinc-800 font-light" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                  {detail.pillars.year}
                </span>
              </div>
              <div className="w-[1px] bg-purple-100 mx-1.5 sm:mx-2"></div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] sm:text-[11px] text-zinc-400 mb-1 sm:mb-2 tracking-wider sm:tracking-widest font-semibold">月柱（社会性）</span>
                <span className="text-2xl sm:text-3xl text-zinc-800 font-light" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                  {detail.pillars.month}
                </span>
              </div>
              <div className="w-[1px] bg-purple-100 mx-1.5 sm:mx-2"></div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] sm:text-[11px] text-purple-600 mb-1 sm:mb-2 tracking-wider sm:tracking-widest font-semibold">日柱（魂の核）</span>
                <span className="text-2xl sm:text-3xl text-purple-900 font-normal" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                  {detail.pillars.day}
                </span>
              </div>
            </div>
          </div>

          {/* 日干・中心星・十二運星 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
            <div className="bg-purple-100/40 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-purple-200/60 text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-purple-700 block mb-0.5 sm:mb-1">日干（魂の核）</span>
              <span className="text-lg sm:text-xl font-bold text-purple-900 block">{detail.dayStem}（{detail.dayStemNature}）</span>
              <span className="text-xs text-purple-600 mt-0.5 sm:mt-1 block font-medium">{detail.dayStemElement}</span>
            </div>

            <div className="bg-purple-100/40 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-purple-200/60 text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-purple-700 block mb-0.5 sm:mb-1">中心星（主星・通変星）</span>
              <span className="text-lg sm:text-xl font-bold text-purple-900 block">{detail.centerStar}</span>
              <span className="text-xs text-purple-600 mt-0.5 sm:mt-1 block font-medium">一生の仕事と生き様を司る星</span>
            </div>

            <div className="bg-purple-100/40 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-purple-200/60 text-center">
              <span className="text-[10px] sm:text-[11px] font-semibold text-purple-700 block mb-0.5 sm:mb-1">十二運（四柱推命）</span>
              <span className="text-lg sm:text-xl font-bold text-purple-900 block">{detail.twelveFate}</span>
              <span className="text-xs text-purple-600 mt-0.5 sm:mt-1 block font-medium">行動力と人生の推進力</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 性格・長所・短所・癖 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" /> 性格と本質
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {detail.personality}
            </p>
            <div className="pt-2">
              <span className="text-xs font-semibold text-zinc-500 block mb-2">四柱推命が示す最大の長所</span>
              <div className="flex flex-wrap gap-2">
                {detail.strengths.map((str, idx) => (
                  <span key={idx} className="bg-purple-50 text-purple-700 border border-purple-100 text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-purple-500" /> {str}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-purple-500" /> 気を付ける点・癖
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="bg-purple-50/50 border border-purple-100 p-3 sm:p-3.5 rounded-xl text-xs sm:text-sm text-zinc-700 leading-relaxed">
              <span className="font-bold text-purple-800 block mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-purple-600" /> 人生における留意点
              </span>
              {detail.cautions}
            </div>

            <div>
              <span className="text-xs font-semibold text-purple-800 block mb-1">【思考と行動の癖】</span>
              <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                {detail.habits}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-zinc-500 block mb-1">注意すべき傾向</span>
              <div className="flex flex-wrap gap-1.5">
                {detail.weaknesses.map((w, idx) => (
                  <span key={idx} className="bg-zinc-100 text-zinc-600 text-xs px-2 py-0.5 rounded-md">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 適職・コミュニケーション・相性 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-indigo-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-indigo-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-indigo-500" /> 適職とビジネス才能
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.suitableJobs.map((job, idx) => (
                <span key={idx} className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {job}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.suitableJobDetail}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-purple-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-purple-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-purple-500" /> 対人関係とコミュニケーション
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
              {detail.communication}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-pink-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-pink-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-pink-500" /> 相性の良い干支・タイプ
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.goodAffinity.map((star, idx) => (
                <span key={idx} className="bg-pink-50 text-pink-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {star}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.affinityDetail}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 四柱推命：相性の良い星回り＆おすすめできない星回り（生年月日基準） */}
      <MethodCompatibleStarsCard info={compatInfo} />

      {/* 流年（2025、2026、2027年） */}
      <YearFlowSection 
        selectedYearTab={selectedYearTab}
        setSelectedYearTab={setSelectedYearTab}
        flow={currentYearFlow}
        astrologyTitle="四柱推命の流年運勢"
      />

      {/* 大運・年代別人生ドラマ */}
      <LifeStagesSection stages={detail.lifeStages} astrologyName="四柱推命・大運" />
    </div>
  );
}

// ============================================================================
// 3. 令翠学セクション
// ============================================================================
function ReisuiSection({ detail, compatInfo }: { detail: ReisuiNatureDetail; compatInfo: MethodCompatibleStarsInfo }) {
  const [selectedYearTab, setSelectedYearTab] = useState<'2025' | '2026' | '2027'>('2026');

  const currentYearFlow: YearFlowDetail = 
    selectedYearTab === '2025' ? detail.yearFlows.lastYear :
    selectedYearTab === '2026' ? detail.yearFlows.thisYear :
    detail.yearFlows.nextYear;

  return (
    <div className="space-y-3">
      {/* 宿星ヘッダー */}
      <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-teal-50/70 via-emerald-50/30 to-white border border-teal-100/70">
        <CardHeader className="pb-3 sm:pb-4 pt-5 sm:pt-6 px-4 sm:px-6 md:px-8 border-b border-teal-100/50">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-teal-700/80 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> 運命分析学・令翠学
            </span>
            <span className="text-[11px] sm:text-xs text-teal-600 bg-teal-100/60 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
              六令星・十二宿星・運命周期
            </span>
          </div>
          <CardTitle className="text-lg sm:text-xl md:text-2xl font-light text-zinc-800 mt-2" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
            十二宿星の本質と運命周期
          </CardTitle>
          <CardDescription className="text-zinc-500 text-xs sm:text-sm">
            生まれ持った本質を表す宿星と、人生の四季を巡る十二の時期
          </CardDescription>
        </CardHeader>

        <CardContent className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
            <div className="bg-white/90 backdrop-blur-sm p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-teal-200/60 shadow-xs text-center">
              <span className="text-[10px] sm:text-xs font-semibold text-teal-600 block mb-0.5 sm:mb-1">あなたの宿星（十二宿星）</span>
              <span className="text-xl sm:text-2xl font-bold text-teal-900 block" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.star}
              </span>
              <span className="text-[11px] sm:text-xs text-teal-600 mt-0.5 sm:mt-1 block">{detail.yinYang}</span>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-teal-200/60 shadow-xs text-center">
              <span className="text-[10px] sm:text-xs font-semibold text-teal-600 block mb-0.5 sm:mb-1">本質の源（六令星）</span>
              <span className="text-xl sm:text-2xl font-bold text-teal-900 block" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
                {detail.reiStar || '六令星'}
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 sm:mt-1 block">対を成す宿星：{detail.subStar}</span>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-teal-200/60 shadow-xs text-center">
              <span className="text-[10px] sm:text-xs font-semibold text-teal-600 block mb-0.5 sm:mb-1">現在の運命周期</span>
              <span className="text-base sm:text-lg font-bold text-teal-900 block mt-0.5 sm:mt-1">
                {detail.yearFlows.thisYear.starOrStage.replace('令翠学運命周期：', '').replace(/【|】/g, '') || '好調期'}
              </span>
              <span className="text-[11px] sm:text-xs text-teal-600 mt-0.5 sm:mt-1 block">人生の四季のリズム</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 性格・長所・短所・癖 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-500" /> 宿星の本質と長所
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {detail.personality}
            </p>
            <div className="pt-2">
              <span className="text-xs font-semibold text-zinc-500 block mb-2">際立った才能と強み</span>
              <div className="flex flex-wrap gap-2">
                {detail.strengths.map((str, idx) => (
                  <span key={idx} className="bg-teal-50 text-teal-700 border border-teal-100 text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-teal-500" /> {str}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-zinc-50/60 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-zinc-100">
            <CardTitle className="text-sm sm:text-base font-medium text-zinc-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-teal-500" /> 気を付ける点と癖
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="bg-teal-50/50 border border-teal-100 p-3 sm:p-3.5 rounded-xl text-xs sm:text-sm text-zinc-700 leading-relaxed">
              <span className="font-bold text-teal-800 block mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-teal-600" /> 開運の留意点
              </span>
              {detail.cautions}
            </div>

            <div>
              <span className="text-xs font-semibold text-teal-800 block mb-1">【無意識の癖・行動パターン】</span>
              <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                {detail.habits}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-zinc-500 block mb-1">注意すべき傾向</span>
              <div className="flex flex-wrap gap-1.5">
                {detail.weaknesses.map((w, idx) => (
                  <span key={idx} className="bg-zinc-100 text-zinc-600 text-xs px-2 py-0.5 rounded-md">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 適職・対人・相性 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-teal-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-teal-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-teal-600" /> 適職と才能の活かし方
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.suitableJobs.map((job, idx) => (
                <span key={idx} className="bg-teal-50 text-teal-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {job}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.suitableJobDetail}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-teal-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-teal-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-teal-600" /> コミュニケーションの極意
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
              {detail.communication}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
          <CardHeader className="bg-teal-50/40 pb-2.5 sm:pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b border-teal-100/50">
            <CardTitle className="text-xs sm:text-sm font-medium text-zinc-800 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-teal-600" /> 相性の良い相手
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {detail.goodAffinity.map((star, idx) => (
                <span key={idx} className="bg-teal-50 text-teal-700 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {star}
                </span>
              ))}
            </div>
            <p className="text-zinc-600 text-xs leading-relaxed">
              {detail.affinityDetail}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 令翠学：相性の良い星回り＆おすすめできない星回り（生年月日基準） */}
      <MethodCompatibleStarsCard info={compatInfo} />

      {/* バイオリズム（2025、2026、2027年） */}
      <YearFlowSection 
        selectedYearTab={selectedYearTab}
        setSelectedYearTab={setSelectedYearTab}
        flow={currentYearFlow}
        astrologyTitle="令翠学の年運バイオリズム"
      />

      {/* 年代別サイクル */}
      <LifeStagesSection stages={detail.lifeStages} astrologyName="令翠学" />
    </div>
  );
}

// ============================================================================
// 4. 総合セクション（初心者占い師さんが見るだけでそのまま伝えやすい鑑定ガイド）
// ============================================================================
function OverallSection({ 
  result,
  overall, 
  nineStar, 
  fourPillars, 
  reisui,
  isCompatibilityMode = false,
  clientName = '',
  partnerName = '',
  consultation,
  onUpdateHearingMemo,
  onToggleHearingVoice,
  isRecordingHearingMemo = false,
  aiCustomAdvice = '',
  onGenerateAiCustomAdvice,
  isGeneratingAiAdvice = false,
}: { 
  result: FortuneResult;
  overall: OverallNatureDetail; 
  nineStar: NineStarNatureDetail; 
  fourPillars: FourPillarsNatureDetail; 
  reisui: ReisuiNatureDetail; 
  isCompatibilityMode?: boolean;
  clientName?: string;
  partnerName?: string;
  consultation?: CustomerConsultationInfo;
  onUpdateHearingMemo?: (memo: string) => void;
  onToggleHearingVoice?: () => void;
  isRecordingHearingMemo?: boolean;
  aiCustomAdvice?: string;
  onGenerateAiCustomAdvice?: () => void;
  isGeneratingAiAdvice?: boolean;
}) {
  const [selectedYearTab, setSelectedYearTab] = useState<'2025' | '2026' | '2027'>('2026');
  const [showAdvancedCycles, setShowAdvancedCycles] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isCoupleGuide = Boolean(isCompatibilityMode && result.partnerNature);

  const guide = useMemo(
    () => generateBeginnerGuide(result, clientName, consultation, partnerName, isCompatibilityMode),
    [result, clientName, consultation, partnerName, isCompatibilityMode]
  );

  const currentYearFlow: YearFlowDetail = 
    selectedYearTab === '2025' ? overall.yearFlows.lastYear :
    selectedYearTab === '2026' ? overall.yearFlows.thisYear :
    overall.yearFlows.nextYear;

  const handleCopyScript = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/^「|」$/g, ''));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* 総合ヘッダー：初心者占い師向けトークガイド案内 */}
      <Card className={`shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden ${isCoupleGuide ? 'border border-rose-200/80 bg-gradient-to-br from-rose-50/90 via-pink-50/40 to-white' : 'border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-white'}`}>
        <CardHeader className={`pb-3 pt-4 sm:pt-5 px-4 sm:px-6 border-b ${isCoupleGuide ? 'border-rose-100/70' : 'border-amber-100/70'}`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Badge className={`${isCoupleGuide ? 'bg-rose-500 hover:bg-rose-500' : 'bg-amber-500 hover:bg-amber-500'} text-white border-0 px-3 py-0.5 text-[11px] font-semibold`}>
              <Sparkles className="w-3 h-3 mr-1" /> {isCoupleGuide ? '見るだけでそのまま伝えられる二人の相性総合鑑定シート' : '見るだけでそのまま伝えられる総合鑑定シート'}
            </Badge>
            <Badge variant="outline" className={`${isCoupleGuide ? 'text-rose-800 border-rose-200' : 'text-amber-800 border-amber-200'} bg-white/80 text-[11px]`}>
              専門用語なし・トーク例付き
            </Badge>
          </div>
          <CardTitle className="text-lg sm:text-xl md:text-2xl font-medium text-zinc-900 mt-2" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
            {isCoupleGuide ? `${guide.clientName}の相性総合鑑定ガイド` : `${guide.clientName}の総合鑑定ガイド`}
          </CardTitle>
          <CardDescription className="text-zinc-600 text-xs sm:text-sm mt-0.5">
            {isCoupleGuide
              ? 'お二人の生まれ持った性質の掛け合わせ・相性の本質をわかりやすくまとめました。吹き出しのトーク例をそのまま読み上げてお伝えください。'
              : '吹き出しの「そのまま使えるトーク例」を読み上げるだけで、初心者の方でもわかりやすく心に響く鑑定ができます。'}
          </CardDescription>
        </CardHeader>

        {/* 事前に入力されたヒアリング情報の確認バー */}
        {(consultation?.familyStructure || consultation?.crushOrPartner || consultation?.currentJob || consultation?.previousTroubles || consultation?.currentTroubles) && (
          <CardContent className="p-3.5 sm:px-6 sm:py-3.5 bg-white/80 flex flex-wrap gap-2 items-center text-xs">
            <span className="font-semibold text-zinc-500 text-[11px] mr-1">反映中のヒアリング情報：</span>
            {consultation.familyStructure && (
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-medium">
                家族：{consultation.familyStructure}
              </Badge>
            )}
            {consultation.crushOrPartner && (
              <Badge variant="secondary" className="bg-rose-50 text-rose-800 border border-rose-200/70 font-medium">
                お相手：{consultation.crushOrPartner}
              </Badge>
            )}
            {consultation.currentJob && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-800 border border-blue-200/70 font-medium">
                仕事：{consultation.currentJob}
              </Badge>
            )}
            {consultation.previousTroubles && (
              <Badge variant="secondary" className="bg-zinc-100 text-zinc-700 border border-zinc-200 font-medium max-w-full truncate">
                前回の悩み：{consultation.previousTroubles.replace(/\n/g, ' / ')}
              </Badge>
            )}
            {consultation.currentTroubles && (
              <Badge variant="secondary" className="bg-amber-50 text-amber-900 border border-amber-200/70 font-medium max-w-full truncate">
                今回の悩み：{consultation.currentTroubles}
              </Badge>
            )}
          </CardContent>
        )}
      </Card>

      {/* 1. 性格 ＆ 2. 人間関係で気をつけること */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {/* ① 性格 / 二人の性格と相性の本質 */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-amber-50/50 border-b border-amber-100/70 py-3 px-4 sm:px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> {isCoupleGuide ? '1. 二人の性格と相性の本質（惹かれ合う魅力）' : '1. 性格（生まれ持った魅力）'}
              </CardTitle>
              <Badge variant="outline" className="text-[10px] border-amber-200 text-amber-700 bg-white">まず最初に伝える</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
                {guide.personality.summary}
              </p>
              <div>
                <span className="text-[11px] font-semibold text-zinc-500 block mb-1.5">
                  {isCoupleGuide ? 'お二人が合わさることで生まれる強み' : '褒めてあげると喜ばれる長所'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {guide.personality.strengths.map((str, i) => (
                    <Badge key={i} variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-medium text-xs py-0.5 px-2.5">
                      <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-500" /> {str}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（二人の相性の本質）' : 'そのまま使えるトーク例（性格）'}
              script={guide.personality.talkScript}
              copied={copiedKey === 'personality'}
              onCopy={() => handleCopyScript(guide.personality.talkScript, 'personality')}
              theme="amber"
            />
          </CardContent>
        </Card>

        {/* ② 人間関係で気をつけること / 二人の関係・会話で気をつけること */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-orange-50/50 border-b border-orange-100/70 py-3 px-4 sm:px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" /> {isCoupleGuide ? '2. 二人の関係・会話で気をつけること' : '2. 人間関係で気をつけること'}
              </CardTitle>
              <Badge variant="outline" className="text-[10px] border-orange-200 text-orange-700 bg-white">共感ポイント</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-orange-800 block">
                  {isCoupleGuide ? 'お二人の間ですれ違いやすい注意点' : '無意識にやってしまいがちな注意点'}
                </span>
                {guide.relationships.cautions.map((c, i) => (
                  <div key={i} className="flex items-start gap-2 bg-orange-50/40 border border-orange-100/80 p-2.5 rounded-xl text-xs text-zinc-700 leading-relaxed">
                    <AlertCircle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-2.5 rounded-xl border border-zinc-100">
                <strong className="text-zinc-800">💡 仲を深めるコツ：</strong>{guide.relationships.tips}
              </p>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（二人の会話・距離感）' : 'そのまま使えるトーク例（人間関係）'}
              script={guide.relationships.talkScript}
              copied={copiedKey === 'relationships'}
              onCopy={() => handleCopyScript(guide.relationships.talkScript, 'relationships')}
              theme="orange"
            />
          </CardContent>
        </Card>
      </div>

      {/* 3. 仕事運 ＆ 4. 恋愛運 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {/* ③ 仕事運 / 仕事・協力相性 */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-blue-50/50 border-b border-blue-100/70 py-3 px-4 sm:px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-600" /> {isCoupleGuide ? '3. 仕事・協力相性（役割分担・注意点・今後の流れ）' : '3. 仕事運（適職・注意点・今後の流れ）'}
              </CardTitle>
              {consultation?.currentJob && (
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-0 text-[10px]">
                  現職：{consultation.currentJob}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              {/* 向いている仕事 / 役割分担 */}
              <div className="bg-blue-50/30 border border-blue-100/80 p-3 rounded-xl space-y-2">
                <span className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> {isCoupleGuide ? '二人が組んだときのベストな役割分担' : '向いている仕事・働き方'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {guide.work.suitableJobs.map((job, i) => (
                    <Badge key={i} variant="outline" className="bg-white text-blue-700 border-blue-200 text-[11px] font-medium">
                      {job}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.work.currentJobMatch}</p>
              </div>

              {/* 気をつけること */}
              <div className="bg-rose-50/30 border border-rose-100/70 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> 気をつけること
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.work.cautions}</p>
              </div>

              {/* 今後の流れ */}
              <div className="bg-emerald-50/30 border border-emerald-100/70 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" /> 今後の流れ
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.work.futureFlow}</p>
              </div>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（協力・ビジネス相性）' : 'そのまま使えるトーク例（仕事運）'}
              script={guide.work.talkScript}
              copied={copiedKey === 'work'}
              onCopy={() => handleCopyScript(guide.work.talkScript, 'work')}
              theme="blue"
            />
          </CardContent>
        </Card>

        {/* ④ 恋愛運 / 恋愛・パートナーシップ相性 */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-rose-50/50 border-b border-rose-100/70 py-3 px-4 sm:px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500" /> {isCoupleGuide ? '4. 恋愛・パートナーシップ相性（絆・注意点・今後の流れ）' : '4. 恋愛運（向いている相手・注意点・今後の流れ）'}
              </CardTitle>
              {consultation?.crushOrPartner && (
                <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-100 border-0 text-[10px]">
                  お相手：{consultation.crushOrPartner}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              {/* 向いている相手 */}
              <div className="bg-rose-50/30 border border-rose-100/80 p-3 rounded-xl space-y-1.5">
                <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" /> {isCoupleGuide ? 'お二人の恋愛相性・惹かれ合うポイント' : '向いている相手・相性の良いタイプ'}
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.romance.suitablePartner}</p>
                <p className="text-xs text-rose-700 font-medium leading-relaxed pt-1 border-t border-rose-100/60">
                  {guide.romance.partnerAdvice}
                </p>
              </div>

              {/* 気をつけること */}
              <div className="bg-amber-50/40 border border-amber-100/80 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> 気をつけること
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.romance.cautions}</p>
              </div>

              {/* 今後の流れ */}
              <div className="bg-purple-50/30 border border-purple-100/80 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" /> 今後の流れ
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.romance.futureFlow}</p>
              </div>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（二人の恋愛相性）' : 'そのまま使えるトーク例（恋愛運）'}
              script={guide.romance.talkScript}
              copied={copiedKey === 'romance'}
              onCopy={() => handleCopyScript(guide.romance.talkScript, 'romance')}
              theme="rose"
            />
          </CardContent>
        </Card>
      </div>

      {/* 5. 家庭運 ＆ 6. 健康運 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {/* ⑤ 家庭運 */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-emerald-50/50 border-b border-emerald-100/70 py-3 px-4 sm:px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
                <Home className="w-4 h-4 text-emerald-600" /> {isCoupleGuide ? '5. 家庭・結婚相性（気をつけること・今後の流れ）' : '5. 家庭運（気をつけること・今後の流れ）'}
              </CardTitle>
              {consultation?.familyStructure && (
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 text-[10px]">
                  家族：{consultation.familyStructure}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="bg-amber-50/40 border border-amber-100/80 p-3 rounded-xl space-y-1.5">
                <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> 気をつけること
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.family.cautions}</p>
                <p className="text-xs text-emerald-800 font-medium leading-relaxed pt-1 border-t border-amber-100/60">
                  {guide.family.familyAdvice}
                </p>
              </div>

              <div className="bg-emerald-50/30 border border-emerald-100/80 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" /> 今後の流れ
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.family.futureFlow}</p>
              </div>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（家庭・結婚相性）' : 'そのまま使えるトーク例（家庭運）'}
              script={guide.family.talkScript}
              copied={copiedKey === 'family'}
              onCopy={() => handleCopyScript(guide.family.talkScript, 'family')}
              theme="emerald"
            />
          </CardContent>
        </Card>

        {/* ⑥ 健康運 */}
        <Card className="border border-zinc-200/70 shadow-2xs rounded-2xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="bg-teal-50/50 border-b border-teal-100/70 py-3 px-4 sm:px-5">
            <CardTitle className="text-sm sm:text-base font-bold text-zinc-800 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" /> {isCoupleGuide ? '6. お互いの癒やし・健康支え合い運（注意点・今後の流れ）' : '6. 健康運（気をつけること・今後の流れ）'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="bg-rose-50/30 border border-rose-100/80 p-3 rounded-xl space-y-1.5">
                <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> 気をつけること・出やすい不調サイン
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.health.cautions}</p>
                <p className="text-xs text-teal-800 font-medium leading-relaxed pt-1 border-t border-rose-100/60">
                  🌿 開運ケア：{guide.health.refreshTip}
                </p>
              </div>

              <div className="bg-teal-50/30 border border-teal-100/80 p-3 rounded-xl space-y-1">
                <span className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" /> 今後の流れ
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">{guide.health.futureFlow}</p>
              </div>
            </div>

            <TalkScriptBox
              label={isCoupleGuide ? 'そのまま使えるトーク例（癒やし・支え合い運）' : 'そのまま使えるトーク例（健康運）'}
              script={guide.health.talkScript}
              copied={copiedKey === 'health'}
              onCopy={() => handleCopyScript(guide.health.talkScript, 'health')}
              theme="emerald"
            />
          </CardContent>
        </Card>
      </div>

      {/* 7. 総合運（全体的なこと） */}
      <Card className="border border-amber-200/80 shadow-xs rounded-2xl overflow-hidden bg-gradient-to-r from-amber-50/60 via-white to-amber-50/40">
        <CardHeader className="bg-amber-100/40 border-b border-amber-200/60 py-3 px-4 sm:px-6">
          <CardTitle className="text-sm sm:text-base font-bold text-amber-950 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" /> {isCoupleGuide ? '7. 二人の総合相性運（全体的なこと・これからのまとめ）' : '7. 総合運（全体的なこと・これからの運気のまとめ）'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {guide.overall.summary}
            </p>
            <div className="bg-amber-50 border border-amber-200/80 p-3 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
              <span>一番大切な開運ポイント：{guide.overall.keyPoint}</span>
            </div>
          </div>

          <TalkScriptBox
            label={isCoupleGuide ? 'そのまま使えるトーク例（二人の総合相性のまとめ）' : 'そのまま使えるトーク例（総合運のまとめ）'}
            script={guide.overall.talkScript}
            copied={copiedKey === 'overall'}
            onCopy={() => handleCopyScript(guide.overall.talkScript, 'overall')}
            theme="amber"
          />
        </CardContent>
      </Card>

      {/* 【辛口診断】おすすめできない相手の特徴 ＆ 気をつけた方がいいこと */}
      <Card className="border-2 border-rose-300/90 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-rose-50/70 via-white to-orange-50/30">
        <CardHeader className="bg-rose-100/60 border-b border-rose-200/80 py-3.5 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <Badge className="bg-rose-600 hover:bg-rose-600 text-white border-0 text-[10px] mb-1">
                🌶️ 辛口・本音チェックシート
              </Badge>
              <CardTitle className="text-sm sm:text-base md:text-lg font-bold text-rose-950 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" /> {guide.harshCompatibilityReview.title}
              </CardTitle>
            </div>
            <Badge variant="outline" className="border-rose-300 text-rose-800 bg-white text-[10px]">
              後悔しないための辛口診断
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {/* おすすめできない相手の特徴・危険サイン */}
            <div className="bg-white border border-rose-200 p-3.5 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600" /> 絶対におすすめできない相手・危険サイン（辛口）
              </span>
              <div className="space-y-2">
                {guide.harshCompatibilityReview.unrecommendedPartnerTraits.map((trait, idx) => (
                  <div key={idx} className="bg-rose-50/60 border border-rose-100 p-2.5 rounded-xl text-xs text-zinc-800 leading-relaxed flex items-start gap-2">
                    <span className="text-rose-600 font-bold shrink-0">✕</span>
                    <span>{trait}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3占術から見た気をつけた方がいいこと（辛口） */}
            <div className="bg-white border border-orange-200 p-3.5 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-orange-900 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-orange-600" /> 占術別・気をつけた方がいいこと（辛口）
              </span>
              <div className="space-y-2">
                {guide.harshCompatibilityReview.harshCautions.map((caution, idx) => (
                  <div key={idx} className="bg-orange-50/50 border border-orange-100 p-2.5 rounded-xl text-xs text-zinc-800 leading-relaxed">
                    {caution}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <TalkScriptBox
            label="そのまま使えるトーク例（愛のある辛口アドバイス）"
            script={guide.harshCompatibilityReview.talkScript}
            copied={copiedKey === 'harshReview'}
            onCopy={() => handleCopyScript(guide.harshCompatibilityReview.talkScript, 'harshReview')}
            theme="rose"
          />
        </CardContent>
      </Card>

      {/* 3占術別（九星気学・四柱推命・令翠学）相性の良い星回り ＆ おすすめできない星回り（生まれ年／生年月日の判定基準） */}
      <Card className="border border-zinc-200/90 shadow-xs rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
        <CardHeader className="bg-gradient-to-r from-amber-50/80 via-purple-50/40 to-teal-50/50 border-b border-zinc-200/70 py-3.5 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <Badge className="bg-zinc-900 hover:bg-zinc-900 text-white border-0 text-[10px] mb-1">
                占術ごとに「生まれ年」か「生年月日」かがひと目でわかる
              </Badge>
              <CardTitle className="text-sm sm:text-base md:text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-600" /> 九星気学・四柱推命・令翠学で見る「相性の良い星回り」と「NGな星回り」
              </CardTitle>
            </div>
          </div>
          <CardDescription className="text-xs text-zinc-600 mt-1">
            九星気学は<strong>「生まれ年（立春基準）」</strong>、四柱推命は<strong>「生年月日（生まれた日の干支 ※十二支は生まれ年も可）」</strong>、令翠学は<strong>「生年月日（年・月・日全体の運命数）」</strong>で相性の良い星・悪い星を判定します。
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {([
              guide.compatibleStars.nineStar,
              guide.compatibleStars.fourPillars,
              guide.compatibleStars.reisui,
            ] as MethodCompatibleStarsInfo[]).map((mInfo) => {
              const isBirthYear = mInfo.basisType.includes('生まれ年');
              return (
                <div key={mInfo.methodKey} className="border border-zinc-200/80 rounded-2xl p-3.5 bg-zinc-50/40 flex flex-col justify-between space-y-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-zinc-900">{mInfo.methodName}</span>
                      <Badge className={isBirthYear ? 'bg-blue-600 hover:bg-blue-600 text-white border-0 text-[10px]' : 'bg-purple-600 hover:bg-purple-600 text-white border-0 text-[10px]'}>
                        {mInfo.basisType}で判定
                      </Badge>
                    </div>
                    <p className="text-[11px] text-zinc-600 leading-relaxed bg-white p-2 rounded-xl border border-zinc-200/60">
                      {mInfo.basisSummary}
                    </p>
                    <div className="text-xs font-bold text-amber-900 bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 rounded-xl">
                      ★ {mInfo.yourStarLabel}
                    </div>

                    {/* 相性の良い星回り */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 相性の良い星回り（吉相）
                      </span>
                      {mInfo.goodStars.map((g, i) => (
                        <div key={i} className="bg-white border border-emerald-200/80 p-2.5 rounded-xl space-y-1 text-xs">
                          <div className="font-bold text-emerald-950">{g.starName}</div>
                          <div className="text-[10px] font-semibold text-emerald-700">{g.relationLabel}</div>
                          <div className="text-[11px] text-zinc-600 bg-emerald-50/50 px-2 py-0.5 rounded-md">
                            {g.birthTargetExamples}
                          </div>
                          <p className="text-[11px] text-zinc-700 leading-relaxed">{g.reason}</p>
                        </div>
                      ))}
                    </div>

                    {/* 辛口：おすすめできない星回り */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-rose-800 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> 【辛口】おすすめできない星回り
                      </span>
                      {mInfo.badStars.map((b, i) => (
                        <div key={i} className="bg-rose-50/50 border border-rose-200/80 p-2.5 rounded-xl space-y-1 text-xs">
                          <div className="font-bold text-rose-950">{b.starName}</div>
                          <div className="text-[10px] font-semibold text-rose-700">{b.relationLabel}</div>
                          <div className="text-[11px] text-rose-900 bg-white/80 px-2 py-0.5 rounded-md">
                            {b.birthTargetExamples}
                          </div>
                          <p className="text-[11px] text-zinc-800 leading-relaxed">{b.harshReason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 吉方位＆日盤・月盤・年盤が揃っている日と方角 */}
      <LuckyDirectionView
        result={result}
        clientName={clientName}
        partnerName={partnerName}
        isCompatibilityMode={isCompatibilityMode}
        compact={true}
      />

      {/* 8. 悩みに対する具体的なアドバイス ＆ クライアントへのヒアリング質問提案 */}
      <Card className="border-2 border-indigo-200/80 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
        <CardHeader className="bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-white border-b border-indigo-100 py-3.5 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <Badge className="bg-indigo-600 hover:bg-indigo-600 text-white border-0 text-[10px] mb-1">
                個別相談・深掘りパート
              </Badge>
              <CardTitle className="text-base sm:text-lg font-bold text-indigo-950 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-indigo-600" /> {isCoupleGuide ? '8. 二人のお悩みに対する具体的なアドバイス ＆ ヒアリング質問提案' : '8. 悩みに対する具体的なアドバイス ＆ ヒアリング質問提案'}
              </CardTitle>
            </div>
            {onGenerateAiCustomAdvice && (
              <Button
                variant="outline"
                size="sm"
                onClick={onGenerateAiCustomAdvice}
                disabled={isGeneratingAiAdvice}
                className="h-8 rounded-xl border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-semibold shadow-2xs"
              >
                <Wand2 className={`w-3.5 h-3.5 mr-1.5 ${isGeneratingAiAdvice ? 'animate-spin' : ''}`} />
                {isGeneratingAiAdvice ? 'AIで個別原稿を作成中...' : 'AIでさらに詳しい個別トークを作成'}
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-5">
          {/* 具体的なアドバイス */}
          <div className="space-y-3">
            <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-indigo-900 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-indigo-600" /> クライアントへ伝える具体的なアドバイス
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopyScript(guide.troubleAdvice.concreteAdvice, 'trouble')}
                  className="h-7 px-2.5 text-xs text-indigo-700 hover:bg-indigo-100/70 rounded-lg"
                >
                  {copiedKey === 'trouble' ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedKey === 'trouble' ? 'コピー済み' : 'コピー'}
                </Button>
              </div>
              <p className="text-xs text-indigo-700 font-medium">{guide.troubleAdvice.empatheticOpening}</p>
              <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-xl border border-indigo-100/80">
                {guide.troubleAdvice.concreteAdvice}
              </p>

              {/* AI生成のカスタム深掘りアドバイスがある場合は表示 */}
              {aiCustomAdvice && (
                <div className="mt-3 bg-gradient-to-br from-purple-50 to-indigo-50/60 border border-purple-200 p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5 text-purple-600" /> AI作成・個別深掘りトーク原稿
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyScript(aiCustomAdvice, 'aiCustom')}
                      className="h-7 px-2 text-xs text-purple-700 hover:bg-purple-100 rounded-lg"
                    >
                      {copiedKey === 'aiCustom' ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copiedKey === 'aiCustom' ? 'コピー済み' : 'コピー'}
                    </Button>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed whitespace-pre-line bg-white/90 p-3.5 rounded-xl border border-purple-100">
                    {aiCustomAdvice}
                  </p>
                </div>
              )}

              {/* 具体的な行動ステップ */}
              <div className="pt-1">
                <span className="text-xs font-bold text-indigo-900 block mb-2">✨ クライアントに提案する「具体的な3つの行動」</span>
                <div className="grid grid-cols-1 gap-2">
                  {guide.troubleAdvice.actionSteps.map((step, idx) => (
                    <div key={idx} className="bg-white border border-indigo-100 px-3 py-2 rounded-xl flex items-start gap-2 text-xs text-zinc-700">
                      <Badge className="bg-indigo-600 text-white border-0 h-5 w-5 p-0 flex items-center justify-center rounded-full shrink-0 mt-0.5 text-[10px]">
                        {idx + 1}
                      </Badge>
                      <span className="leading-relaxed font-medium">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 占い師がクライアントにヒアリングするための質問提案 */}
          <div className="space-y-3 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-500" />
                  占い師からクライアントへのヒアリング質問提案
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  より具体的なアドバイスをするために、以下の質問をそのままクライアントに投げかけてみてください。
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {guide.troubleAdvice.hearingQuestions.map((hq, idx) => (
                <div key={idx} className="bg-amber-50/40 border border-amber-200/70 p-3.5 rounded-2xl space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="bg-amber-100/80 text-amber-900 border-amber-300 text-[10px] font-bold">
                        質問 {idx + 1}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyScript(hq.question, `hq-${idx}`)}
                        className="h-6 px-2 text-[11px] text-amber-800 hover:bg-amber-100 rounded-md"
                      >
                        {copiedKey === `hq-${idx}` ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                        {copiedKey === `hq-${idx}` ? 'コピー済' : '質問をコピー'}
                      </Button>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-zinc-900 leading-relaxed bg-white p-2.5 rounded-xl border border-amber-200/60">
                      {hq.question}
                    </p>
                  </div>
                  <div className="space-y-1 text-[11px] text-zinc-600 pt-1">
                    <div><strong className="text-amber-800">🎯 聞く意図：</strong>{hq.purpose}</div>
                    <div><strong className="text-emerald-700">💡 返答への切り返し：</strong>{hq.followUpHint}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* ヒアリングした回答をその場でメモ（音声入力対応） */}
            {onUpdateHearingMemo && (
              <div className="bg-zinc-50 border border-zinc-200/80 p-3.5 rounded-2xl space-y-2 mt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-amber-500" /> ヒアリングした回答メモ（ここに入力すると上のアドバイスにも即時反映されます）
                  </span>
                  {onToggleHearingVoice && (
                    <Button
                      type="button"
                      size="sm"
                      variant={isRecordingHearingMemo ? "destructive" : "outline"}
                      onClick={onToggleHearingVoice}
                      className="h-7 px-2.5 rounded-lg text-xs"
                    >
                      {isRecordingHearingMemo ? (
                        <><StopCircle className="w-3.5 h-3.5 mr-1 animate-pulse" /> 音声入力を停止</>
                      ) : (
                        <><Mic className="w-3.5 h-3.5 mr-1 text-amber-600" /> 回答を音声入力</>
                      )}
                    </Button>
                  )}
                </div>
                <Textarea
                  placeholder="クライアントから返ってきた答えをメモしてください（例：実は上司との関係が一番つらくて、秋頃までに転職したいと思っている 等）"
                  value={consultation?.hearingMemo || ''}
                  onChange={(e) => onUpdateHearingMemo(e.target.value)}
                  className="bg-white min-h-[64px] text-xs"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 9. 次回鑑定に来てもらうための提案の言葉（リピート促進トーク集） */}
      <Card className="border-2 border-emerald-200/80 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-50/60 via-teal-50/30 to-white">
        <CardHeader className="bg-emerald-100/50 border-b border-emerald-200/60 py-3.5 px-4 sm:px-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white border-0 text-[10px] mb-1">
                リピート・次回予約に繋げる締めくくり
              </Badge>
              <CardTitle className="text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-600" /> 9. 次回鑑定に来てもらうための提案の言葉
              </CardTitle>
            </div>
            <span className="text-xs text-emerald-800 font-medium">
              鑑定の最後にそのまま読み上げてください
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-3.5">
          <div className="grid grid-cols-1 gap-3">
            {guide.nextSessionProposals.map((prop, idx) => (
              <div key={idx} className="bg-white border border-emerald-200/80 p-4 rounded-2xl shadow-2xs space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-emerald-950">{prop.title}</span>
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-0 text-[10px]">
                      {prop.timingBadge}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyScript(prop.talkScript, `next-${idx}`)}
                    className="h-7 px-2.5 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50 rounded-lg"
                  >
                    {copiedKey === `next-${idx}` ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                    {copiedKey === `next-${idx}` ? 'コピー済み' : 'トークをコピー'}
                  </Button>
                </div>
                <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
                  {prop.talkScript}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 詳細データ（年運・年代別ライフサイクル）の折りたたみ表示 */}
      <div className="pt-1">
        <Button
          variant="outline"
          onClick={() => setShowAdvancedCycles(!showAdvancedCycles)}
          className="w-full h-10 rounded-2xl bg-white hover:bg-zinc-50 text-zinc-600 border-zinc-200 text-xs font-medium flex items-center justify-center gap-2"
        >
          {showAdvancedCycles ? (
            <><ChevronUp className="w-4 h-4" /> 年別の詳細データ・年代別ライフサイクルを閉じる</>
          ) : (
            <><ChevronDown className="w-4 h-4" /> さらに詳しい年別運気（2025〜2027年）・年代別ライフサイクルを見る</>
          )}
        </Button>

        {showAdvancedCycles && (
          <div className="space-y-4 mt-3 animate-in fade-in duration-200">
            <YearFlowSection 
              selectedYearTab={selectedYearTab}
              setSelectedYearTab={setSelectedYearTab}
              flow={currentYearFlow}
              astrologyTitle="3大占術統合・総合年運の流れ"
            />
            <LifeStagesSection stages={overall.lifeStages} astrologyName="総合鑑定" />
          </div>
        )}
      </div>
    </div>
  );
}

function TalkScriptBox({
  label,
  script,
  copied,
  onCopy,
  theme = 'amber',
}: {
  label: string;
  script: string;
  copied: boolean;
  onCopy: () => void;
  theme?: 'amber' | 'orange' | 'blue' | 'rose' | 'emerald';
}) {
  const styles: Record<string, { box: string; header: string; btn: string }> = {
    amber: {
      box: 'bg-amber-50/70 border-amber-200/80',
      header: 'text-amber-900',
      btn: 'text-amber-800 hover:bg-amber-100/80',
    },
    orange: {
      box: 'bg-orange-50/70 border-orange-200/80',
      header: 'text-orange-900',
      btn: 'text-orange-800 hover:bg-orange-100/80',
    },
    blue: {
      box: 'bg-blue-50/70 border-blue-200/80',
      header: 'text-blue-900',
      btn: 'text-blue-800 hover:bg-blue-100/80',
    },
    rose: {
      box: 'bg-rose-50/70 border-rose-200/80',
      header: 'text-rose-900',
      btn: 'text-rose-800 hover:bg-rose-100/80',
    },
    emerald: {
      box: 'bg-emerald-50/70 border-emerald-200/80',
      header: 'text-emerald-900',
      btn: 'text-emerald-800 hover:bg-emerald-100/80',
    },
  };
  const s = styles[theme] || styles.amber;

  return (
    <div className={`p-3 rounded-xl border ${s.box} space-y-1.5`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-bold flex items-center gap-1 ${s.header}`}>
          <MessageCircle className="w-3.5 h-3.5" /> 🗣️ {label}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCopy}
          className={`h-6 px-2 text-[11px] rounded-md ${s.btn}`}
        >
          {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
          {copied ? 'コピー済' : 'コピー'}
        </Button>
      </div>
      <p className="text-xs text-zinc-800 leading-relaxed font-medium bg-white/90 p-2.5 rounded-lg border border-white">
        {script}
      </p>
    </div>
  );
}

// ============================================================================
// 共通サブコンポーネント: 年盤・年運の流れ（2025、2026、2027年）
// ============================================================================
function YearFlowSection({
  selectedYearTab,
  setSelectedYearTab,
  flow,
  astrologyTitle
}: {
  selectedYearTab: '2025' | '2026' | '2027';
  setSelectedYearTab: (y: '2025' | '2026' | '2027') => void;
  flow: YearFlowDetail;
  astrologyTitle: string;
}) {
  return (
    <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
      <CardHeader className="bg-zinc-50/70 pb-3 sm:pb-4 pt-5 sm:pt-6 px-4 sm:px-6 md:px-8 border-b border-zinc-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <span className="text-[11px] sm:text-xs font-bold text-zinc-400 tracking-wider uppercase block mb-0.5 sm:mb-1">
              {astrologyTitle}
            </span>
            <CardTitle className="text-base sm:text-lg md:text-xl font-medium text-zinc-800" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
              去年・今年・来年の運気の流れと各分野の展開
            </CardTitle>
          </div>

          {/* 年切替ボタン（2025、2026、2027） */}
          <div className="flex bg-zinc-200/60 p-1 rounded-xl sm:rounded-2xl w-full sm:w-auto self-start">
            {[
              { id: '2025', label: '2025年 (去年)', shortLabel: '2025年' },
              { id: '2026', label: '2026年 (今年)', shortLabel: '2026年' },
              { id: '2027', label: '2027年 (来年)', shortLabel: '2027年' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedYearTab(tab.id as any)}
                className={`flex-1 sm:flex-initial px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg sm:rounded-xl transition-all ${
                  selectedYearTab === tab.id 
                    ? 'bg-zinc-900 text-white shadow-xs' 
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
        {/* 今年のテーマ・スコアバナー */}
        <div className="bg-gradient-to-r from-zinc-50 to-amber-50/40 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-zinc-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {flow.label}
              </span>
              <span className="text-[11px] sm:text-xs text-zinc-500 font-medium">
                {flow.starOrStage}
              </span>
            </div>
            <h4 className="text-sm sm:text-base md:text-lg font-bold text-zinc-800">
              {flow.theme}
            </h4>
          </div>

          <div className="flex items-baseline gap-1.5 bg-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-zinc-200/60 shrink-0">
            <span className="text-[11px] sm:text-xs text-zinc-400 font-medium">年運スコア</span>
            <span className="text-xl sm:text-2xl font-bold text-amber-600">{flow.score}</span>
            <span className="text-[11px] sm:text-xs text-zinc-400">点</span>
          </div>
        </div>

        {/* 5大分野（仕事、恋愛、健康、家族、お金）の詳細グリッド */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-5">
          {/* 仕事 */}
          <div className="bg-blue-50/30 border border-blue-100/60 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2">
            <span className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> 仕事・キャリア・事業
            </span>
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {flow.work}
            </p>
          </div>

          {/* 恋愛・パートナー */}
          <div className="bg-rose-50/30 border border-rose-100/60 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2">
            <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" /> 恋愛・結婚・パートナーシップ
            </span>
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {flow.romance}
            </p>
          </div>

          {/* 健康 */}
          <div className="bg-emerald-50/30 border border-emerald-100/60 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2">
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> 健康・メンタル・休養
            </span>
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {flow.health}
            </p>
          </div>

          {/* 家族 */}
          <div className="bg-amber-50/30 border border-amber-100/60 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2">
            <span className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> 家族・親族・家庭環境
            </span>
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {flow.family}
            </p>
          </div>

          {/* お金 */}
          <div className="bg-yellow-50/30 border border-yellow-100/60 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2 md:col-span-2">
            <span className="text-xs font-bold text-yellow-800 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5" /> お金・資産・金運
            </span>
            <p className="text-zinc-700 text-xs sm:text-sm leading-relaxed">
              {flow.money}
            </p>
          </div>
        </div>

        {/* 開運アドバイス */}
        <div className="bg-zinc-900 text-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl flex items-start gap-2.5 sm:gap-3">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold text-amber-300 block mb-1">
              【{flow.label} の開運指針】
            </span>
            <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed">
              {flow.keyAdvice}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// 共通サブコンポーネント: 〇才〜〇才の人生サイクル（年代別タイムライン）
// ============================================================================
function LifeStagesSection({ stages, astrologyName }: { stages: AgePeriodLifeStage[]; astrologyName: string }) {
  return (
    <Card className="border-0 shadow-sm rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-zinc-100">
      <CardHeader className="bg-zinc-50/70 pb-3 sm:pb-4 pt-5 sm:pt-6 px-4 sm:px-6 md:px-8 border-b border-zinc-100">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] sm:text-xs font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-500" /> 年代別ライフサイクル
          </span>
          <span className="text-[11px] sm:text-xs text-zinc-500 bg-zinc-200/60 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
            過去の答え合わせと未来の道標
          </span>
        </div>
        <CardTitle className="text-base sm:text-lg md:text-xl font-medium text-zinc-800 mt-1" style={{ fontFamily: 'var(--font-noto-serif-jp), serif' }}>
          〇才〜〇才の人生（{astrologyName}で紐解く生涯のドラマ）
        </CardTitle>
        <CardDescription className="text-zinc-500 text-xs sm:text-sm">
          あなたのこれまでの軌跡と、これから訪れる最高の黄金期を照らし合わせます
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
        <div className="space-y-3 sm:space-y-4">
          {stages.map((stage, idx) => {
            const isCurrent = stage.timingType === 'current';
            const isPast = stage.timingType === 'past';

            return (
              <div 
                key={idx}
                className={`p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border transition-all ${
                  isCurrent 
                    ? 'bg-amber-50/60 border-amber-200/80 ring-2 ring-amber-400/20 shadow-xs' 
                    : isPast
                    ? 'bg-zinc-50/40 border-zinc-100'
                    : 'bg-white border-zinc-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5 sm:mb-3">
                  <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                    <span className={`text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full ${
                      isCurrent 
                        ? 'bg-amber-500 text-white shadow-2xs' 
                        : isPast
                        ? 'bg-zinc-200 text-zinc-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {stage.ageRange}
                    </span>
                    <h4 className="text-xs sm:text-sm md:text-base font-bold text-zinc-800">
                      {stage.stageTitle}
                    </h4>
                  </div>

                  <span className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-md self-start sm:self-auto ${
                    isCurrent 
                      ? 'bg-amber-100 text-amber-800' 
                      : isPast
                      ? 'bg-zinc-100 text-zinc-500'
                      : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {isCurrent ? '★ 現在のステージ（現在地）' : isPast ? '過去のステージ' : '未来のステージ'}
                  </span>
                </div>

                <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed mb-2.5 sm:mb-3 whitespace-pre-line">
                  {stage.description}
                </p>

                {/* 照らし合わせポイント */}
                <div className="bg-white/80 border border-zinc-200/60 p-2.5 sm:p-3 rounded-xl text-xs text-zinc-700 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">
                    {stage.checkPoint}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
