import { FixedActivityConfig } from './types';

export const FIXED_STRUCTURE: Record<string, FixedActivityConfig> = {
  autonomous: { 
    label: "자율활동", 
    limit: 500, 
    placeholder: "학급 회의, 행사 기획, 자치 활동 등 본인의 주도적 자율활동 내용을 입력하세요.",
    tip: "역할에 따른 주도성, 공동체 기여도, 위기 극복 능력이 드러나면 좋습니다."
  },
  club: { 
    label: "동아리활동", 
    limit: 500, 
    placeholder: "동아리 내에서의 구체적 역할, 탐구 주제, 실험 내용 등을 입력하세요.",
    tip: "수업 중 품은 의문을 탐구해 나간 심화 학습 과정을 중심으로 기록해보세요."
  },
  career: { 
    label: "진로활동", 
    limit: 700, 
    placeholder: "자신의 진로 방향성 탐색, 관련 전공 독서 및 연구 분석 활동 내용을 입력하세요.",
    tip: "단순히 '강연을 들었다'가 아닌, 강연 후 찾아본 심화 독서나 탐구 보고서가 핵심입니다."
  },
  service: { 
    label: "봉사활동 (특기사항)", 
    limit: 500, 
    placeholder: "교내외 봉사활동 중 진정성 있는 참여 태도와 배운 점을 기록하세요.",
    tip: "지속적이고 헌신적으로 참여한 활동 및 그를 통한 내적 성장을 기술하세요."
  },
  comprehensive: { 
    label: "행동특성 및 종합의견", 
    limit: 1000, 
    placeholder: "한 해를 마무리하며 교사가 작성할 추천 의견의 초안을 작성하세요.",
    tip: "담임 교사가 작성하는 부분인 만큼, 객관적이고 긍정적인 에피소드 위주로 초안을 정리합니다."
  }
};

export const DEFAULT_GRADE_SUBJECTS = {
  '1': [
    { name: "공통국어", limit: 500, content: "" },
    { name: "공통수학", limit: 500, content: "" },
    { name: "공통영어", limit: 500, content: "" },
    { name: "통합과학", limit: 500, content: "" },
    { name: "통합사회", limit: 500, content: "" },
    { name: "한국사", limit: 500, content: "" },
    { name: "한국사2", limit: 500, content: "" },
    { name: "정보", limit: 500, content: "" },
    { name: "과학탐구실험", limit: 500, content: "" },
    { name: "체육", limit: 500, content: "" },
    { name: "음악", limit: 500, content: "" },
    { name: "미술", limit: 500, content: "" },
    { name: "진로와직업", limit: 500, content: "" }
  ],
  '2': [
    { name: "문학", limit: 500, content: "" },
    { name: "독서와 작문", limit: 500, content: "" },
    { name: "대수", limit: 500, content: "" },
    { name: "미적분Ⅰ", limit: 500, content: "" },
    { name: "영어Ⅰ", limit: 500, content: "" },
    { name: "영어Ⅱ", limit: 500, content: "" },
    { name: "스포츠생활", limit: 500, content: "" }
  ],
  '3': [
    { name: "화법과 언어", limit: 500, content: "" },
    { name: "확률과 통계", limit: 500, content: "" },
    { name: "영어 독해와 작문", limit: 500, content: "" },
    { name: "스포츠 과학", limit: 500, content: "" },
    { name: "스포츠 문화", limit: 500, content: "" },
    { name: "음악 감상과 비평", limit: 500, content: "" },
    { name: "미술 창작", limit: 500, content: "" },
    { name: "생태와 환경", limit: 500, content: "" }
  ]
};

export const SELECTABLE_OPTIONAL_SUBJECTS = {
  '1': [
    "한국사2", "기술·가정", "한문Ⅰ", "일본어Ⅰ", "중국어Ⅰ", "인공지능 기초", "정보", 
    "보건", "철학", "환경", "진로와직업", "연극", "생활과 과학", "실용 국어", "실용 수학", "실용 영어"
  ],
  '2': [
    "인공지능 수학", "세계사", "세계시민과 지리", "사회와 문화", "현대사회와 윤리", 
    "물리학", "화학", "생명과학", "지구과학", "인공지능 기초", 
    "일본어", "중국어", "교육의 이해", "보건", "문학과 영상", 
    "기하", "영어 발표와 토론", "동아시아 역사 기행", "한국지리 탐구", 
    "법과 사회", "경제", "윤리와 사상", "역학과 에너지", 
    "물질과 에너지", "세포와 물질대사", "지구시스템과학", "일본 문화", 
    "한문", "인간과 철학"
  ],
  '3': [
    "주제 탐구 독서", "미적분2", "영미 문학 읽기", "도시의 미래탐구", 
    "정치", "인문학과 윤리", "역사로 탐구하는 현대 세계", "전자기와 양자", 
    "화학 반응의 세계", "생물의 유전", "행성우주과학", "데이터 과학", 
    "일본어", "중국어", "인간과 심리", "언어생활 탐구", 
    "실용 통계", "수학과제 탐구", "심화 영어", "미디어 영어", 
    "기후변화와 지속가능한 세계", "윤리문제 탐구", "기후변화와 환경생태", 
    "융합과학 탐구", "인간과 경제활동"
  ]
};

export const EXCLUDED_LIBERAL_ARTS = [
  '보건', '교육', '철학', '심리', '종교', '진로', '직업', '논리학', '논술', '환경', '실용', '연극', '영화', '미디어', '정보보호',
  '체육', '음악', '미술', '스포츠', '창작', '비평', '생태', '세계시민과 지리', '일본 문화', '한문'
];

export const NEIS_FORBIDDEN_CHARS_REGEX = /[★☆○●▣■◆◇▲▼▶◀♥♡♣♤※☎☏✉♨✈✔✖➕➖➗❓❗]/g;

export const isLiberalArtSubject = (name: string): boolean => {
  if (!name) return false;
  return EXCLUDED_LIBERAL_ARTS.some(keyword => name.includes(keyword));
};
