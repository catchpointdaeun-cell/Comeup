// 교육부 학교생활기록부 기재요령(17대 핵심 원칙)에 따른 기재 금지/유의 사항 정밀 검출 룰셋 및 유틸리티

export type ForbiddenCategory =
  | '공인어학시험 및 어학성적'
  | '교내·외 대회 및 수상실적'
  | '논문·학회·도서출판 실적'
  | '특허·실용신안·상표·디자인'
  | '해외 활동(어학연수·봉사 등)'
  | '부모(친인척) 사회경제적 배경 암시'
  | '장학금 및 장학생 선발 사실'
  | '특정 대학교명 및 교수 연계'
  | '국제기구·기관·기업체 상호명'
  | '자격증 및 인증시험'
  | '방과후학교 및 K-MOOC 온라인강좌'
  | '문단 구분 번호 및 장식용 특수기호'
  | '서술형 종결 어미(명사형 어미 미준수)'
  | '사교육 기관 및 사설 강사 언급'
  | 'NEIS 입력 불가 특수문자';

export interface ForbiddenItem {
  id: string;
  category: ForbiddenCategory;
  severity: 'critical' | 'warning';
  word: string;
  context: string;
  reason: string;
  suggestion: string;
}

export interface ForbiddenScanResult {
  hasViolations: boolean;
  criticalCount: number;
  warningCount: number;
  items: ForbiddenItem[];
  categoryCounts: Record<string, number>;
}

// 1. 공인어학시험 및 어학성적 (지침 2번)
const LANGUAGE_TEST_RULES = [
  {
    regex: /\b(TOEIC|TOEFL|TEPS|TESL|TOSEL|G-TELP|GTELP|FLEX|OPIc|OPIC|PELT|IELTS|HSK|JLPT|JPT|DELE|DELF|DALF|ZD|TORFL|BCT|CPT|SNULT)\b/i,
    name: '공인어학시험 영문 명칭/약칭',
    reason: 'TOEIC, TOEFL, TEPS, HSK, JLPT 등 공인어학시험 명칭 및 성적은 학생부 기재가 전면 금지되어 있습니다 (지침 2번).',
    suggestion: '외국어 시험 명칭을 삭제하고 정규 수업 중 "외국어 원서 강독 및 번역 역량", "원어민 의사소통 태도" 등으로 순화 기술하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(토익|토플|텝스|오픽|지텔프|플렉스|토셀|신HSK|신\s*HSK|한어수평고시|델프|달프|토르플|스널트)/g,
    name: '공인어학시험 한글 명칭',
    reason: '토익, 토플, 텝스 등 공인어학성적 명칭 및 점수는 기재 불가 항목입니다 (지침 2번).',
    suggestion: '어학시험 명칭을 삭제하고 교과 수업 내 독해력 및 어휘력 성장 과정 위주로 기술하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(\d{2,4}점\s*(획득|취득|달성|기록)|(1|2|3|4|5|6)급\s*(합격|취득|달성)|(AL|IH|IM|IL|NH)\s*등급)/g,
    name: '공인 시험 점수/급수 표현',
    reason: '공인 시험 점수, 급수, 등급 취득 사실은 생기부에 기재할 수 없습니다 (지침 2번).',
    suggestion: '점수나 급수 대신 수업 과정에서의 학업적 탐구와 심화 성과로 기술하세요.',
    severity: 'critical' as const,
  },
];

