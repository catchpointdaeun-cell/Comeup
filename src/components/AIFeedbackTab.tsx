import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  GraduationCap,
  Copy,
  Check,
  FileSpreadsheet,
  BookOpen,
  Sparkles,
  Search,
  X,
  CheckCircle2,
  Building2,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import { GradeType, GradeRecord, AllGradesData } from '../types';
import { FIXED_STRUCTURE } from '../constants';
import { getAIFeedback } from '../services/aiService';
import {
  searchUniversities,
  isValidUniversity,
  getUniversityByName,
  POPULAR_UNIVERSITIES,
  UniversityInfo,
} from '../universities';

interface AIFeedbackTabProps {
  grade: GradeType;
  currentGradeData: GradeRecord;
  allGradesData?: AllGradesData;
  selectedDept: string;
  onDepartmentChange: (dept: string) => void;
  selectedUniversity?: string;
  onUniversityChange?: (univ: string) => void;
}

const POPULAR_DEPTS = [
  '컴퓨터공학과',
  '경영학과',
  '전자공학과',
  '의예과',
  '생명과학부',
  '기계공학과',
  '미디어커뮤니케이션학과',
  '행정학과',
  '화학생명공학과',
];

export const AIFeedbackTab: React.FC<AIFeedbackTabProps> = ({
  grade,
  currentGradeData,
  allGradesData,
  selectedDept,
  onDepartmentChange,
  selectedUniversity = '',
  onUniversityChange,
}) => {
  const [aiFeedbackText, setAiFeedbackText] = useState('');
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [copiedType, setCopiedType] = useState<'' | 'full' | 'summary'>('');
  const [analysisScope, setAnalysisScope] = useState<'current' | 'all'>('current');
  const [viewFilter, setViewFilter] = useState<'all' | 'summary'>('all');

  // University Autocomplete State
  const [univSearchQuery, setUnivSearchQuery] = useState('');
  const [isUnivDropdownOpen, setIsUnivDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUnivDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute university search results
  const universitySearchResults = useMemo(() => {
    if (!univSearchQuery.trim()) return [];
    return searchUniversities(univSearchQuery, 10);
  }, [univSearchQuery]);

  const selectedUnivInfo: UniversityInfo | undefined = useMemo(() => {
    if (!selectedUniversity) return undefined;
    return getUniversityByName(selectedUniversity);
  }, [selectedUniversity]);

  const handleSelectUniversity = (univ: UniversityInfo) => {
    if (onUniversityChange) {
      onUniversityChange(univ.name);
    }
    setUnivSearchQuery('');
    setIsUnivDropdownOpen(false);
  };

  const handleClearUniversity = () => {
    if (onUniversityChange) {
      onUniversityChange('');
    }
    setUnivSearchQuery('');
  };

  // Compute subjects based on chosen analysis scope
  const targetSubjects = useMemo(() => {
    if (analysisScope === 'all' && allGradesData) {
      const g1 = (allGradesData['1']?.subjects || []).map((s) => ({ ...s, gradePrefix: '1학년' }));
      const g2 = (allGradesData['2']?.subjects || []).map((s) => ({ ...s, gradePrefix: '2학년' }));
      const g3 = (allGradesData['3']?.subjects || []).map((s) => ({ ...s, gradePrefix: '3학년' }));
      return [...g1, ...g2, ...g3];
    }
    return (currentGradeData?.subjects || []).map((s) => ({
      ...s,
      gradePrefix: `${grade}학년`,
    }));
  }, [analysisScope, allGradesData, currentGradeData, grade]);

  const filledSubjectsCount = useMemo(() => {
    return targetSubjects.filter((s) => s.content && s.content.trim().length > 0).length;
  }, [targetSubjects]);

  // Extract Section 2 (세특 종합 분석 및 요약) from full report text
  const subjectSummarySection = useMemo(() => {
    if (!aiFeedbackText) return '';
    const matchStart = aiFeedbackText.match(
      /\[?2\.\s*교과\s*세부능력\s*및\s*특기사항[\s\S]*?(?=\n\[?3\.|\n───|\n\[?안내|$)/i
    );
    if (matchStart && matchStart[0]) {
      return matchStart[0].trim();
    }
    const fallback = aiFeedbackText.match(
      /(?:세부능력\s*및\s*특기사항|세특\s*전반적)[\s\S]*?(?=\n\[?3\.|\n───|$)/i
    );
    return fallback ? fallback[0].trim() : '';
  }, [aiFeedbackText]);

  const handleGenerateAIFeedback = async () => {
    if (!selectedDept.trim()) return;
    setIsGeneratingFeedback(true);
    setAiFeedbackText('');

    let fixedContent = '';
    let subjectContent = '';

    if (analysisScope === 'all' && allGradesData) {
      fixedContent = (['1', '2', '3'] as GradeType[])
        .map((g) => {
          const rec = allGradesData[g];
          const lines = Object.entries(rec?.fixed || {})
            .filter(([_, v]) => typeof v === 'string' && v.trim().length > 0)
            .map(([k, v]) => `  - ${FIXED_STRUCTURE[k]?.label || k}: ${v}`)
            .join('\n');
          return lines ? `[고등학교 ${g}학년 창체]:\n${lines}` : `[고등학교 ${g}학년 창체]: (미작성)`;
        })
        .join('\n\n');

      subjectContent = targetSubjects
        .map((s, idx) => {
          const text = s.content && s.content.trim().length > 0 ? s.content.trim() : '(내용 미작성)';
          return `[교과목 ${idx + 1} (${s.gradePrefix}) - ${s.name}]\n${text}`;
        })
        .join('\n\n');
    } else {
      fixedContent = Object.entries(currentGradeData.fixed || {})
        .map(([k, v]) => {
          const str = typeof v === 'string' ? v.trim() : '';
          return `${FIXED_STRUCTURE[k]?.label || k}: ${str ? str : '(미작성)'}`;
        })
        .join('\n');

      subjectContent =
        targetSubjects.length > 0
          ? targetSubjects
              .map((s, idx) => {
                const text = s.content && s.content.trim().length > 0 ? s.content.trim() : '(내용 미작성)';
                return `[교과목 ${idx + 1} - ${s.name}]\n${text}`;
              })
              .join('\n\n')
          : '(등록된 교과목 세특이 없습니다)';
    }

    const univLabel = selectedUniversity ? selectedUniversity : '목표 대학 미정 (전국 주요 대학 공통 기준)';
    const reportTitleText = selectedUniversity
      ? `"${selectedUniversity} ${selectedDept}" 진학을 위한 종합 진단 보고서`
      : `"${selectedDept}" 진학을 위한 종합 진단 보고서`;

    const totalTextToAnalyze = `
[분석 대상]: ${analysisScope === 'all' ? '고등학교 1~3학년 전체 세특 및 창체 누적 기록' : `고등학교 ${grade}학년 세특 및 창체 기록`}
[목표 대학교]: ${univLabel}
[목표 학과]: ${selectedDept}
[등록된 교과목 총수]: ${targetSubjects.length}개 과목 (작성 완료: ${filledSubjectsCount}개)

[창의적 체험활동 기록(자율/동아리/진로/봉사/종합의견)]:
${fixedContent || '(미작성)'}

[교과별 세부능력 및 특기사항(세특) 기록]:
${subjectContent || '(미작성)'}
`;

    const systemPrompt = `
당신은 대한민국 대입 학생부종합전형 수시 평가관 및 교육청 고교 진학 컨설턴트입니다.
학생의 학교생활기록부 작성 내용을 바탕으로, 목표 대학교('${univLabel}')와 목표 학과('${selectedDept}') 진학에 필요한 전공 적합성 및 대학 인재상 부합도, 그리고 작성된 교과 세부능력 및 특기사항(세특)의 전반적 심층 분석과 요약을 담은 공문서 형태의 정밀 컨설팅 보고서를 작성해 주십시오.

[작성 서식 및 머리말 필수 원칙]:
1. [머리말 고정 - 절대 변형 금지]:
   보고서의 첫머리는 오직 아래 두 줄로만 시작하십시오.
   수신: 귀하
   제목: ${reportTitleText}
   (주의: '일자:', '작성일:', '2024년 5월 28일' 같은 임의의 날짜나 '컨설턴트:', '발신:' 등의 허위 서식 머리말을 절대로 출력하지 마십시오.)

2. [이모티콘 및 특수 마크다운 전면 금지]: 일체의 이모지/이모티콘(🚨, 🎓, 💡, 📚, ✨, 🌟 등)을 절대 사용하지 마십시오.
3. [별표(*) 남발 금지]: 별표 기호(***, **)를 무분별하게 남발하지 마십시오. 번호(1., 2.)와 하이픈(-) 불릿을 사용하여 단정하고 신뢰도 높은 공문서 서식으로 작성하십시오.
4. [격식 있는 전문 학술 문체]: "~함.", "~로 사료됨.", "~을 권장함." 등 객관적이고 신뢰감 있는 문체를 유지하십시오.
5. [깊이 있는 전문성]: 누구나 짐작할 수 있는 뻔하고 피상적인 조언은 전면 배제하고, 대학교육협의회 및 입학사정관 기준에 입각하여 학생에게 실질적이고 구체적인 도움이 되도록 심층 분석하십시오.

[보고서 필수 구성 목차]:
[1. 목표 대학 및 학과 핵심 인재상 및 전공 적합성 정밀 진단]
- 목표 대학교(${selectedUniversity || '해당 대학교'})의 고유 건학이념 및 대학 인재상, 그리고 목표 학과(${selectedDept})의 주요 대학 공통 핵심 이수 역량(학업역량, 진로역량, 공동체역량) 구체적 제시
- 학생의 현재 학생부 기록(교과 세특 및 창체)에 드러난 개념과 탐구 내용을 바탕으로 한 인재상 부합도 심층 대조 평가
- 현재 전공 적합성 달성도 (백분율 % 및 종합 등급: 탁월/우수/보통/미흡)

[2. 교과 세부능력 및 특기사항(세특) 전반적 심층 분석 및 종합 요약]
- 가. 전 교과목 세특 핵심 탐구 요약 및 활동 매핑:
  * 학생이 기록한 모든 교과목(예: 국어, 수학, 영어, 탐구 등 작성된 모든 교과목)의 세특을 하나도 빠짐없이 검토하여, 각 과목별로 학생이 주도적으로 수행한 '핵심 탐구 주제', '학습·탐구한 전문 학술 개념', '수행평가/프로젝트/발표 산출물'을 명확하고 일목요연하게 핵심 요약 정리
  * 형식 예시:
    - [과목명]: 주요 탐구 주제 및 핵심 키워드, 결과물 요약 서술
- 나. 교과 간 학문적 연계 및 융합 탐구 역량 총평:
  * 단일 교과목에 머무르지 않고 여러 교과목(예: 수학적 모델링과 과학 탐구의 연계, 인문사회 문제에 대한 과학기술적 접근 등) 간 지식과 문제의식이 어떻게 유기적으로 확장·연결되었는지 연계성 심층 진단
  * 학생부종합전형의 핵심 지표인 '학업역량'(자기주도적 탐구력, 지적 호기심의 깊이, 문제해결 과정의 논리성) 총평
- 다. 목표 학과(${selectedDept}) 연계 핵심 교과 세특 집중 평가:
  * 목표 학과 진학 시 입학사정관이 가장 눈여겨보는 전공 핵심 교과의 탐구 수준, 개념의 난이도 및 차별성 평가
  * 단순 수업 참여 나열형 서술과 학생 주도 심화 탐구형 서술의 비중 및 강약점 진단

[3. 학교생활기록부 기재 금지 사항 및 유의점 검토]
- 교육부 훈령(공인어학성적, 교외 올림피아드/경시대회/공모전 수상 실적, 사외 자격증, 부모 사회경제적 지위 암시, 특정 대학명, 소논문 등) 위반 또는 주의 표현 여부 정밀 감사
- 발견 시: 해당 표현 지적 및 합법적인 교과 심화 탐구 서술로의 안전한 대체 가이드 제시
- 미발견 시: "교육부 학생부 기재 금지 규정에 위반되는 항목이 발견되지 않았습니다." 명시

[4. 영역별 핵심 강점 및 입학사정관 관점의 보완 권장사항]
- 핵심 강점: 단순 참여 나열이 아닌, 학생이 직접 원리를 파고든 구체적 우수 탐구 사례 분석 및 대입 평가에서의 학문적 가치 조명
- 보완 권장사항: 평이하고 일반적인 조언을 배제하고, 현재 기록에서 부족한 점(개념의 융합 부족, 단편적 지식 확인에 머무른 점 등)을 날카롭게 지적하며 경쟁력을 강화할 실질적 서술 보완 전략 제시

[5. 체계적 후속 심화 탐구 설계 및 학술 연계 추천 도서]
- 후속 심화 탐구 주제 제안 (체계적 3가지):
  * 각 주제별로 [탐구 주제명], [관련 고교 교과 개념(수학/과학/사회 등 연계)], [구체적 탐구 방법 및 연구 산출물 아이디어]를 구체적으로 가이드
- 학술 연계 추천 도서 (정밀 2권):
  * 목표 학과(${selectedDept})와 밀접하고 학생부 기록 가치가 높은 양서 2권 엄선
  * 각 도서별로 [도서명 및 저자], [도서 핵심 내용 및 추천 사유], [이 책을 읽고 학생부에 기록할 수 있는 후속 연계 탐구 가이드(독서 후 세특 확장법)] 상세 제시

[6. 맺음말]
본 컨설팅 보고서는 입력된 기록을 바탕으로 산출된 종합 분석 결과입니다. 분석에 지나치게 의존하기보다, 학생 본인의 주도적 탐구 열정을 바탕으로 생기부를 완성해 나가는 참고 자료로 활용하시기 바랍니다.
`;

    try {
      const rawResult = await getAIFeedback(totalTextToAnalyze, systemPrompt);
      const cleanResult = formatConsultingReport(rawResult, selectedUniversity, selectedDept);
      setAiFeedbackText(cleanResult || '결과를 받아오지 못했습니다.');
    } catch (e: any) {
      console.error('피드백 연동 실패:', e);
      const errMsg = e?.message || '';
      setAiFeedbackText(
        errMsg || '피드백 결과를 생성하지 못했습니다. 우측 상단 [설정]에서 API 연결 상태를 확인해 주세요.'
      );
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  const formatConsultingReport = (rawText: string, univ: string, dept: string): string => {
    if (!rawText) return '';

    const reportTitle = univ ? `${univ} ${dept}` : dept;
    const fixedHeader = `수신: 귀하\n제목: "${reportTitle}" 진학을 위한 종합 진단 보고서`;
    const fixedDisclaimer = `본 컨설팅 보고서는 입력된 기록을 바탕으로 산출된 종합 분석 결과입니다. 분석에 지나치게 의존하기보다, 학생 본인의 주도적 탐구 열정을 바탕으로 생기부를 완성해 나가는 참고 자료로 활용하시기 바랍니다.`;

    let content = rawText.trim();

    content = content
      .replace(/^(수신\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(발신\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(일자\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(작성일(자)?\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(날짜\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(컨설턴트\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^(제목\s*:\s*[^\n]+\n?)*/gi, '')
      .replace(/^수신:\s*귀하\s*/gi, '')
      .replace(/^제목:\s*["'][^"'\n]+["']\s*진학을\s*위한\s*(AI\s*)?진단\s*보고서\s*/gi, '')
      .trim();

    content = content
      .replace(/\[?\d+\.\s*맺음말\]?[\s\S]*$/i, '')
      .replace(/\[안내\s*사항\][\s\S]*$/i, '')
      .replace(/본\s*컨설팅\s*보고서는[\s\S]*$/i, '')
      .trim();

    return `${fixedHeader}\n\n${content}\n\n──────────────────────────────────────────────────\n[안내 사항]\n${fixedDisclaimer}`;
  };

  const handleCopyFeedback = (type: 'full' | 'summary') => {
    const textToCopy = type === 'summary' ? subjectSummarySection || aiFeedbackText : aiFeedbackText;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopiedType(type);
    setTimeout(() => setCopiedType(''), 2000);
  };

  return (
    <div className="space-y-6">
      {/* 1. 목표 대학교 및 목표 학과 설정 분리 카드 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card A: 목표 대학교 설정 (공식 인가 대학 검색) */}
        <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  목표 대학교 설정
                </h3>
              </div>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-200/80 dark:border-blue-900/50">
                공식 인가 대학 DB 연동
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              대한민국 공식 인가 대학(404개교) 중에서 목표 대학을 검색하여 선택하세요.
            </p>

            {/* Selected University Badge View or Search Input */}
            {selectedUniversity ? (
              <div className="p-3.5 rounded-xl border bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {selectedUniversity}
                      </span>
                      {selectedUnivInfo && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {selectedUnivInfo.region} · {selectedUnivInfo.type}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{selectedUnivInfo ? `${selectedUnivInfo.founding} · ${selectedUnivInfo.campus}` : '공식 등록 대학'}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearUniversity}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
                >
                  변경
                </button>
              </div>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <div className="relative">
                  <input
                    type="text"
                    value={univSearchQuery}
                    onChange={(e) => {
                      setUnivSearchQuery(e.target.value);
                      setIsUnivDropdownOpen(true);
                    }}
                    onFocus={() => setIsUnivDropdownOpen(true)}
                    placeholder="대학교명을 검색하세요 (예: 서울대, 고려대, 카이스트, 성대, ㅅㅇㄷ)"
                    className="w-full pl-9 pr-8 py-2.5 border rounded-lg font-medium text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:ring-blue-400/30"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  {univSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setUnivSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Autocomplete Dropdown List */}
                {isUnivDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 max-h-60 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-30 divide-y divide-slate-100 dark:divide-slate-800">
                    {universitySearchResults.length > 0 ? (
                      universitySearchResults.map((univ) => (
                        <button
                          key={`${univ.name}_${univ.campus}`}
                          type="button"
                          onClick={() => handleSelectUniversity(univ)}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div>
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                              {univ.name}
                            </span>
                            {univ.campus !== '본교' && (
                              <span className="text-[10px] text-slate-400 ml-1">({univ.campus})</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {univ.region}
                            </span>
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                              {univ.type}
                            </span>
                          </div>
                        </button>
                      ))
                    ) : univSearchQuery.trim() ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        <p className="font-semibold text-slate-600 dark:text-slate-300">일치하는 공식 대학교가 없습니다.</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          초성(ㅅㅇㄷ) 또는 축약어(연대, 카이스트)로 다시 검색해 보세요.
                        </p>
                      </div>
                    ) : (
                      <div className="p-3 text-center text-[11px] text-slate-400">
                        대학교 이름 또는 초성을 입력해 주세요.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Popular University Pills */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              빠른 선택 추천 대학:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_UNIVERSITIES.slice(0, 10).map((uName) => {
                const isSelected = selectedUniversity === uName;
                return (
                  <button
                    key={uName}
                    type="button"
                    onClick={() => {
                      if (onUniversityChange) {
                        onUniversityChange(uName);
                      }
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {uName.replace(/대학교$/, '대')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card B: 목표 학과 설정 */}
        <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  목표 학과 설정
                </h3>
              </div>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200/80 dark:border-indigo-900/50">
                전공 적합성 평가 기준
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              목표 대학에서 지망하는 학과 또는 학부명을 입력하세요.
            </p>

            <input
              type="text"
              value={selectedDept}
              onChange={(e) => onDepartmentChange(e.target.value)}
              placeholder="목표 학과명을 입력하세요 (예: 컴퓨터공학부, 경영학과, 의예과, 생명과학부)"
              className="w-full px-3.5 py-2.5 border rounded-lg font-medium text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:ring-indigo-400/30"
            />
          </div>

          {/* Popular Department Pills */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              자주 찾는 추천 전공:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_DEPTS.map((dept) => {
                const isSelected = selectedDept === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => onDepartmentChange(dept)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. 전공 적합성 및 세특 종합 분석 보고서 카드 */}
      <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {selectedUniversity ? `${selectedUniversity} · ` : ''}{selectedDept} 종합 진단 보고서
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {selectedUniversity ? `[${selectedUniversity}]의 인재상과 ` : ''}
              입력된 전 교과목 세특을 종합적으로 분석하고 핵심 요약본을 제공합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scope Toggle: Current Grade vs All Grades */}
            {allGradesData && (
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setAnalysisScope('current')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                    analysisScope === 'current'
                      ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  고{grade}학년 분석
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisScope('all')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                    analysisScope === 'all'
                      ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  1~3학년 전체 분석
                </button>
              </div>
            )}

            {aiFeedbackText && (
              <>
                {subjectSummarySection && (
                  <button
                    onClick={() => handleCopyFeedback('summary')}
                    className="flex items-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/60 transition-colors cursor-pointer shadow-2xs"
                    title="세특 종합 분석 및 요약 섹션만 복사합니다"
                  >
                    {copiedType === 'summary' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    )}
                    <span>{copiedType === 'summary' ? '요약 복사됨' : '세특 요약만 복사'}</span>
                  </button>
                )}

                <button
                  onClick={() => handleCopyFeedback('full')}
                  className="flex items-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 transition-colors cursor-pointer shadow-2xs"
                >
                  {copiedType === 'full' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'full' ? '전체 복사됨' : '보고서 전체 복사'}</span>
                </button>
              </>
            )}

            <button
              onClick={handleGenerateAIFeedback}
              disabled={isGeneratingFeedback || !selectedDept.trim()}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-40 shadow-xs cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{isGeneratingFeedback ? '보고서 작성 중...' : '컨설팅 보고서 생성'}</span>
            </button>
          </div>
        </div>

        {/* Analyzed Subjects Preview Bar */}
        <div className="mb-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-500" />
              분석 대상 교과목 세특 현황 ({filledSubjectsCount}/{targetSubjects.length}개 작성됨)
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              세특 내용이 구체적일수록 정밀한 전공 요약 보고서가 산출됩니다.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {targetSubjects.length > 0 ? (
              targetSubjects.map((s, idx) => {
                const len = s.content?.trim().length || 0;
                const isFilled = len > 0;
                return (
                  <span
                    key={`${s.id || idx}_${s.name}`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                      isFilled
                        ? 'bg-blue-50/80 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/50'
                        : 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800/80 dark:text-slate-500 dark:border-slate-700/60'
                    }`}
                  >
                    <span>{s.gradePrefix ? `[${s.gradePrefix}] ` : ''}{s.name}</span>
                    <span className="opacity-75 font-mono text-[10px]">({len}자)</span>
                  </span>
                );
              })
            ) : (
              <span className="text-xs text-slate-400 italic">등록된 교과목이 없습니다.</span>
            )}
          </div>
        </div>

        {/* View Mode Filter Tabs when Report Exists */}
        {aiFeedbackText && !isGeneratingFeedback && subjectSummarySection && (
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setViewFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              전체 보고서 보기
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('summary')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewFilter === 'summary'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>세특 종합 분석·요약 집중 보기</span>
            </button>
          </div>
        )}

        {isGeneratingFeedback ? (
          <div className="py-16 text-center text-xs font-medium text-slate-500 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 dark:border-slate-800 border-t-blue-600 dark:border-t-blue-400 animate-spin" />
            <div className="space-y-1">
              <p className="text-slate-800 dark:text-slate-200 font-bold text-sm">
                {selectedUniversity ? `[${selectedUniversity}] ` : ''}전공 적합성 및 세특 전체 기록을 심층 분석하고 있습니다...
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-[11px]">
                대학 인재상 부합도, 각 과목별 세특 요약, 교과 간 학문 연계성을 종합 검토 중입니다.
              </p>
            </div>
          </div>
        ) : aiFeedbackText ? (
          <div>
            {viewFilter === 'summary' && subjectSummarySection ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>[2. 교과 세부능력 및 특기사항(세특) 전반적 심층 분석 및 종합 요약] 발췌본</span>
                  </div>
                  <button
                    onClick={() => handleCopyFeedback('summary')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>이 섹션만 복사</span>
                  </button>
                </div>

                <div className="p-5 rounded-lg border text-xs leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-mono select-text">
                  {subjectSummarySection}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-lg border text-xs leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-mono select-text">
                {aiFeedbackText}
              </div>
            )}
          </div>
        ) : (
          <div className="py-14 text-center border border-dashed rounded-lg border-slate-200 dark:border-slate-800 text-slate-400 text-xs font-medium space-y-2 bg-slate-50/50 dark:bg-slate-950/50">
            <GraduationCap className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              목표 대학과 학과를 설정하고 '컨설팅 보고서 생성' 버튼을 클릭하세요.
            </p>
            <p className="text-slate-400 dark:text-slate-500 text-[11px] max-w-md mx-auto">
              공식 등록된 대학교의 인재상 대조와 함께, 전 과목 세특의 핵심 요약 및 융합 학업역량이 공문서 서식으로 생성됩니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
