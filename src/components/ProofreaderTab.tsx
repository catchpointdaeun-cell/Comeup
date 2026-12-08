import React, { useState, useMemo, useEffect } from 'react';
import {
  SpellCheck,
  Copy,
  Check,
  RotateCcw,
  ArrowRight,
  SplitSquareVertical,
  CheckCircle2,
  ListFilter,
  Layers,
  Save,
  Camera,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
} from 'lucide-react';
import { GradeRecord, FixedActivities, GradeType } from '../types';
import { FIXED_STRUCTURE } from '../constants';
import { computeWordDiff, DiffPart } from '../utils/diffUtils';
import { RecordOCRModal, OCRTargetInfo } from './RecordOCRModal';
import { getAIProofread } from '../services/aiService';
import {
  scanForbiddenContent,
  sanitizeForbiddenContent,
  ForbiddenScanResult,
} from '../utils/forbiddenContentRules';

export interface ProofreaderPreset {
  targetType: 'manual' | 'subject' | 'fixed' | 'all';
  targetId?: string;
  targetName?: string;
  initialText?: string;
}

interface ProofreaderTabProps {
  grade: GradeType;
  currentGradeData: GradeRecord;
  preset?: ProofreaderPreset | null;
  onApplyToRecord?: (targetType: 'subject' | 'fixed', targetId: string, text: string, targetName: string) => void;
}

export interface LengthAnalysis {
  isOverLimit: boolean;
  originalLength: number;
  correctedLength?: number;
  limit: number;
  message?: string;
}

interface ProofreadResponse {
  correctedText: string;
  lengthAnalysis?: LengthAnalysis;
  violationsFound?: Array<{
    type: string;
    original: string;
    replaced: string;
    reason: string;
  }>;
  spellingCorrections?: Array<{
    original: string;
    corrected: string;
    reason: string;
  }>;
  summaryComment?: string;
}

// 17대 교육부 학교생활기록부 기재요령 가이드라인
const GUIDELINES_17 = [
  { num: 1, title: '학교교육활동 중심 기록', desc: '학교교육활동 중심으로 기록하며 교사가 직접 관찰·평가한 내용 기반 작성 (사교육·외부활동 불가)' },
  { num: 2, title: '공인어학시험 및 인증시험 금지', desc: 'TOEIC, TOEFL, TEPS, HSK, JLPT 등 공인어학시험 및 인증시험 성적·명칭 일체 기재 불가' },
  { num: 3, title: '교내·외 대회 서술형 기재 금지', desc: '교내대회, 교외대회, 경시대회, 올림피아드, 공모전, 수상 실적 및 등수(1등, 2등 등), 상격(금상, 대상 등) 서술형 기재 불가' },
  { num: 4, title: '교외상 및 외부 실적 주의', desc: '학교 밖에서 취득한 외부 실적 및 교외 표창 등 서술 불가' },
  { num: 5, title: '논문·학회·도서 출간 실적 금지', desc: '소논문(R&E), 학술지 게재, KCI 등재, 학회 발표, 도서 출판/출간 사실 기재 불가 (주제 탐구 보고서로 순화)' },
  { num: 6, title: '특허·실용신안·상표·디자인 금지', desc: '특허, 실용신안, 상표, 디자인 등의 출원 및 등록 사실 기재 불가' },
  { num: 7, title: '해외 활동 실적 금지', desc: '해외 어학연수, 해외 봉사활동, 교환학생, 해외 캠프 등 해외 활동 실적 기재 불가' },
  { num: 8, title: '부모·친인척 사회경제적 배경 암시 금지', desc: '부모/친인척 직업(의사, 교수, 판검사, 대표 등), 직위, 직장명(연구실, 병원, 로펌 등) 암시 표현 금지' },
  { num: 9, title: '장학금 및 장학생 선발 사실 금지', desc: '장학금 수혜 및 장학생 선발 사실 기재 불가' },
  { num: 10, title: '특정 대학교명 연결 기재 금지', desc: '특정 대학명을 진학 또는 활동과 연결하여 기재 불가 (서울대, 연세대 등 대학명 및 특정 교수 실명 금지)' },
  { num: 11, title: '특정 기관·단체·기업·상호명 주의', desc: '국제기구(UN, UNESCO, WHO, UNICEF 등), 모의UN(MUN), 특정 기업체(삼성, 네이버 등), 사설 학원/강사 실명 기재 불가' },
  { num: 12, title: '자격증 서술형 항목 기재 금지', desc: '한국사능력검정, 한자급수, 테셋/매경, 컴퓨터활용능력 등 국가/민간 자격증 명칭 세특/창체 기재 불가' },
  { num: 13, title: '방과후학교 및 K-MOOC 기재 금지', desc: '세부능력 및 특기사항에 방과후학교, K-MOOC·MOOC·KOCW·Coursera 등 온라인 강좌 내용 기재 불가' },
  { num: 14, title: '문단 구분 번호 및 특수문자 지양', desc: '①, ②, ③, 1), 2), 3) 등 번호 구분 지양, 별표(★), 화살표(▶, →), 체크(✔) 등 장식용 특수기호 및 NEIS 불가 기호 금지' },
  { num: 15, title: '문자 표기 원칙(한글/아라비아 숫자 기본)', desc: '한글·아라비아 숫자 기본. 통용되는 영문 명사(AI, PPT, SNS 등), 고유명사 외 불필요한 영단어 남용 지양' },
  { num: 16, title: '명사형 어미 종결 원칙', desc: '\'~하였다\', \'~했습니다\' 대신 \'~함\', \'~보임\', \'~나타남\', \'~발휘함\'과 같은 명사형 종결 방식 사용' },
  { num: 17, title: '학교 안 교육활동 및 학생 행동·학습 특성 중심', desc: '외부 스펙보다 학교 안에서 수행한 교육활동 과정과 학생의 구체적 학습 특성을 기록' },
];