// 2. 교내·외 대회 및 수상실적 (지침 3, 4번)
const COMPETITION_RULES = [
  {
    regex: /(한국수학올림피아드|KMO|한국물리올림피아드|KPO|한국화학올림피아드|KCO|한국생물올림피아드|KBO|한국지구과학올림피아드|KESO|한국천문올림피아드|KAO|정보올림피아드|KOI|국제수학올림피아드|IMO|국제물리올림피아드|IPhO|국제화학올림피아드|IChO|국제생물올림피아드|IBO|국제정보올림피아드|IOI)/gi,
    name: '국내외 올림피아드 명칭',
    reason: '수학·과학·정보 올림피아드 등 대회 참가 사실 및 실적은 학생부 기재 금지 0순위 항목입니다 (지침 3, 4번).',
    suggestion: '올림피아드 명칭을 삭제하고, 해당 영역의 자율 심화 탐구 보고서나 수학·과학적 개념 탐구 과정으로 대체하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(올림피아드|경시대회|경진대회|공모전|해커톤|발명대회|과학전람회|글짓기대회|독후감대회|말하기대회|영어말하기대회|수학경시대회|과학경시대회|전국대회|교외대회|교내대회|교내상|교외상)/g,
    name: '교내·외 대회 및 공모전 명칭',
    reason: '교내·외 대회와 관련된 일체의 명칭, 참가 사실 및 교외상 실적은 일반 서술형 항목(세특/창체)에 기재할 수 없습니다 (지침 3, 4번).',
    suggestion: '대회 명칭 대신 "수업 연계 프로젝트", "주제 심화 탐구 활동", "학술 탐구 보고서 작성" 등의 교과 역량 중심 표현으로 변경하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(대상|금상|은상|동상|장려상|최우수상|우수상|특별상|입상함?|수상함?|1위|2위|3위|1등|2등|3등|메달을?\s*획득|표창을?\s*받)/g,
    name: '대회 수상 실적 및 등수 표현',
    reason: '대회 수상, 등수, 상격(금상, 은상 등) 표현은 학생부 세특/창체에 기록할 수 없습니다 (지침 3, 4번).',
    suggestion: '수상 결과 대신 "탐구 결과물을 학급에 공유하고 피드백을 수용하여 보완함"과 같이 학습 과정 위주로 서술하세요.',
    severity: 'critical' as const,
  },
];

// 3. 논문, 학회, 도서 출간 관련 실적 (지침 5번)
const PAPER_AND_PATENT_RULES = [
  {
    regex: /(소논문|R&E\s*보고서|R&E\s*활동|KCI\s*등재|학술지\s*게재|학회\s*(발표|참가|논문)|논문\s*투고|논문을?\s*(발표|작성|게재|투고)|도서\s*(출간|출판)|책을?\s*(출간|출판)|ISBN\s*등록)/gi,
    name: '논문/학회/도서 출간 실적',
    reason: '소논문(R&E), 학술지 게재, 학회 발표, 도서 출판 사실 등은 대입 공정성 강화 방안에 따라 기재가 전면 금지됩니다 (지침 5번).',
    suggestion: '"소논문" 대신 "주제 탐구 보고서", "교과 심화 탐구 보고서"로 표현하고 연구 역량 중심으로 서술하세요.',
    severity: 'critical' as const,
  },
];

// 4. 특허·실용신안·상표·디자인 출원 및 등록 (지침 6번)
const PATENT_RULES = [
  {
    regex: /(특허\s*(출원|등록|취득)|실용신안\s*(출원|등록)|상표\s*(출원|등록)|디자인\s*(출원|등록)|지식재산권\s*(취득|등록))/gi,
    name: '특허 및 지식재산권 출원/등록',
    reason: '특허, 실용신안, 상표, 디자인 등의 출원 및 등록 사실은 기재할 수 없습니다 (지침 6번).',
    suggestion: '특허/상표 등록 사실을 삭제하고 "창의적인 아이디어를 구안하여 문제 해결 프로토타입을 제작함"과 같이 역량 중심으로 서술하세요.',
    severity: 'critical' as const,
  },
];

// 5. 해외 어학연수, 해외 봉사활동 등 해외 활동 (지침 7번)
const OVERSEAS_ACTIVITY_RULES = [
  {
    regex: /(해외\s*(어학\s*연수|봉사\s*활동|캠프|인턴십|탐방|체험학습)|교환학생\s*(프로그램|활동)|국제\s*봉사단|해외\s*체류)/g,
    name: '해외 어학연수 및 해외 활동 실적',
    reason: '해외 어학연수, 해외 봉사활동, 해외 캠프 등 해외 활동 실적은 학생부에 기재할 수 없습니다 (지침 7번).',
    suggestion: '해외 활동 사실을 삭제하고 국내 학교 정규 교육과정 내에서 수행한 다문화 이해 및 세계 시민성 탐구 활동으로 변경하세요.',
    severity: 'critical' as const,
  },
];

