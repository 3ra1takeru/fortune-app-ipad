export interface AppraisalRecord {
  id: string;
  customerId: number;
  date: Date;
  content: string;
  summary?: string;
  postMessage?: string;
  partnerName?: string;
}

export interface CustomerConsultationInfo {
  familyStructure: string;   // 家族構成（前回から引き継ぎ）
  crushOrPartner: string;    // 好きな人・パートナー（前回から引き継ぎ）
  currentJob: string;        // 現在の仕事（前回から引き継ぎ）
  currentTroubles: string;   // 今回（現在）の悩み・相談内容
  previousTroubles?: string; // 前回までの悩み・相談内容（現在の悩みと分けて保持）
  hearingMemo?: string;      // ヒアリング質問への回答メモ
  address?: string;          // ご自宅の住所（吉方位マップ・神社検索・引っ越し方位の基準地）
  householdHeadName?: string;      // ご家族での引っ越し時のご主人（世帯主）のお名前
  householdHeadBirthdate?: string; // ご家族での引っ越し時のご主人（世帯主）の生年月日 (YYYY-MM-DD)
}

export interface Customer {
  id?: number;
  name: string;
  birthdate: string; // YYYY-MM-DD
  gender: string;
  notes?: string;
  records?: AppraisalRecord[];
  createdAt: string;
  updatedAt: string;
}

export const EMPTY_CONSULTATION_INFO: CustomerConsultationInfo = {
  familyStructure: '',
  crushOrPartner: '',
  currentJob: '',
  currentTroubles: '',
  previousTroubles: '',
  hearingMemo: '',
  address: '',
  householdHeadName: '',
  householdHeadBirthdate: '',
};

export function serializeCustomerNotes(info: CustomerConsultationInfo): string {
  const hasAny =
    info.familyStructure.trim() ||
    info.crushOrPartner.trim() ||
    info.currentJob.trim() ||
    info.currentTroubles.trim() ||
    (info.previousTroubles && info.previousTroubles.trim()) ||
    (info.hearingMemo && info.hearingMemo.trim()) ||
    (info.address && info.address.trim()) ||
    (info.householdHeadName && info.householdHeadName.trim()) ||
    (info.householdHeadBirthdate && info.householdHeadBirthdate.trim());
  if (!hasAny) return '';
  return JSON.stringify({
    familyStructure: info.familyStructure.trim(),
    crushOrPartner: info.crushOrPartner.trim(),
    currentJob: info.currentJob.trim(),
    currentTroubles: info.currentTroubles.trim(),
    previousTroubles: (info.previousTroubles || '').trim(),
    hearingMemo: (info.hearingMemo || '').trim(),
    address: (info.address || '').trim(),
    householdHeadName: (info.householdHeadName || '').trim(),
    householdHeadBirthdate: (info.householdHeadBirthdate || '').trim(),
  });
}

export function parseCustomerNotes(notes?: string | null): CustomerConsultationInfo {
  if (!notes || !notes.trim()) {
    return { ...EMPTY_CONSULTATION_INFO };
  }
  try {
    const parsed = JSON.parse(notes);
    if (parsed && typeof parsed === 'object') {
      return {
        familyStructure: typeof parsed.familyStructure === 'string' ? parsed.familyStructure : '',
        crushOrPartner: typeof parsed.crushOrPartner === 'string' ? parsed.crushOrPartner : '',
        currentJob: typeof parsed.currentJob === 'string' ? parsed.currentJob : '',
        currentTroubles: typeof parsed.currentTroubles === 'string' ? parsed.currentTroubles : '',
        previousTroubles: typeof parsed.previousTroubles === 'string' ? parsed.previousTroubles : '',
        hearingMemo: typeof parsed.hearingMemo === 'string' ? parsed.hearingMemo : '',
        address: typeof parsed.address === 'string' ? parsed.address : '',
        householdHeadName: typeof parsed.householdHeadName === 'string' ? parsed.householdHeadName : '',
        householdHeadBirthdate: typeof parsed.householdHeadBirthdate === 'string' ? parsed.householdHeadBirthdate : '',
      };
    }
  } catch {
    // JSONでない従来のメモ文字列の場合は前回の悩み欄へ格納
    return {
      ...EMPTY_CONSULTATION_INFO,
      previousTroubles: notes.trim(),
    };
  }
  return { ...EMPTY_CONSULTATION_INFO };
}