export const ProofreaderTab: React.FC<ProofreaderTabProps> = ({
  currentGradeData,
  preset,
  onApplyToRecord,
}) => {
  const [selectedSource, setSelectedSource] = useState<string>('manual');
  const [checkText, setCheckText] = useState('');
  const [originalSnapshot, setOriginalSnapshot] = useState('');
  const [correctedText, setCorrectedText] = useState('');
  const [proofreadData, setProofreadData] = useState<ProofreadResponse | null>(null);
  const [isCheckingSpell, setIsCheckingSpell] = useState(false);
  const [viewMode, setViewMode] = useState<'diff' | 'final' | 'details'>('diff');
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);
  const [savedToRecord, setSavedToRecord] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);

  // Real-time forbidden scan result
  const forbiddenScan: ForbiddenScanResult = useMemo(() => {
    return scanForbiddenContent(checkText);
  }, [checkText]);

  // OCR Modal State
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [ocrTarget, setOcrTarget] = useState<OCRTargetInfo | null>(null);

  const handleOpenProofreaderOCR = () => {
    let targetName = '직접 입력 텍스트';
    if (selectedSource.startsWith('subject_')) {
      const subId = selectedSource.replace('subject_', '');
      const sub = currentGradeData.subjects?.find((s) => s.id === subId);
      if (sub) targetName = `${sub.name} 세특`;
    } else if (selectedSource.startsWith('fixed_')) {
      const fixedKey = selectedSource.replace('fixed_', '');
      targetName = FIXED_STRUCTURE[fixedKey]?.label || fixedKey;
    }
    setOcrTarget({
      type: 'manual',
      name: targetName,
      currentContent: checkText,
    });
    setOcrModalOpen(true);
  };

  const handleApplyProofreaderOCRText = (
    _type: 'subject' | 'fixed' | 'manual' | 'global',
    _id: string,
    newText: string,
    mode: 'replace' | 'append'
  ) => {
    const finalVal =
      mode === 'append' && checkText.trim()
        ? `${checkText.trim()}\n\n${newText.trim()}`
        : newText.trim();
    setCheckText(finalVal);
    setProofreadData(null);
    setCorrectedText('');
  };

  // Synchronize preset if passed from outside (e.g. from RecordTab)
  useEffect(() => {
    if (preset) {
      if (preset.targetType === 'subject' && preset.targetId) {
        setSelectedSource(`subject_${preset.targetId}`);
        setCheckText(preset.initialText || '');
      } else if (preset.targetType === 'fixed' && preset.targetId) {
        setSelectedSource(`fixed_${preset.targetId}`);
        setCheckText(preset.initialText || '');
      } else if (preset.targetType === 'all') {
        setSelectedSource('all');
        setCheckText(preset.initialText || '');
      } else {
        setSelectedSource('manual');
        if (preset.initialText) setCheckText(preset.initialText);
      }
      setCorrectedText('');
      setProofreadData(null);
      setOriginalSnapshot('');
    }
  }, [preset]);

  // Handle dropdown source change
  const handleSourceChange = (sourceKey: string) => {
    setSelectedSource(sourceKey);
    setCorrectedText('');
    setProofreadData(null);
    setOriginalSnapshot('');

    if (sourceKey === 'manual') {
      return;
    }

    if (sourceKey === 'all') {
      const fixedActivities = currentGradeData.fixed || {};
      const activeSubjects = currentGradeData.subjects || [];
      let combined = '';
      Object.entries(fixedActivities).forEach(([key, val]) => {
        if (val) {
          const label = FIXED_STRUCTURE[key]?.label || key;
          combined += `[${label}]\n${val}\n\n`;
        }
      });
      activeSubjects.forEach((sub) => {
        if (sub.content) {
          combined += `[${sub.name} 세특]\n${sub.content}\n\n`;
        }
      });
      setCheckText(combined.trim());
      return;
    }

    if (sourceKey.startsWith('subject_')) {
      const subId = sourceKey.replace('subject_', '');
      const subject = currentGradeData.subjects?.find((s) => s.id === subId);
      setCheckText(subject?.content || '');
      return;
    }

    if (sourceKey.startsWith('fixed_')) {
      const fixedKey = sourceKey.replace('fixed_', '') as keyof FixedActivities;
      setCheckText(currentGradeData.fixed?.[fixedKey] || '');
      return;
    }
  };

  const isSpecificRecordSelected =
    selectedSource.startsWith('subject_') || selectedSource.startsWith('fixed_');

  const isMultiSectionMode =
    selectedSource === 'all' ||
    ((checkText.match(/\[[^\]]+\]/g) || []).length >= 2);

  // Compute visual diff between snapshot/original and correctedText
  const diffParts: DiffPart[] = useMemo(() => {
    const orig = originalSnapshot || checkText;
    if (!correctedText) return [];
    return computeWordDiff(orig, correctedText);
  }, [originalSnapshot, checkText, correctedText]);

  const handleCheckTextChange = (value: string) => {
    setCheckText(value);
    if (applied) setApplied(false);
    if (savedToRecord) setSavedToRecord(false);
  };

  // Quick Sanitize based on 17 Rules
  const handleQuickSanitize = () => {
    if (!checkText.trim()) return;
    const sanitized = sanitizeForbiddenContent(checkText);
    setCheckText(sanitized);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  // AI Deep Inspection & Rule-based Re-writing for High School Records
  const handleCheckSpellAndStyle = async () => {
    if (!checkText.trim()) return;
    setIsCheckingSpell(true);
    setOriginalSnapshot(checkText);
    setCorrectedText('');
    setProofreadData(null);
    setSavedToRecord(false);

    const isMulti =
      selectedSource === 'all' ||
      ((checkText.match(/\[[^\]]+\]/g) || []).length >= 2);

    const lengthRuleInstruction = isMulti
      ? `
[★ 핵심 원칙 1: 다중 과목/활동 종합 검수 모드 (전체 세특/창체 종합)]:
1. 현재 검수 대상은 여러 교과목 세특 및 창의적 체험활동이 모여 있는 [전체 종합 생기부]입니다.
2. ⚠️ [절대 주의] 전체 문서를 500자로 압축하거나 하나로 합쳐 요약하지 마십시오!
3. 각 섹션의 구분 태그(예: [자율활동], [진로활동], [공통국어 세특], [공통수학 세특] 등)와 문단 줄바꿈 구조를 100% 온전히 보존하십시오.
4. 각 섹션별로 교육부 17대 기재 금지 사항과 맞춤법 오류만 해당 단어 수준에서 정밀 교정하여 반환하십시오. 정상 문장은 글자 하나도 건드리지 마십시오.
5. lengthAnalysis에서 isOverLimit는 false로 설정하십시오.
`
      : `
[★ 핵심 원칙 1: 단일 과목/활동 500자 검사 및 핀포인트 교정 (CRITICAL)]:
1. 고등학교 세특 및 주요 창체 활동 1개 항목의 나이스(NEIS) 기재 한도는 통상 '공백 포함 500자(1,500 Byte)'입니다.
2. ⚠️ [수정 비교(Diff) 시각화 필수 조건]: 사용자는 오류가 발생한 특정 단어에만 정확히 빨간색 가로줄(취소선)이 그어지는 것을 기대합니다. 따라서 오류(기재금지어, 오탈자, 중복 어절)가 없는 정상 문장은 임의로 어순을 바꾸거나 재작성(패러프레이징)하지 마십시오!
3. 만약 원문 텍스트가 500자를 초과한 경우:
   - lengthAnalysis 객체에 isOverLimit: true, originalLength, limit: 500, message: "원문 분량이 500자를 초과(총 N자)했습니다."를 명시하십시오.
   - 단, 전체 문장을 뜯어고치지 말고, 오류 교정과 함께 불필요한 미사여구 및 중복 수식어만 최소한으로 덜어내어 500자 이내로 정제하십시오.
4. 원문이 500자 이내인 경우:
   - lengthAnalysis 객체에 isOverLimit: false로 표시하십시오.
`;

    const systemPrompt = `
당신은 대한민국 교육부 학교생활기록부(세특 및 창체) 기재요령 심의관이자 전문 교정 AI입니다.
학생이 입력한 고등학교 학생부 텍스트를 다음 [교육부 학교생활기록부 기재요령 17대 핵심 원칙]에 입각하여 한 글자도 빠짐없이 정밀 검수하고 교정하십시오.

${lengthRuleInstruction}

[★ 교육부 학교생활기록부 기재요령 17대 검출 및 교정 기준 (CRITICAL)]:
1. [학교 교육활동 중심 기록]: 학교 밖 사교육(학원, 과외, 인강 강사 등), 사설 캠프, 외부 활동 언급 금지 -> 정규 교육과정 내 자기주도적 학업 역량으로 전환.
2. [공인어학시험 및 인증시험 금지]: TOEIC, TOEFL, TEPS, HSK, JLPT, OPIc, G-TELP 등 공인어학시험 명칭 및 점수/급수/등급 기재 전면 금지 -> 교과 내 외국어 원서 독해 및 의사소통 역량으로 전환.
3. [교내·외 대회 및 수상실적 서술형 기재 금지]: 교내대회, 교외대회, 경시대회, 올림피아드(KMO, KOI 등), 공모전, 해커톤, 발명대회, 대회명, 수상실적, 등수(1등, 2등, 3등 등), 상격(대상, 금상, 은상 등) 일체 기재 불가 -> "수업 연계 프로젝트", "주제 심화 탐구 보고서"로 전환.
4. [교외상 및 외부 실적 배제]: 학교 밖에서 취득한 외부 실적 및 교외 표창 등 서술 불가 -> 교내 정규 과정 성과로 순화.
5. [논문, 학회, 도서 출간 관련 실적 금지]: 소논문(R&E), KCI 등재, 학술지 게재, 학회 발표, 도서 출판/출간 사실 기재 불가 -> "주제 탐구 보고서", "교과 심화 탐구 활동"으로 순화.
6. [특허·실용신안·상표·디자인 출원 및 등록 금지]: 특허, 실용신안, 상표, 디자인 출원/등록 사실 기재 불가 -> 창의적 아이디어 구안 및 프로토타입 제작 역량으로 기술.
7. [해외 활동 실적 금지]: 해외 어학연수, 해외 봉사활동, 교환학생, 해외 캠프, 국제 봉사활동 등 기재 불가 -> 교내 다문화 이해 및 세계 시민성 탐구로 순화.
8. [부모 및 친인척 사회경제적 배경 암시 금지]: 부모/친인척 직업(의사, 교수, 판사, 검사, 변호사, 공무원, 대표이사, CEO 등), 직위, 직장명(연구실, 병원, 로펌 등) 언급 금지 -> 전면 삭제 및 학생 본인의 순수 학문적 호기심으로 대체.
9. [장학금 및 장학생 선발 사실 금지]: 장학금 수혜, 장학생 선발 사실 기재 불가 -> 성실한 학업 태도 및 나눔과 배려 역량으로 서술.
10. [특정 대학교명 연결 기재 금지]: 서울대, 연세대, 고려대, 카이스트 등 특정 대학명 및 교수 실명 기재 불가 -> "전문 학술 자료 탐독", "대학 공개 강의 수강" 등으로 순화.
11. [특정 기관·단체·기업·상호명·강사명 주의 (국제기구 UN, WHO 등 포함)]:
    - UN, UNESCO, WHO, OECD, UNICEF, EU, WTO, IMF 등 국제기구 및 사설 NGO 단체명 기재 불가 -> "국제기구", "국제 보건 기구", "국제 교육 기구" 등 일반명사로 순화.
    - 모의UN(MUN, Model UN) -> "교내 모의 국제회의"로 순화.
    - 특정 대기업/상호명(삼성전자, 네이버, 카카오 등) -> "국내 대표 IT 기업", "글로벌 모빌리티 기업" 등 일반명사로 대체.
    - 사설 학원/인강 강사 실명(현우진, 배기범 등) -> 기재 불가.
12. [자격증 서술형 항목 기재 금지]: 한국사능력검정(한능검), 한자능력검정, TESAT, 매경TEST, 컴퓨터활용능력 등 자격증 명칭 및 취득 사실 세특/창체 기재 불가 -> 교과 실질 역량으로 전환.
13. [방과후학교 및 K-MOOC 온라인 강좌 기재 금지]: 세부능력 및 특기사항에 방과후학교, K-MOOC, MOOC, KOCW, Coursera 등 온라인 공개강좌 기재 불가 -> 정규 수업 심화 탐구로 순화.
14. [문단 구분용 번호 및 장식용 특수기호/NEIS 불가 기호 지양]:
    - ①, ②, ③, 1), 2), 3), 1. 2. 3. 등 문단 구분 번호 제거 및 자연스러운 문장 연결.
    - ★, ☆, ○, ●, ▣, ■, ◆, ◇, ▲, ▼, ▶, ▷, ◀, ◁, ♥, ♡, ♣, ♤, ※, ☎, ✉, ♨, ✈, ✔, ✖, ➕, ➖, ➗, ❓, ❗, 화살표(➔, ➜, ➝, →, ⇒) 등 NEIS 불가 특수문자 및 장식 기호 전면 삭제/치환.
15. [문자 표기 원칙 준수]: 기본 한글 및 아라비아 숫자 표기. 널리 통용되는 영문 약어(AI, PPT, SNS, DNA, RNA, PCR 등) 및 도서명/저자명 외 불필요한 영단어 남용 지양.
16. [명사형 어미 종결 원칙]: 서술형 문장은 '~하였다', '~했습니다' 대신 '~함', '~보임', '~나타남', '~발휘함', '~깨달음', '~평가됨' 등 명사형 어미로 통일 종결.
17. [학교 안 교육활동 및 학생 개별 행동·학습 특성 중심 서술]: 외부 스펙보다 학교 수업 내 구체적 탐구 과정과 성장을 서술.

[★ 원문 보존 및 핀포인트 최소 개입의 절대 원칙 (CRITICAL)]:
1. ⚠️ [수정 비교 Diff 시각화 원칙]:
   - 사용자는 수정 비교 화면에서 [오류가 있는 단어에만 정확히 빨간색 취소선]이 그어지는 것을 원합니다.
   - 예컨대 "고분자 전해질 전해질 연료전지"라는 문장이 있다면, 오직 중복된 "전해질 " 단어 하나만 삭제하여 "고분자 전해질 연료전지"로 교정해야 합니다. 앞뒤의 다른 정상 문맥이나 단어는 글자 하나도 변경해서는 안 됩니다.
   - 예컨대 "UN 산하 기구"라면 "UN"만 "국제기구"로 바꾸고 나머지 문장은 100% 글자 그대로 보존해야 합니다.
2. 위 17가지 기재금지 결격 사유 및 명백한 맞춤법/오탈자가 아닌 정상 문장은 100% 원문 글자, 띄어쓰기, 문장 구조를 그대로 보존하십시오.
3. 임의로 더 세련되게 바꾼다는 이유로 정상적인 문장을 패러프레이징(재작성)하거나 문맥을 바꾸지 마십시오.

반드시 유효한 JSON 형식으로만 응답하십시오:
{
  "correctedText": "결격 사유만 정확히 교정된 최종 완성본 텍스트 전문",
  "lengthAnalysis": {
    "isOverLimit": ${isMulti ? 'false' : 'true'},
    "originalLength": 500,
    "correctedLength": 490,
    "limit": ${isMulti ? '5000' : '500'},
    "message": "분량 분석 메시지"
  },
  "violationsFound": [
    {
      "type": "위반 항목(예: 국제기구 명칭(UN/WHO), 교외대회, 소논문, 부모 지위 암시, NEIS 특수문자, 명사형 어미 등)",
      "original": "원문 위반 단어/기호",
      "replaced": "교정된 안전한 표현",
      "reason": "교육부 17대 기재요령상 금지 사유"
    }
  ],
  "spellingCorrections": [
    {
      "original": "명백한 오탈자",
      "corrected": "교정된 표준어",
      "reason": "오탈자 사유"
    }
  ],
  "summaryComment": "17대 기재요령 적합성 및 세특 평가 요약 (1~2문장)"
}
`;

    try {
      const parsed = await getAIProofread(checkText, systemPrompt);
      if (parsed && parsed.correctedText) {
        setProofreadData(parsed as any);
        setCorrectedText(parsed.correctedText.trim());
      } else {
        setCorrectedText(checkText);
        setProofreadData({
          correctedText: checkText,
          summaryComment: '교정이 완료되었습니다.',
        });
      }
      setViewMode('diff');
    } catch (e: any) {
      console.error('교정 API 오류:', e);
      const errMsg = e?.message || '';
      setCorrectedText(
        errMsg.includes('VITE_GEMINI_API_KEY')
          ? `⚠️ ${errMsg}`
          : '⚠️ 교정 서비스 연결에 일시적인 지연이 발생했습니다. 잠시 후 다시 시도해 주세요.'
      );
      setProofreadData(null);
    } finally {
      setIsCheckingSpell(false);
    }
  };

  const handleApplyCorrectionToInput = () => {
    if (!correctedText) return;
    setCheckText(correctedText);
    setApplied(true);
    setTimeout(() => setApplied(false), 2500);
  };

  const handleCopyFinalText = () => {
    if (!correctedText) return;
    navigator.clipboard.writeText(correctedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Directly apply the corrected text to the actual subject / fixed record in state
  const handleApplyToActualRecord = () => {
    if (!correctedText || !onApplyToRecord) return;

    if (selectedSource.startsWith('subject_')) {
      const subId = selectedSource.replace('subject_', '');
      const sub = currentGradeData.subjects?.find((s) => s.id === subId);
      const targetName = sub ? `${sub.name} 세특` : '과목 세특';
      onApplyToRecord('subject', subId, correctedText, targetName);
      setSavedToRecord(true);
      setTimeout(() => setSavedToRecord(false), 3000);
    } else if (selectedSource.startsWith('fixed_')) {
      const fixedKey = selectedSource.replace('fixed_', '');
      const label = FIXED_STRUCTURE[fixedKey]?.label || fixedKey;
      onApplyToRecord('fixed', fixedKey, correctedText, label);
      setSavedToRecord(true);
      setTimeout(() => setSavedToRecord(false), 3000);
    }
  };

  return (
    <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs space-y-5">
      {/* Top Header & Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs">
            <SpellCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                교정기
              </h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">
                · 교육부 훈령 기준
              </span>
            </div>
          </div>
        </div>

        {/* Source Dropdown & Action Button */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 17 Guidelines Accordion Toggle */}
          <button
            onClick={() => setShowGuidelines(!showGuidelines)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-2xs"
          >
            <Info className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400" />
            <span>17대 검출 기준</span>
            {showGuidelines ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {/* Target Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <Layers className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400 shrink-0" />
            <select
              value={selectedSource}
              onChange={(e) => handleSourceChange(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 outline-none pr-1 py-1 cursor-pointer"
            >
              <option value="manual" className="dark:bg-slate-900">
                직접 입력한 텍스트
              </option>
              <option value="all" className="dark:bg-slate-900">
                전체 세특 & 기록장 일괄 가져오기
              </option>
              <optgroup label="── 교과 세부능력 및 특기사항 ──" className="dark:bg-slate-900">
                {currentGradeData.subjects?.map((sub) => (
                  <option key={sub.id} value={`subject_${sub.id}`}>
                    {sub.name} 세특 {sub.content ? '(작성됨)' : '(빈칸)'}
                  </option>
                ))}
              </optgroup>
              <optgroup label="── 창의적 체험활동 & 종합의견 ──" className="dark:bg-slate-900">
                {Object.entries(FIXED_STRUCTURE).map(([k, cfg]) => (
                  <option key={k} value={`fixed_${k}`}>
                    {cfg.label} {currentGradeData.fixed?.[k as keyof FixedActivities] ? '(작성됨)' : '(빈칸)'}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenProofreaderOCR}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-2xs"
              title="생기부 사진을 찍거나 올려서 텍스트를 바로 불러옵니다"
            >
              <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>사진 불러오기</span>
            </button>

            <button
              onClick={handleCheckSpellAndStyle}
              disabled={isCheckingSpell || !checkText.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-white shadow-xs cursor-pointer"
            >
              <SpellCheck className="w-3.5 h-3.5" />
              <span>{isCheckingSpell ? '17대 기준 정밀 분석 중...' : '교정 시작'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 17 Guidelines Expandable Panel */}
      {showGuidelines && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                교육부 학교생활기록부 기재요령 17대 핵심 검출 및 교정 가이드라인
              </h4>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              총 17개 항목 상시 검출
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {GUIDELINES_17.map((g) => (
              <div
                key={g.num}
                className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-0.5"
              >
                <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                  <span className="w-4 h-4 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] flex items-center justify-center font-mono tabular-nums shrink-0">
                    {g.num}
                  </span>
                  <span className="text-[11px] font-semibold truncate">{g.title}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight pl-5">
                  {g.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-time Forbidden Word Detection Bar */}
      {forbiddenScan.hasViolations && (
        <div className="p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 flex items-start justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-rose-800 dark:text-rose-200">
                  실시간 기재 금지/유의 사항 감지 ({forbiddenScan.items.length}건)
                </span>
                {Object.entries(forbiddenScan.categoryCounts).map(([cat, count]) => (
                  <span
                    key={cat}
                    className="text-[11px] font-semibold text-rose-700 dark:text-rose-300"
                  >
                    · {cat} ({count})
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">
                감지된 키워드:{' '}
                {forbiddenScan.items.map((it, idx) => (
                  <span key={idx} className="font-semibold underline mr-1.5">
                    "{it.word}"
                  </span>
                ))}
                ➔ 아래 [즉시 정제] 또는 [교정 시작]으로 순화할 수 있습니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickSanitize}
            className="shrink-0 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            title="감지된 UN, WHO, 특수기호, 소논문, 경시대회 등을 안전한 일반명사로 즉시 치환합니다"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            즉시 정제
          </button>
        </div>
      )}

      {/* Main Grid: Input and Result */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Original Input Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="proofread-input-textarea" className="block text-xs font-medium text-[#667085] dark:text-[#9CA3AF]">
              검사할 세특 원본 입력 / 불러온 내용
            </label>
            <span
              className={`text-xs font-mono tabular-nums ${
                !isMultiSectionMode && checkText.length > 500
                  ? 'text-rose-600 dark:text-rose-400 font-semibold'
                  : 'text-[#667085] dark:text-[#9CA3AF]'
              }`}
            >
              {checkText.length}자 (공백포함)
              {!isMultiSectionMode && checkText.length > 500 && ` (+${checkText.length - 500}자 초과)`}
              {isMultiSectionMode && ` · 전체 종합 검수`}
            </span>
          </div>
          <textarea
            id="proofread-input-textarea"
            value={checkText}
            onChange={(e) => handleCheckTextChange(e.target.value)}
            placeholder="검사할 세특 문장을 입력하거나 상단 드롭다운에서 과목을 선택하세요. 국제기구(UN, WHO), 공인어학, 교외대회, 소논문, 부모 배경, K-MOOC 등 교육부 17대 기재 금지 사항과 맞춤법을 정밀 교정합니다."
            aria-label="교정할 세특 원본 입력창"
            className={`w-full h-96 p-4 border rounded-md bg-white dark:bg-[#0B0F19] text-[#20242C] dark:text-[#F3F4F6] text-sm leading-[1.7] resize-none outline-none transition-colors ${
              !isMultiSectionMode && checkText.length > 500
                ? 'border-rose-400 dark:border-rose-800'
                : 'border-[#E4E7EC] dark:border-[#1F2937] focus:border-blue-500'
            }`}
          />
          {!isMultiSectionMode && checkText.length > 500 && (
            <div className="p-2.5 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                단일 항목 권장 분량(500자)을 초과했습니다 ({checkText.length}자).
              </span>
              <button
                type="button"
                onClick={handleCheckSpellAndStyle}
                disabled={isCheckingSpell}
                className="font-medium text-amber-700 dark:text-amber-300 underline hover:text-amber-900 shrink-0 cursor-pointer"
              >
                교정 시작 ➔
              </button>
            </div>
          )}
          {isMultiSectionMode && (
            <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-[#E4E7EC] dark:border-[#1F2937] text-xs text-[#667085] dark:text-[#9CA3AF]">
              전체 세특/창체 종합 검수 모드입니다 (각 과목별 구분을 보존하며 교정합니다).
            </div>
          )}
        </div>

        {/* Right: Inspection & Visual Diff Panel */}
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            {/* View Mode Tabs */}
            <div
              role="tablist"
              aria-label="결과 보기 모드"
              className="inline-flex p-0.5 border border-[#E4E7EC] dark:border-[#1F2937] rounded-md bg-white dark:bg-[#0B0F19]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'diff'}
                onClick={() => setViewMode('diff')}
                className={`px-3 py-1 rounded text-xs transition-colors flex items-center gap-1.5 ${
                  viewMode === 'diff'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-[#667085] dark:text-[#9CA3AF] hover:text-[#20242C] dark:hover:text-white font-medium'
                }`}
              >
                <SplitSquareVertical className="w-3.5 h-3.5" aria-hidden="true" />
                <span>수정 비교 (Diff)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'final'}
                onClick={() => setViewMode('final')}
                className={`px-3 py-1 rounded text-xs transition-colors flex items-center gap-1.5 ${
                  viewMode === 'final'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-[#667085] dark:text-[#9CA3AF] hover:text-[#20242C] dark:hover:text-white font-medium'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>최종 완성본</span>
                {correctedText && (
                  <span className="text-[10px] font-mono tabular-nums opacity-80">
                    ({correctedText.length}자)
                  </span>
                )}
              </button>
              {proofreadData?.violationsFound && proofreadData.violationsFound.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'details'}
                  onClick={() => setViewMode('details')}
                  className={`px-3 py-1 rounded text-xs transition-colors flex items-center gap-1.5 ${
                    viewMode === 'details'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-[#667085] dark:text-[#9CA3AF] hover:text-[#20242C] dark:hover:text-white font-medium'
                  }`}
                >
                  <ListFilter className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>교정 내역 ({proofreadData.violationsFound.length})</span>
                </button>
              )}
            </div>

            {/* Action Buttons */}
            {correctedText && (
              <div className="flex items-center gap-2">
                {isSpecificRecordSelected && onApplyToRecord && (
                  <button
                    type="button"
                    onClick={handleApplyToActualRecord}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                    title="해당 과목 세특 기록장에 교정 내용을 즉시 저장합니다"
                  >
                    {savedToRecord ? <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" /> : <Save className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{savedToRecord ? '세특 반영 완료!' : '세특 기록장에 즉시 반영'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleApplyCorrectionToInput}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E4E7EC] dark:border-[#1F2937] text-[#20242C] dark:text-slate-200 bg-white dark:bg-[#151d30] hover:bg-slate-50 transition-colors"
                  title="교정된 내용을 왼쪽 원본 입력창에 덮어씁니다"
                >
                  {applied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <RotateCcw className="w-3.5 h-3.5 text-[#667085]" aria-hidden="true" />}
                  <span>{applied ? '적용 완료' : '원본창에 적용'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyFinalText}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E4E7EC] dark:border-[#1F2937] text-[#20242C] dark:text-slate-200 bg-white dark:bg-[#151d30] hover:bg-slate-50 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 text-[#667085]" aria-hidden="true" />}
                  <span>{copied ? '복사됨' : '복사'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Banner 1: Single item 500-char Over Limit Notification */}
          {correctedText && !isMultiSectionMode && (originalSnapshot.length > 500 || proofreadData?.lengthAnalysis?.isOverLimit) && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 animate-in fade-in duration-200">
              <div className="w-7 h-7 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs text-amber-900 dark:text-amber-200">
                    500자 초과 감지 및 NEIS 권장 분량 압축 완료
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-amber-700 dark:text-amber-300">
                    · 원문 {originalSnapshot.length}자 ➔ 교정본 {correctedText.length}자
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium leading-relaxed">
                  {proofreadData?.lengthAnalysis?.message ||
                    `원문 분량이 500자를 초과(총 ${originalSnapshot.length}자)하여, 학생의 주요 탐구 과정과 성과를 보존하면서 500자 이내(${correctedText.length}자)로 정밀 교정했습니다.`}
                </p>
              </div>
            </div>
          )}

          {/* Banner 2: Whole Record Multi-section Done Notification */}
          {correctedText && isMultiSectionMode && (
            <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-slate-800/80 border border-blue-200/70 dark:border-slate-700 flex items-start gap-3 animate-in fade-in duration-200">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                    전체 세특 & 기록장 일괄 종합 교정 완료
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    · 총 {correctedText.length}자 (과목/창체 단락 보존)
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                  모든 교과목 및 창의적 체험활동 항목의 단락 구분을 온전히 유지한 채, 기재 금지 사항과 오탈자를 종합 점검·교정했습니다.
                </p>
              </div>
            </div>
          )}

          {/* Result Content Box */}
          <div className="h-96 p-4 border rounded-2xl bg-slate-50/70 dark:bg-[#121316] border-slate-200/80 dark:border-[#2d303b] overflow-y-auto">
            {isCheckingSpell ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs font-bold text-slate-400 gap-3">
                <div className="w-8 h-8 rounded-full border-3 border-amber-500/20 border-t-amber-500 animate-spin" />
                <div className="space-y-1">
                  <p className="text-slate-700 dark:text-slate-300 font-bold">
                    교육부 세특 기재 금지 지침 및 맞춤법을 정밀 교정 중입니다...
                  </p>
                  <p className="text-[10px] text-slate-400 font-normal">
                    (NEIS 특수문자 제거, 부모 지위 암시 순화, 소논문 대체, 공인어학/교외대회 삭제)
                  </p>
                </div>
              </div>
            ) : !correctedText ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 p-6">
                <SpellCheck className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  '교정 시작' 버튼을 누르면 수정 사항이 시각적으로 표시됩니다.
                </p>
                <div className="text-[11px] text-slate-400 space-y-1 mt-2">
                  <p>
                    <span className="line-through text-rose-500/80 bg-rose-50 dark:bg-rose-950/40 px-1 rounded mr-1">
                      삭제된 원본 표현
                    </span>
                    에는 가로줄이 그어집니다.
                  </p>
                  <p>
                    <span className="text-sky-500 font-bold bg-sky-50 dark:bg-sky-950/50 px-1 rounded">
                      교정된 안전한 문장
                    </span>
                    은 하늘색 글자로 강조됩니다.
                  </p>
                </div>
              </div>
            ) : viewMode === 'diff' ? (
              /* Visual Diff View: Strikethrough for removed, Sky blue for added */
              <div className="text-xs leading-relaxed font-medium space-y-3">
                <div className="flex items-center justify-between text-[10px] pb-2 border-b border-slate-200/60 dark:border-slate-800 text-slate-500 font-bold">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded bg-rose-200 dark:bg-rose-900 border border-rose-300 inline-block" />
                      <span className="line-through text-rose-500">가로줄</span>: 금지어/특수문자/오류 삭제
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded bg-sky-200 dark:bg-sky-900 border border-sky-300 inline-block" />
                      <span className="text-sky-500 font-bold">하늘색</span>: 안전한 교정 내용
                    </span>
                  </div>
                  {(!proofreadData?.violationsFound || proofreadData.violationsFound.length === 0) &&
                    (!proofreadData?.spellingCorrections || proofreadData.spellingCorrections.length === 0) && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        결격 사유 없음 (원문 100% 보존)
                      </span>
                    )}
                </div>

                <div className="whitespace-pre-wrap select-text">
                  {diffParts.map((part, index) => {
                    if (part.type === 'removed') {
                      return (
                        <span
                          key={index}
                          className="line-through decoration-rose-500 decoration-2 text-rose-600 dark:text-rose-400 bg-rose-100/70 dark:bg-rose-950/60 px-1 py-0.5 rounded mx-0.5 font-semibold"
                          title="삭제/교정된 기존 내용"
                        >
                          {part.value}
                        </span>
                      );
                    }
                    if (part.type === 'added') {
                      return (
                        <span
                          key={index}
                          className="text-sky-600 dark:text-sky-400 font-bold bg-sky-100/70 dark:bg-sky-950/60 px-1 py-0.5 rounded mx-0.5 shadow-xs"
                          title="새롭게 추가/수정된 내용"
                        >
                          {part.value}
                        </span>
                      );
                    }
                    return (
                      <span key={index} className="text-slate-800 dark:text-slate-200">
                        {part.value}
                      </span>
                    );
                  })}
                </div>

                {proofreadData?.summaryComment && (
                  <div className="mt-4 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                    <span className="font-bold text-slate-800 dark:text-slate-100">💡 교정 총평: </span>
                    {proofreadData.summaryComment}
                  </div>
                )}
              </div>
            ) : viewMode === 'final' ? (
              /* Clean Final Text View */
              <div className="space-y-3">
                <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pb-2 border-b border-slate-200/60 dark:border-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  생기부 세특 기재 규정에 부합하는 100% 정제된 최종 완성본
                </div>
                <div className="text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200 font-medium select-text">
                  {correctedText}
                </div>
              </div>
            ) : (
              /* Detailed Violations Breakdown */
              <div className="space-y-2.5">
                <div className="text-[10px] font-bold text-slate-500 pb-1 border-b border-slate-200/60 dark:border-slate-800">
                  발견된 세특 기재 금지 및 맞춤법 수정 항목 목록
                </div>
                {proofreadData?.violationsFound?.map((v, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/50 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-extrabold text-[10px]">
                        {v.type}
                      </span>
                      <span className="line-through text-rose-500 text-[11px] font-bold">
                        "{v.original}"
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span className="text-sky-600 dark:text-sky-400 text-[11px] font-bold">
                        "{v.replaced}"
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      <strong>사유:</strong> {v.reason}
                    </p>
                  </div>
                ))}
                {proofreadData?.spellingCorrections?.map((s, i) => (
                  <div
                    key={`s_${i}`}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
                        맞춤법/문체
                      </span>
                      <span className="line-through text-slate-400 text-[11px]">
                        "{s.original}"
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span className="text-slate-800 dark:text-slate-100 text-[11px] font-bold">
                        "{s.corrected}"
                      </span>
                    </div>
                    {s.reason && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {s.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Student Record Photo OCR Modal */}
      <RecordOCRModal
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        target={ocrTarget}
        onApplyText={handleApplyProofreaderOCRText}
      />
    </div>
  );
};