// 6. 부모 및 친인척의 사회경제적 배경 암시 (지침 8번)
const SOCIOECONOMIC_STATUS_RULES = [
  {
    regex: /(부모님(의|\s*이)?\s*(직장|회사|연구실|병원|로펌|교수실|사업체)|아버지(의|\s*가)?\s*(회사|연구실|병원|로펌|사무실)|어머니(의|\s*가)?\s*(회사|연구실|병원|로펌|사무실)|삼촌(의|\s*이)?\s*(연구실|대학교|회사))/g,
    name: '부모/친인척 직장 및 시설 접근 표현',
    reason: '부모나 친인척의 직장, 연구실, 병원 등을 활용한 활동 기술은 부모 배경 암시로 엄격히 금지됩니다 (지침 8번).',
    suggestion: '"학교 과학실에서 진행한 실험", "공공 학술 데이터베이스를 활용한 문헌 조사" 등으로 교내 주도적 활동으로 수정하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(의사인\s*(아버지|어머니|부모님|삼촌)|교수인\s*(아버지|어머니|부모님|삼촌)|판사인\s*(아버지|어머니|부모님)|검사인\s*(아버지|어머니|부모님)|변호사인\s*(아버지|어머니|부모님)|대표이사인\s*(아버지|어머니|부모님)|CEO인\s*(아버지|어머니|부모님)|국회의원인\s*(아버지|어머니|부모님)|장관인\s*(아버지|어머니|부모님)|공무원인\s*(아버지|어머니|부모님))/g,
    name: '부모/친인척 고위 직업 및 지위 직접 명시',
    reason: '부모 및 친인척의 직업, 직위, 직장명 등 사회·경제적 지위를 암시하는 모든 표현은 학생부 기재 금지 위반입니다 (지침 8번).',
    suggestion: '부모의 직업 관련 표현을 완전히 삭제하고, 학생 본인이 진로 탐색을 결심하게 된 계기(독서, 수업 등)로 대체하세요.',
    severity: 'critical' as const,
  },
];

// 7. 장학금이나 장학생 선발 사실 (지침 9번)
const SCHOLARSHIP_RULES = [
  {
    regex: /(장학금을?\s*(수혜|받|수령|지급받|취득)|장학생으로?\s*(선발|선정|위촉)|외부\s*장학재단|장학증서)/g,
    name: '장학금 및 장학생 선발 사실',
    reason: '장학금 수혜 및 장학생 선발 사실은 학생부에 기재할 수 없습니다 (지침 9번).',
    suggestion: '장학금/장학생 사실을 삭제하고 성실한 학업 태도 및 타인에 대한 나눔과 배려 역량으로 서술하세요.',
    severity: 'critical' as const,
  },
];

// 8. 특정 대학교명 및 교수 연계 (지침 10번)
const UNIVERSITY_AND_ACADEMY_RULES = [
  {
    regex: /(서울대|연세대|고려대|카이스트|KAIST|포스텍|POSTECH|성균관대|서강대|한양대|중앙대|경희대|한국외대|서울시립대|이화여대|건국대|동국대|홍익대|하버드|MIT|스탠퍼드|옥스퍼드|캠브리지)\s*(진학|목표|교수|연구실|캠퍼스|특강|탐방|실험실|교수님)/gi,
    name: '특정 대학명 및 교수명 연계 표현',
    reason: '특정 대학교명을 진학 목표나 활동과 연결하여 기재해서는 안 되며, 특정 교수 실명 기재도 금지됩니다 (지침 10번).',
    suggestion: '"대학 공개 강의 수강", "전문 학술 자료 탐독", "전문가 인터뷰" 등 기관명을 특정하지 않는 객관적 표현으로 순화하세요.',
    severity: 'warning' as const,
  },
];