/**
 * 現在の悩み（currentTroubles）を前回の悩み（previousTroubles）へアーカイブし、
 * 今回の悩み入力欄を新しく入力できる状態に分けるヘルパー
 */
export function archiveCurrentTroubleToPrevious(
  info: CustomerConsultationInfo
): CustomerConsultationInfo {
  const cur = (info.currentTroubles || '').trim();
  const prev = (info.previousTroubles || '').trim();
  if (!cur) {
    return {
      ...info,
      previousTroubles: prev,
      currentTroubles: '',
    };
  }
  let nextPrev = prev;
  if (!prev) {
    nextPrev = cur;
  } else if (!prev.split('\n').map(s => s.trim()).includes(cur)) {
    nextPrev = `${cur}\n${prev}`;
  }
  return {
    ...info,
    previousTroubles: nextPrev,
    currentTroubles: '',
  };
}

/**
 * 既存顧客の呼び出し時に、「家族構成」「好きな人・パートナー」「現在の仕事」はそのまま引き継ぎ、
 * 前回保存されていた「悩み・相談内容」は「前回の悩み（previousTroubles）」に分けてセットする
 */
export function prepareConsultationForSession(notes?: string | null): CustomerConsultationInfo {
  const parsed = parseCustomerNotes(notes);
  return archiveCurrentTroubleToPrevious(parsed);
}

/**
 * 音声文字起こしテキストから「家族構成」「好きな人」「現在の仕事」「悩み」を自動抽出・振り分けする
 * 「鑑定の記録を開始」中の自然な会話（句読点がない連続音声を含む）に対応
 */