// 9. 국제기구, 특정 기관·단체·기업·상호명·강사명 (지침 11번 - UN, WHO, 삼성, 강사 실명 등)
const INTERNATIONAL_AND_EXTERNAL_ORG_RULES = [
  {
    regex: /\b(UN|UNESCO|WHO|OECD|UNICEF|EU|WTO|IMF|ILO|IPCC|UNEP|UNHCR|FAO|WFP|IAEA|ICAO|IMO|ITU|UNDP|UNFCCC|MUN)\b/g,
    name: '국제기구 영문 약칭/명칭 (UN, WHO 등)',
    reason: 'UN, UNESCO, WHO, OECD, UNICEF, EU 등 국제기구 및 교외 기관 명칭은 교육부 훈령상 학생부 기재가 금지되어 있습니다 (지침 11번).',
    suggestion: '"UN"은 "국제기구", "WHO"는 "국제 보건 기구", "UNESCO"는 "국제 교육·문화 기구", "MUN"은 "교내 모의 국제회의" 등 일반명사로 순화 기술하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(유엔|국제연합|유네스코|세계보건기구|유니세프|유럽연합|세계무역기구|국제통화기금|국제노동기구|유엔환경계획|유엔난민기구|국제원자력기구|국제사면위원회|앰네스티|그린피스|월드비전|굿네이버스)/g,
    name: '국제기구 및 사설 NGO 한글 명칭',
    reason: '유엔, 유네스코, 세계보건기구 등 국제기구 및 사설 NGO 단체 명칭은 학생부에 직접 기재할 수 없습니다 (지침 11번).',
    suggestion: '특정 기구명을 삭제하고 "국제기구", "국제 보건 전문 기구", "국제 환경 단체" 등 객관적 일반명사로 변경하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(모의\s*UN|모의\s*유엔|모의\s*국제연합|Model\s*UN|모의\s*유네스코|모의\s*국회|청소년\s*국제포럼)/gi,
    name: '모의UN(MUN) 및 교외 단체 연계 행사',
    reason: '모의UN(MUN), 모의국제연합 등 교외 기관/단체 연계 행사 및 활동 명칭은 학생부 기재 금지 사항입니다 (지침 11번).',
    suggestion: '"교내 모의 국제회의", "국제 현안 모의 토의·토론 활동" 등의 교내 정규 탐구 표현으로 순화하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(삼성전자|삼성그룹|현대자동차|LG전자|SK하이닉스|카카오|네이버|쿠팡|배달의민족|구글|애플|마이크로소프트|아마존|테슬라)\s*(인턴|실습|견학|탐방|후원|프로젝트)/g,
    name: '특정 대기업 및 기업체 상호명 연계',
    reason: '특정 기업체, 상호명 등을 직접 기재하는 것은 기재 제한 사항입니다 (지침 11번).',
    suggestion: '"국내 IT 선도 기업", "글로벌 제조 기업", "모빌리티 전문 기업" 등 산업 분야의 일반명사로 대체하세요.',
    severity: 'warning' as const,
  },
];

// 10. 사교육 기관 및 사설 강사 언급 (지침 1, 11번)
const PRIVATE_ACADEMY_RULES = [
  {
    regex: /(학원|과외|메가스터디|대성마이맥|이투스|시대인재|러셀|인강\s*선생님|사설\s*캠프|유료\s*컨설팅|현우진|한석원|배기범|이지영|조정식)/g,
    name: '사교육 기관 및 사설 강사 실명',
    reason: '사설 학원, 과외, 인강 업체, 사설 강사 실명 등 사교육 관련 명칭 및 활동은 학생부에 기재할 수 없습니다 (지침 1, 11번).',
    suggestion: '"스스로 교과 개념을 보충 학습하며", "EBS 고교강의를 참고하여 심화 개념을 복습함" 등으로 공교육 기반 자기주도학습으로 표현하세요.',
    severity: 'critical' as const,
  },
];

// 11. 자격증 및 인증시험 (지침 12번)
const CERTIFICATION_RULES = [
  {
    regex: /(한국사능력검정|한능검|한자능력검정|한자검정|한국실용글쓰기|KBS한국어능력시험|TESAT|테셋|매경TEST|매경테스트|정보처리기능사|컴퓨터활용능력|컴활|워드프로세서|바리스타|조리기능사|GTQ)/gi,
    name: '교외 인증시험 및 국가/민간 자격증 명칭',
    reason: '한국사능력검정, 한자급수, 테셋/매경, 컴퓨터활용능력 등 교외 인증시험 및 자격증 명칭과 취득 사실은 세특/창체 기재가 금지됩니다 (지침 12번).',
    suggestion: '자격증 명칭 대신 "한국사 사료 분석 역량", "경제 지표 및 시사 이슈에 대한 비판적 분석력" 등으로 실질적인 학업 역량을 기술하세요.',
    severity: 'critical' as const,
  },
  {
    regex: /(자격증을?\s*(취득|합격|보유)|급수를?\s*(취득|달성|획득)|공인인증\s*점수)/g,
    name: '자격증 취득 및 합격 표현',
    reason: '자격증 취득 여부 및 급수 달성 사실은 세특이나 창체에 기재할 수 없습니다 (지침 12번).',
    suggestion: '자격증 취득 사실을 지우고 수업 과제 수행 과정에서 발휘된 전공 지식과 문제해결 능력을 서술하세요.',
    severity: 'critical' as const,
  },
];

// 12. 세특 내 방과후학교 및 K-MOOC 온라인 강좌 (지침 13번)
const MOOC_AND_AFTERSCHOOL_RULES = [
  {
    regex: /(방과후학교|방과\s*후\s*학교|방과후\s*수업|K-MOOC|KMOOC|케이무크|MOOC|무크|KOCW|Coursera|edX|코세라|에덱스)/gi,
    name: '방과후학교 및 K-MOOC 온라인 공개강좌',
    reason: '세부능력 및 특기사항(세특)에는 방과후학교, K-MOOC, MOOC, KOCW 등의 온라인 강좌 내용을 기재할 수 없습니다 (지침 13번).',
    suggestion: '"방과후학교", "K-MOOC" 등의 강좌명을 삭제하고, "정규 수업 심화 탐구", "자율 학술 탐구"로 표현하여 정규 수업 내 활동으로 기술하세요.',
    severity: 'critical' as const,
  },
];

// 13. 문단 구분용 번호 및 장식용 특수기호 (지침 14번)
const SECTION_NUMBER_AND_DECORATION_RULES = [
  {
    regex: /([①②③④⑤⑥⑦⑧⑨⑩]|(\b|\n)\d{1,2}\)\s*|(\b|\n)\d{1,2}\.\s+|(\b|\n)[가-하]\)\s*|(\b|\n)[가-하]\.\s+)/g,
    name: '문단 구분용 번호 및 기호',
    reason: '생기부 서술형 항목에서는 ①, ②, ③이나 1), 2), 3)과 같은 문단 구분 번호 사용을 지양하며 자연스럽게 문장으로 서술해야 합니다 (지침 14번).',
    suggestion: '구분 번호를 삭제하고 문맥에 맞는 접속 표현이나 자연스러운 문단 나누기로 연결하세요.',
    severity: 'warning' as const,
  },
  {
    regex: /[★☆○●▣■◆◇▲▼▶▷◀◁♥♡♣♤※☎☏✉♨✈✔✖➕➖➗❓❗➔➜➝→⇒]/g,
    name: '장식성 특수문자 및 기호',
    reason: '별표(★), 화살표(▶, →), 체크(✔), 하트(♥) 등 장식적인 특수기호는 사용을 피해야 하며 NEIS 입력 오류를 유발할 수 있습니다 (지침 14번).',
    suggestion: '장식용 기호를 전면 삭제하거나 표준 문장 부호(쉼표, 마침표 등)로 대체하세요.',
    severity: 'critical' as const,
  },
];

// 14. 서술형 문장의 명사형 종결 어미 원칙 (지침 16번)
const SENTENCE_ENDING_RULES = [
  {
    regex: /([가-힣]+)(했습니다|하였습니다|하였다|생각했습니다|느꼈습니다|바랍니다|바람니다|바란다|있었다|되었다)(\.|\s|$)/g,
    name: '서술문 종결 어미 (~하였다, ~했습니다)',
    reason: '특기사항 서술형 문장은 명사형 어미(~함, ~보임, ~나타남, ~발휘함)로 종결하는 것이 원칙입니다 (지침 16번).',
    suggestion: '"~하였습니다" -> "~함", "~했습니다" -> "~보임", "~느꼈다" -> "~깨달음"과 같이 명사형 어미로 종결하세요.',
    severity: 'warning' as const,
  },
];

// NEIS 입력 불가 특수문자
const NEIS_FORBIDDEN_REGEX = /[★☆○●▣■◆◇▲▼▶▷◀◁♥♡♣♤※☎☏✉♨✈✔✖➕➖➗❓❗➔➜➝→⇒]/g;