export function parseVoiceTranscriptToConsultation(
  transcript: string,
  base: CustomerConsultationInfo = EMPTY_CONSULTATION_INFO
): CustomerConsultationInfo {
  const cleaned = transcript.trim();
  if (!cleaned) return { ...base };

  // 音声認識では句読点が入らないことが多いため、文末表現（です・ます等）や話題転換キーワードの前で分割する
  const normalized = cleaned
    .replace(/(。|！|？|\n|\r|　|、それから|、また|、あと|、そして|。あと)/g, '｜')
    .replace(/(です|ます|でした|ました|ですね|ますね|ですよ|ますよ|なんです|います)(?=[^\s｜。、！？）」])/g, '$1｜')
    .replace(/(?=(?:家族構成は|家族は|家庭は|好きな人は|パートナーは|彼氏は|彼女は|お相手は|現在の仕事は|今の仕事は|お仕事は|仕事は|職業は|現在の悩みは|今の悩みは|悩みは|相談は|相談内容は|聞きたいことは|占ってほしいことは))/g, '｜');

  const rawSegments = normalized
    .split('｜')
    .map((s) => s.trim())
    .filter(Boolean);

  // 読点「、」で異なる話題が繋がっている場合も細分化
  const segments: string[] = [];
  for (const seg of rawSegments) {
    if (seg.length > 18 && seg.includes('、')) {
      const subParts = seg.split('、').map((p) => p.trim()).filter(Boolean);
      segments.push(...subParts);
    } else {
      segments.push(seg);
    }
  }

  const familyParts: string[] = [];
  const partnerParts: string[] = [];
  const jobParts: string[] = [];
  const troubleParts: string[] = [];

  // 占い師側の解説トーク（占術用語など）はクライアントの入力欄に混入しないよう除外
  const fortuneTellerExplanationRegex = /(九星気学|四柱推命|令翠学|本命星|月命星|日干|通変星|十二運|大運|年盤|バイオリズム|開運|吉方位|一白水星|二黒土星|三碧木星|四緑木星|五黄土星|六白金星|七赤金星|八白土星|九紫火星|向いている仕事は|適職は|相性の良い相手は|生まれ持った)/;
  // 単なる挨拶・相槌は除外
  const greetingRegex = /^(こんにちは|こんばんは|はじめまして|よろしくお願いします|お願いいたします|ありがとうございます|はい|ええ|そうですね|なるほど|わかりました)[。！!？?]*$/;

  const familyRegex = /(家族|夫|妻|旦那|主人|嫁|奥さん|子供|子ども|息子|娘|長男|次男|長女|次女|両親|父親|母親|お父さん|お母さん|父|母|兄弟|姉妹|兄|弟|姉|妹|一人暮らし|独身|同居|実家|既婚|バツイチ|シングルマザー|シングルファザー|シングル|離婚|結婚して|人暮らし|人家族|ペット)/;
  const partnerRegex = /(好きな人|彼氏|彼女|パートナー|恋人|片思い|片想い|気になっている人|気になる人|交際|付き合って|お付き合い|元彼|元カノ|婚約者|アプリで出会|出会い|募集中|意中の|好きな方|お相手)/;
  const jobRegex = /(仕事|職業|会社員|OL|事務|営業|看護師|医療|介護|福祉|保育|接客|販売|アパレル|飲食|カフェ|美容師|エステ|ネイリスト|エンジニア|IT|デザイナー|公務員|教員|教師|先生|講師|自営業|フリーランス|経営|社長|パート|アルバイト|バイト|派遣|専業主婦|主婦|休職|求職|無職|就活|勤務|働いて|職場|キャリア|独立|起業|副業)/;
  const troubleRegex = /(悩み|悩んで|相談|迷って|不安|心配|どうしたら|どうすれば|知りたい|うまくいか|ストレス|転職|退職|復縁|結婚できる|いつ結婚|相性|タイミング|人間関係|将来|お金|金銭|体調|健康|辛い|つらい|しんどい|モヤモヤ|苦しい|迷い|トラブル|喧嘩|ケンカ|冷めて|連絡が|見てほしい|占って|聞きたい)/;

  const cleanPhrase = (text: string, prefixPattern: RegExp) =>
    text
      .replace(/^(えっと|あの|実は|今は|現在|ちなみに|あと|それと)\s*/, '')
      .replace(prefixPattern, '')
      .replace(/(です|ます|しています|やっています|してます|やってます|います|おります)[。！!？?]*$/, '')
      .replace(/^[はがの、。\s]+|[、。\s]+$/g, '')
      .trim() || text.trim();

  for (const seg of segments) {
    if (greetingRegex.test(seg) || fortuneTellerExplanationRegex.test(seg)) {
      continue;
    }

    const isTrouble = troubleRegex.test(seg);
    const isFamily = familyRegex.test(seg) && !/(結婚できる|いつ結婚|結婚したい|結婚の時期)/.test(seg);
    const isPartner = partnerRegex.test(seg);
    const isJob = jobRegex.test(seg);

    if (isTrouble) {
      const cleanedTrouble = seg
        .replace(/^(現在の悩みは|今の悩みは|悩みは|相談は|相談内容は|聞きたいことは|占ってほしいことは)/, '')
        .replace(/^[はがの、。\s]+|[、。\s]+$/g, '')
        .trim();
      if (cleanedTrouble && !troubleParts.includes(cleanedTrouble)) {
        troubleParts.push(cleanedTrouble);
      }
    }

    if (isFamily && !/家族との関係に悩/.test(seg)) {
      const cleanedFamily = cleanPhrase(seg, /^(家族構成は|家族は|家庭は|うちは)/);
      if (cleanedFamily && !familyParts.includes(cleanedFamily)) {
        familyParts.push(cleanedFamily);
      }
    }

    if (isPartner && !/(結婚できるか|復縁できるか|どう思っているか)/.test(seg)) {
      const cleanedPartner = cleanPhrase(seg, /^(好きな人は|パートナーは|お相手は|恋人は|彼氏は|彼女は)/);
      if (cleanedPartner && !partnerParts.includes(cleanedPartner)) {
        partnerParts.push(cleanedPartner);
      }
    }

    if (isJob && !/(職場の人間関係|仕事を続けるか|転職するか|仕事を辞め)/.test(seg)) {
      const cleanedJob = cleanPhrase(seg, /^(現在の仕事は|今の仕事は|お仕事は|仕事は|職業は|普段は)/);
      if (cleanedJob && !jobParts.includes(cleanedJob)) {
        jobParts.push(cleanedJob);
      }
    }
  }

  return {
    familyStructure: familyParts.length > 0 ? familyParts.join('・') : base.familyStructure,
    crushOrPartner: partnerParts.length > 0 ? partnerParts.join('・') : base.crushOrPartner,
    currentJob: jobParts.length > 0 ? jobParts.join('・') : base.currentJob,
    currentTroubles: troubleParts.length > 0 ? troubleParts.join('。') : base.currentTroubles,
    previousTroubles: base.previousTroubles || '',
    hearingMemo: base.hearingMemo || '',
    address: base.address || '',
    householdHeadName: base.householdHeadName || '',
    householdHeadBirthdate: base.householdHeadBirthdate || '',
  };
}