export const scanForbiddenContent = (text: string): ForbiddenScanResult => {
  if (!text || !text.trim()) {
    return {
      hasViolations: false,
      criticalCount: 0,
      warningCount: 0,
      items: [],
      categoryCounts: {},
    };
  }

  const items: ForbiddenItem[] = [];
  const categoryCounts: Record<string, number> = {};

  const addViolation = (
    category: ForbiddenCategory,
    word: string,
    context: string,
    reason: string,
    suggestion: string,
    severity: 'critical' | 'warning'
  ) => {
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    items.push({
      id: `forbidden_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      category,
      severity,
      word,
      context,
      reason,
      suggestion,
    });
  };

  const extractContext = (source: string, index: number, length: number): string => {
    const start = Math.max(0, index - 20);
    const end = Math.min(source.length, index + length + 20);
    let snippet = source.slice(start, end).replace(/\n/g, ' ');
    if (start > 0) snippet = '...' + snippet;
    if (end < source.length) snippet = snippet + '...';
    return snippet;
  };

  const checkRuleGroup = (
    rules: Array<{ regex: RegExp; name: string; reason: string; suggestion: string; severity: 'critical' | 'warning' }>,
    category: ForbiddenCategory
  ) => {
    for (const rule of rules) {
      const flags = rule.regex.flags.includes('g') ? rule.regex.flags : rule.regex.flags + 'g';
      const matcher = new RegExp(rule.regex.source, flags);
      let match: RegExpExecArray | null;
      while ((match = matcher.exec(text)) !== null) {
        const word = match[0];
        const context = extractContext(text, match.index, word.length);
        addViolation(category, word, context, rule.reason, rule.suggestion, rule.severity);
      }
    }
  };

  // 17대 교육부 기재요령 룰셋 적용
  checkRuleGroup(LANGUAGE_TEST_RULES, '공인어학시험 및 어학성적');
  checkRuleGroup(COMPETITION_RULES, '교내·외 대회 및 수상실적');
  checkRuleGroup(PAPER_AND_PATENT_RULES, '논문·학회·도서출판 실적');
  checkRuleGroup(PATENT_RULES, '특허·실용신안·상표·디자인');
  checkRuleGroup(OVERSEAS_ACTIVITY_RULES, '해외 활동(어학연수·봉사 등)');
  checkRuleGroup(SOCIOECONOMIC_STATUS_RULES, '부모(친인척) 사회경제적 배경 암시');
  checkRuleGroup(SCHOLARSHIP_RULES, '장학금 및 장학생 선발 사실');
  checkRuleGroup(UNIVERSITY_AND_ACADEMY_RULES, '특정 대학교명 및 교수 연계');
  checkRuleGroup(INTERNATIONAL_AND_EXTERNAL_ORG_RULES, '국제기구·기관·기업체 상호명');
  checkRuleGroup(PRIVATE_ACADEMY_RULES, '사교육 기관 및 사설 강사 언급');
  checkRuleGroup(CERTIFICATION_RULES, '자격증 및 인증시험');
  checkRuleGroup(MOOC_AND_AFTERSCHOOL_RULES, '방과후학교 및 K-MOOC 온라인강좌');
  checkRuleGroup(SECTION_NUMBER_AND_DECORATION_RULES, '문단 구분 번호 및 장식용 특수기호');
  checkRuleGroup(SENTENCE_ENDING_RULES, '서술형 종결 어미(명사형 어미 미준수)');

  // NEIS 특수문자 검사
  let charMatch: RegExpExecArray | null;
  const neisMatcher = new RegExp(NEIS_FORBIDDEN_REGEX.source, 'g');
  const checkedChars = new Set<string>();
  while ((charMatch = neisMatcher.exec(text)) !== null) {
    const char = charMatch[0];
    if (!checkedChars.has(char)) {
      checkedChars.add(char);
      const context = extractContext(text, charMatch.index, char.length);
      addViolation(
        'NEIS 입력 불가 특수문자',
        char,
        context,
        `특수문자 '${char}'는 NEIS(나이스) 시스템 입력 시 오류가 발생하거나 저장되지 않는 기호입니다 (지침 14번).`,
        `해당 특수기호('${char}')를 삭제하거나 표준 부호(하이픈 -, 괄호 () 등)로 변경하세요.`,
        'critical'
      );
    }
  }

  const criticalCount = items.filter((item) => item.severity === 'critical').length;
  const warningCount = items.filter((item) => item.severity === 'warning').length;

  return {
    hasViolations: items.length > 0,
    criticalCount,
    warningCount,
    items,
    categoryCounts,
  };
};

/**
 * 텍스트에서 NEIS 금지 문자 및 명백한 금지어를 안전하게 정제하는 헬퍼 함수
 */
export const sanitizeForbiddenContent = (text: string): string => {
  if (!text) return '';

  let cleaned = text;

  // 1. NEIS 금지 특수문자 및 장식 기호 제거
  cleaned = cleaned.replace(/[★☆○●▣■◆◇▲▼▶▷◀◁♥♡♣♤※☎☏✉♨✈✔✖➕➖➗❓❗➔➜➝→⇒]/g, '');

  // 2. 문단 구분 번호 정리 (①, 1), 1. 등)
  cleaned = cleaned.replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/gm, '')
    .replace(/^\d{1,2}\)\s*/gm, '')
    .replace(/^\d{1,2}\.\s+/gm, '');

  // 3. 소논문 / 논문 / R&E -> 주제 탐구 보고서 치환
  cleaned = cleaned.replace(/소논문/g, '주제 탐구 보고서')
    .replace(/R&E\s*보고서/gi, '심화 탐구 보고서')
    .replace(/R&E\s*활동/gi, '심화 탐구 활동');

  // 4. 경시대회/공모전/올림피아드 -> 교과 연계 학술 탐구로 치환
  cleaned = cleaned.replace(/경시대회/g, '학술 탐구 활동')
    .replace(/올림피아드/g, '심화 연구 활동')
    .replace(/공모전/g, '프로젝트 탐구 활동');

  // 5. 국제기구 및 모의UN 치환 (UN, WHO, UNESCO, UNICEF 등)
  cleaned = cleaned.replace(/\b(UN\s*SDGs|SDGs)\b/gi, '지속가능발전목표(SDGs)')
    .replace(/(모의\s*UN|모의\s*유엔|모의\s*국제연합|MUN|Model\s*UN)/gi, '교내 모의 국제회의')
    .replace(/\bUN\b/g, '국제기구')
    .replace(/유엔/g, '국제기구')
    .replace(/국제연합/g, '국제기구')
    .replace(/\bUNESCO\b/gi, '국제 교육·과학·문화 기구')
    .replace(/유네스코/g, '국제 교육·과학·문화 기구')
    .replace(/\bWHO\b/g, '국제 보건 기구')
    .replace(/세계보건기구/g, '국제 보건 기구')
    .replace(/\bOECD\b/g, '국제 경제 기구')
    .replace(/\bUNICEF\b/gi, '국제 아동 구호 기구')
    .replace(/유니세프/g, '국제 아동 구호 기구')
    .replace(/\bEU\b/g, '유럽 연합체')
    .replace(/유럽연합/g, '유럽 연합체')
    .replace(/\bWTO\b/g, '국제 무역 기구')
    .replace(/세계무역기구/g, '국제 무역 기구')
    .replace(/\bIMF\b/g, '국제 금융 기구')
    .replace(/국제통화기금/g, '국제 금융 기구');

  // 6. 방과후학교 / K-MOOC 치환
  cleaned = cleaned.replace(/방과후학교/g, '정규 수업 심화 탐구')
    .replace(/방과후\s*수업/g, '정규 수업 연계 탐구')
    .replace(/(K-MOOC|KMOOC|케이무크|MOOC|무크|KOCW)/gi, '공개 학술 강좌');

  // 7. 서술형 종결 어미 -> 명사형 종결 치환
  cleaned = cleaned.replace(/하였습니다\./g, '함.')
    .replace(/했습니다\./g, '함.')
    .replace(/하였다\./g, '함.')
    .replace(/보였습니다\./g, '보임.')
    .replace(/나타났습니다\./g, '나타남.')
    .replace(/발휘했습니다\./g, '발휘함.')
    .replace(/느꼈습니다\./g, '깨달음.');

  return cleaned;
};

