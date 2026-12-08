export type AppLang = 'ko' | 'en';
export type DifficultyLevel = 1 | 2 | 3;

export interface Guideline17Item {
  num: number;
  title: string;
  desc: string;
  titleEn: string;
  descEn: string;
}

export const GUIDELINES_17: Guideline17Item[] = [
  {
    num: 1,
    title: '학교교육활동 중심 기록',
    desc: '학교교육활동 중심으로 기록하며 교사가 직접 관찰·평가한 내용 기반 작성 (사교육·외부활동 불가)',
    titleEn: 'School-Based Education Focus',
    descEn: 'Records must be based on school education activities directly observed and evaluated by teachers (no private tutoring or private academy coursework).',
  },
  {
    num: 2,
    title: '공인어학시험 및 인증시험 금지',
    desc: 'TOEIC, TOEFL, TEPS, HSK, JLPT 등 공인어학시험 및 인증시험 성적·명칭 일체 기재 불가',
    titleEn: 'No Standardized Language Exams',
    descEn: 'Do not mention standardized language proficiency tests or scores (e.g., TOEIC, TOEFL, TEPS, HSK, JLPT).',
  },
  {
    num: 3,
    title: '교내·외 대회 서술형 기재 금지',
    desc: '교내대회, 교외대회, 경시대회, 올림피아드, 공모전, 수상 실적 및 등수(1등, 2등 등), 상격(금상, 대상 등) 서술형 기재 불가',
    titleEn: 'No Contests, Rankings, or Prizes',
    descEn: 'Do not mention academic contests, olympiads, competitions, rankings (1st, 2nd place), or prize tiers (gold, grand prize).',
  },
  {
    num: 4,
    title: '교외상 및 외부 실적 주의',
    desc: '학교 밖에서 취득한 외부 실적 및 교외 표창 등 서술 불가',
    titleEn: 'No External Awards or Commendations',
    descEn: 'Do not record off-campus commendations, external organization awards, or achievements earned outside school.',
  },
  {
    num: 5,
    title: '논문·학회·도서 출간 실적 금지',
    desc: '소논문(R&E), 학술지 게재, KCI 등재, 학회 발표, 도서 출판/출간 사실 기재 불가 (주제 탐구 보고서로 순화)',
    titleEn: 'No Papers, Journals, or Book Publishing',
    descEn: 'Do not record research papers (R&E), journal publications, KCI indexing, conference talks, or published books.',
  },
  {
    num: 6,
    title: '특허·실용신안·상표·디자인 금지',
    desc: '특허, 실용신안, 상표, 디자인 등의 출원 및 등록 사실 기재 불가',
    titleEn: 'No Patents, Trademarks, or IP Filings',
    descEn: 'Do not mention filing or registering patents, utility models, trademarks, or industrial designs.',
  },
  {
    num: 7,
    title: '해외 활동 실적 금지',
    desc: '해외 어학연수, 해외 봉사활동, 교환학생, 해외 캠프 등 해외 활동 실적 기재 불가',
    titleEn: 'No Overseas Activity Records',
    descEn: 'Do not include overseas language programs, international volunteering, exchange student stays, or overseas camps.',
  },
  {
    num: 8,
    title: '부모·친인척 사회경제적 배경 암시 금지',
    desc: '부모/친인척 직업(의사, 교수, 판검사, 대표 등), 직위, 직장명(연구실, 병원, 로펌 등) 암시 표현 금지',
    titleEn: 'No Family Socioeconomic Background',
    descEn: 'Do not imply parents’ or relatives’ occupations, titles, or workplaces (e.g., law office, hospital, research lab).',
  },
  {
    num: 9,
    title: '장학금 및 장학생 선발 사실 금지',
    desc: '장학금 수혜 및 장학생 선발 사실 기재 불가',
    titleEn: 'No Scholarships or Stipends',
    descEn: 'Do not mention receiving scholarships, scholarship certificates, or being selected as a scholarship recipient.',
  },
  {
    num: 10,
    title: '특정 대학교명 연결 기재 금지',
    desc: '특정 대학명을 진학 또는 활동과 연결하여 기재 불가 (서울대, 연세대 등 대학명 및 특정 교수 실명 금지)',
    titleEn: 'No Specific University Names',
    descEn: 'Do not link activities or reference materials to specific university names or individual university professors.',
  },
  {
    num: 11,
    title: '특정 기관·단체·기업·상호명 주의',
    desc: '국제기구(UN, UNESCO, WHO, UNICEF 등), 모의UN(MUN), 특정 기업체(삼성, 네이버 등), 사설 학원/강사 실명 기재 불가',
    titleEn: 'No Specific Companies, NGOs, or Orgs',
    descEn: 'Do not name specific corporations (e.g., Naver, Samsung), international organizations (UNESCO, UN, MUN), or private institutes.',
  },
  {
    num: 12,
    title: '자격증 서술형 항목 기재 금지',
    desc: '한국사능력검정, 한자급수, 테셋/매경, 컴퓨터활용능력 등 국가/민간 자격증 명칭 세특/창체 기재 불가',
    titleEn: 'No Certifications or License Names',
    descEn: 'Do not mention national or private certifications (e.g., Hanja Exam, Korean History Exam, Computer Literacy) in narrative entries.',
  },
  {
    num: 13,
    title: '방과후학교 및 K-MOOC 기재 금지',
    desc: '세부능력 및 특기사항에 방과후학교, K-MOOC·MOOC·KOCW·Coursera 등 온라인 강좌 내용 기재 불가',
    titleEn: 'No After-School or MOOC Courses',
    descEn: 'Do not record after-school classes or open online courses (K-MOOC, KOCW, Coursera, edX) in subject evaluations.',
  },
  {
    num: 14,
    title: '문단 구분 번호 및 특수문자 지양',
    desc: '①, ②, ③, 1), 2), 3) 등 번호 구분 지양, 별표(★), 화살표(▶, →), 체크(✔) 등 장식용 특수기호 및 NEIS 불가 기호 금지',
    titleEn: 'No List Bullets or Decorative Symbols',
    descEn: 'Avoid numbering markers (1), 2), ①) and decorative/restricted symbols such as arrows (→, ▶), stars (★), or checkmarks (✔).',
  },
  {
    num: 15,
    title: '문자 표기 원칙(한글/아라비아 숫자 기본)',
    desc: '한글·아라비아 숫자 기본. 통용되는 영문 명사(AI, PPT, SNS 등), 고유명사 외 불필요한 영단어 남용 지양',
    titleEn: 'Standard Language & Notation Principle',
    descEn: 'Use clear standard language. Avoid unnecessary foreign phrases (e.g., English words in Korean, or pretentious French/Latin expressions like raison d’être) outside common acronyms (AI, PPT, SNS).',
  },
  {
    num: 16,
    title: '명사형 어미 종결 원칙',
    desc: "'~하였다', '~했습니다' 대신 '~함', '~보임', '~나타남', '~발휘함'과 같은 명사형 종결 방식 사용",
    titleEn: 'Concise Impersonal Record Style',
    descEn: "Use concise impersonal evaluation phrasing ('Demonstrated...', 'Analyzed...') rather than conversational or exclamatory endings ('did a wonderful job!', 'really helped everyone out.').",
  },
  {
    num: 17,
    title: '학교 안 교육활동 및 학생 행동·학습 특성 중심',
    desc: '외부 스펙보다 학교 안에서 수행한 교육활동 과정과 학생의 구체적 학습 특성을 기록',
    titleEn: 'In-School Learning Process Over External Specs',
    descEn: 'Focus on in-school learning processes and student traits rather than external resume specs (e.g., off-campus internships or paid camps).',
  },
];

export interface ForbiddenSpanSpec {
  id: string;
  phrase: string;
  ruleNum: number;
  category: string;
  reason: string;
  suggestion: string;
  start: number; // inclusive
  end: number;   // inclusive
}

export interface SeteukSample {
  id: string;
  difficulty: DifficultyLevel;
  subject: string;
  subjectEn: string;
  courseName: string;
  courseNameEn: string;
  studentLabel: string;
  studentLabelEn: string;
  text: string;
  textEn: string;
  forbiddenSpans: ForbiddenSpanSpec[];
  forbiddenSpansEn: ForbiddenSpanSpec[];
}

interface RawItem {
  id: string;
  ruleNum: number;
  phrase: string;
  category: string;
  reason: string;
  suggestion: string;
  phraseEn: string;
  categoryEn: string;
  reasonEn: string;
  suggestionEn: string;
}

interface RawSample {
  id: string;
  difficulty: DifficultyLevel;
  subject: string;
  subjectEn: string;
  courseName: string;
  courseNameEn: string;
  studentLabel: string;
  studentLabelEn: string;
  text: string;
  textEn: string;
  items: RawItem[];
}

const RAW_SAMPLES: RawSample[] = [
  // Difficulty 1: 국어 (Korean) & 정보 (Information)
  {
    id: 'kor_lit',
    difficulty: 1,
    subject: '국어',
    subjectEn: 'Korean',
    courseName: '문학',
    courseNameEn: 'Literature',
    studentLabel: '세특 01',
    studentLabelEn: 'Sample 01',
    text: '고전 시가와 현대 시에 나타난 화자의 정서 변화와 시대적 맥락을 비교 분석하는 수업에 매 차시 성실히 참여함. 윤동주와 이육사의 시 세계를 당대 지식인의 내면 갈등과 연결하고, 이를 현대 사회의 윤리적 성찰로 확장해 모둠 토의용 PPT를 주도적으로 구성함. 서사 갈래 비평 쓰기 단원에서는 서술자의 시점 이동이 독자의 공감 형성에 미치는 미적 효과를 텍스트 내적 근거를 들어 정밀하게 논증함. 특히 시어 선택의 미묘한 어감을 포착해 작품의 주제의식을 재구성하며 동료들의 높은 공감을 이끌어내는 모습을 보였다. 또한 한자능력검정 시험 대비로 다져 온 어휘 감각을 바탕으로 고전 작품 속 난해한 한자어를 스스로 풀이해 학우들의 이해를 도왔으며, 동아리에서 집필한 비평 원고를 엮어 교내 문집 출간을 진행하기도 함. 아울러 경희대 국어국문학 공개 자료집을 참고해 주제 탐구 보고서를 보완하고, 성실한 학업 태도를 인정받아 교내 인문학 장학생으로 선발될 만큼 모범적인 학습자의 면모를 보여줌.',
    textEn: 'Actively participated in every class analyzing shifts in poetic tone and historical context across classical and modern Korean poetry. Connected the works of Yun Dong-ju and Yi Yuk-sa to the inner conflicts of intellectuals of their era, leading group discussions with well-structured PPT slides on modern ethical reflection. In the narrative criticism unit, logically demonstrated how shifts in narrator perspective shape reader empathy using close textual evidence. In particular, captured subtle shades of poetic diction to reconstruct core themes and truly amazed her classmates! Building on vocabulary skills developed while preparing for the National Hanja Proficiency Exam, independently interpreted difficult Sino-Korean expressions in classical texts to aid peers, and compiled club essays and published a literary collection at school. Furthermore, refined an in-depth inquiry report using open humanities materials from Kyung Hee University, and demonstrated exemplary academic dedication worthy of being named a humanities scholarship recipient.',
    items: [
      {
        id: 'kor_1',
        ruleNum: 16,
        phrase: '보였다',
        category: '명사형 어미 종결 원칙 위반',
        reason: "세특 서술형 문장은 문장 중간이라도 '~보였다' 대신 '~보임'과 같은 명사형 어미로 종결해야 합니다.",
        suggestion: '보임',
        phraseEn: 'truly amazed her classmates!',
        categoryEn: 'Concise Impersonal Record Style Violation',
        reasonEn: 'Academic records should use concise impersonal phrasing rather than conversational or exclamatory endings.',
        suggestionEn: 'elicited strong empathy from peers.',
      },
      {
        id: 'kor_2',
        ruleNum: 12,
        phrase: '한자능력검정',
        category: '자격증·인증시험 명칭 금지',
        reason: '한자능력검정 등 국가·민간 자격증 및 인증시험 명칭은 세특에 기재할 수 없습니다.',
        suggestion: '평소 어휘 탐구로 다져 온 한자어 이해 감각',
        phraseEn: 'National Hanja Proficiency Exam',
        categoryEn: 'Prohibited Certification Name',
        reasonEn: 'Names of national or private certifications and exams cannot be written in student records.',
        suggestionEn: 'vocabulary skills built through independent classical reading',
      },
      {
        id: 'kor_3',
        ruleNum: 5,
        phrase: '문집 출간',
        category: '도서 출판·출간 실적 금지',
        reason: '도서·문집 등 출판 및 출간 실적은 대입 공정성 강화 방안에 따라 기재할 수 없습니다.',
        suggestion: '교내 문예 비평 자료집 제작 활동',
        phraseEn: 'published a literary collection',
        categoryEn: 'Prohibited Book Publishing Record',
        reasonEn: 'Book or collection publishing achievements cannot be listed in official student evaluations.',
        suggestionEn: 'compiled a class anthology for peer review',
      },
      {
        id: 'kor_4',
        ruleNum: 10,
        phrase: '경희대',
        category: '특정 대학명 연계 금지',
        reason: '특정 대학교명은 참고 자료 출처라도 학생부에 직접 기재할 수 없습니다.',
        suggestion: '국어국문학 공개 학술 자료집',
        phraseEn: 'Kyung Hee University',
        categoryEn: 'Prohibited Specific University Name',
        reasonEn: 'Specific university names cannot appear in student records even as reference sources.',
        suggestionEn: 'open academic humanities materials',
      },
      {
        id: 'kor_5',
        ruleNum: 9,
        phrase: '장학생',
        category: '장학금·장학생 선발 사실 금지',
        reason: '장학금 수혜 및 장학생 선발 사실은 학생부에 일체 기재할 수 없습니다.',
        suggestion: '문구 삭제 (성실한 학업 태도 중심 서술)',
        phraseEn: 'scholarship recipient',
        categoryEn: 'Prohibited Scholarship Record',
        reasonEn: 'Scholarship awards or selection as a scholarship recipient are strictly prohibited.',
        suggestionEn: 'Remove phrase and highlight consistent academic diligence',
      },
    ],
  },
  {
    id: 'info_sw',
    difficulty: 1,
    subject: '정보',
    subjectEn: 'Computer Science',
    courseName: '소프트웨어와 생활',
    courseNameEn: 'Software & Living',
    studentLabel: '세특 02',
    studentLabelEn: 'Sample 02',
    text: '자료구조와 알고리즘의 작동 원리를 이해하고 파이썬 코드로 직접 구현하여 실생활 문제를 해결하는 컴퓨팅 사고력이 우수함. 영문 API 기술 문서를 원활히 독해하고자 평소 토익 학습을 통해 영어 독해 역량을 꾸준히 다져 왔으며, 탐색 및 정렬 알고리즘의 시간 복잡도를 점근적 표기법으로 비교 분석함. 교내 공공데이터 시각화 프로젝트에서는 결측치 보정 자동화 스크립트를 도맡아 구현하였고, 해당 모듈의 독창적인 구조에 대해 특허 출원을 준비하는 적극성을 보임. 또한 네이버의 검색 추천 기술 사례에서 아이디어를 얻어 전국대회 출품을 목표로 AI 모델의 연산 흐름을 도식화하며 저작권 보호 원칙을 코드에 반영함. ▶ 특히 대용량 입력 시 발생하는 메모리 병목 현상을 개선하여 프로그램 실행 효율을 크게 높임.',
    textEn: 'Demonstrated strong computational thinking by understanding data structures and algorithms and implementing Python solutions for real-world problems. Steadily built technical English reading skills through TOEIC preparation to read API documentation fluently, and analyzed time complexity of search and sort algorithms using asymptotic notation. In the school public-data visualization project, built an automated missing-value correction script and showed strong initiative by preparing a patent application for its module structure. Drawing inspiration from recommendation technology at Naver, diagrammed an AI model pipeline for a national competition entry while upholding software copyright principles. ▶ In particular, resolved memory bottlenecks under large data loads, substantially improving runtime efficiency.',
    items: [
      {
        id: 'info_1',
        ruleNum: 2,
        phrase: '토익',
        category: '공인어학시험 명칭 금지',
        reason: '토익(TOEIC) 등 공인어학시험 명칭은 한글 표기라도 학생부에 일체 기재할 수 없습니다.',
        suggestion: '원문 기술 문서를 해독할 수 있는 영어 독해 역량',
        phraseEn: 'TOEIC',
        categoryEn: 'Prohibited Standardized Language Test',
        reasonEn: 'Standardized language exam names such as TOEIC are strictly prohibited.',
        suggestionEn: 'technical English reading proficiency',
      },
      {
        id: 'info_2',
        ruleNum: 6,
        phrase: '특허 출원',
        category: '특허·지식재산권 출원 금지',
        reason: '저작권 개념 준수와 달리 특허·실용신안 출원 및 등록 추진 사실은 세특에 기재할 수 없습니다.',
        suggestion: '자동화 모듈의 알고리즘 설계 고도화',
        phraseEn: 'patent application',
        categoryEn: 'Prohibited Patent Filing',
        reasonEn: 'Patent, utility model, or IP application records cannot be written in student records.',
        suggestionEn: 'refining the automated module design',
      },
      {
        id: 'info_3',
        ruleNum: 11,
        phrase: '네이버',
        category: '특정 기업체 상호명 기재 금지',
        reason: '특정 기업체 상호명(네이버, 삼성 등)을 사례·활동에 직접 기재할 수 없습니다.',
        suggestion: '국내 검색 플랫폼 기업의 추천 기술 사례',
        phraseEn: 'Naver',
        categoryEn: 'Prohibited Corporation Name',
        reasonEn: 'Names of specific private companies (e.g., Naver, Samsung) must be generalized.',
        suggestionEn: 'a major search platform’s recommendation technology',
      },
      {
        id: 'info_4',
        ruleNum: 3,
        phrase: '전국대회',
        category: '교외·전국 대회 명칭 금지',
        reason: '전국대회, 공모전 등 대회성 행사 명칭과 출품 준비 사실은 세특 서술에 사용할 수 없습니다.',
        suggestion: '교과 창의융합 프로젝트 산출물 제작',
        phraseEn: 'national competition',
        categoryEn: 'Prohibited Contest Mention',
        reasonEn: 'Contests, olympiads, and competition entries cannot be recorded in narrative evaluations.',
        suggestionEn: 'an interdisciplinary class project',
      },
      {
        id: 'info_5',
        ruleNum: 14,
        phrase: '▶',
        category: '특수문자·장식기호 사용 지양',
        reason: '화살표(▶, →), 별표(★), 체크(✔) 등 장식용 특수기호는 서술형 항목에서 사용할 수 없습니다.',
        suggestion: '기호 삭제 후 자연스러운 문장으로 연결',
        phraseEn: '▶',
        categoryEn: 'Prohibited Decorative Symbol',
        reasonEn: 'Decorative symbols like arrows (▶, →), stars, or bullets should not be used in narrative records.',
        suggestionEn: 'Remove symbol and continue with standard prose',
      },
    ],
  },

  // Difficulty 2: 영어 (English) & 사회 (법과 사회 / Law & Society)
  {
    id: 'eng_rw',
    difficulty: 2,
    subject: '영어',
    subjectEn: 'English',
    courseName: '영어 독해와 작문',
    courseNameEn: 'Reading & Writing',
    studentLabel: '세특 03',
    studentLabelEn: 'Sample 03',
    text: '영미 비문학 지문의 논리적 전개 구조를 분석하고 필자의 함축적 주장을 정확하게 요약하는 능력이 탁월함. 기후 위기와 기술 윤리를 다룬 원문 에세이 강독 시간마다 난해한 복문을 명쾌하게 해석해 모둠원들의 이해를 넓혔다. 중학교 시절 짧게 경험한 교환학생 생활에서 느낀 문화적 다양성을 계기로 글로벌 시민 의식에 깊은 관심을 키워 왔으며, 유네스코 환경 윤리 권고안 원문을 분석하고 SNS 담론의 해석 scope를 문화적 맥락까지 확장한 영문 비평문을 직접 작성함. 또한 학기 중에는 온라인 공개강좌인 코세라 영문학 강의를 병행 수강하며 비평 이론의 시야를 한층 심화함.',
    textEn: "Excelled at analyzing logical structure in English non-fiction passages and summarizing implied arguments accurately. Clearly unpacked complex clauses during essay readings on climate change and tech ethics, and really helped everyone out. Inspired by cultural diversity experienced during a brief middle-school exchange student stay, developed a deep interest in global citizenship, analyzed an original UNESCO recommendation on environmental ethics, and authored an English critique examining the underlying raison d'être of SNS discourse across cultural contexts. Also supplemented classwork during the semester by auditing an English literature course on Coursera to broaden critical perspectives.",
    items: [
      {
        id: 'eng_1',
        ruleNum: 16,
        phrase: '넓혔다',
        category: '명사형 어미 종결 원칙 위반',
        reason: "세특 문장은 '~넓혔다' 대신 '~넓힘'과 같은 명사형 어미로 종결해야 합니다.",
        suggestion: '넓힘',
        phraseEn: 'really helped everyone out.',
        categoryEn: 'Concise Impersonal Record Style Violation',
        reasonEn: 'Evaluations should avoid conversational phrases and end in concise, objective wording.',
        suggestionEn: 'broadened peers’ comprehension.',
      },
      {
        id: 'eng_2',
        ruleNum: 7,
        phrase: '교환학생',
        category: '해외 활동 실적 금지',
        reason: '교환학생, 해외 어학연수, 해외 봉사 등 국외 체류·활동 실적은 기재가 금지되어 있습니다.',
        suggestion: '교과 내 다문화 이해 수업에서 탐구한 다양성',
        phraseEn: 'exchange student',
        categoryEn: 'Prohibited Overseas Activity',
        reasonEn: 'Overseas stays, exchange student programs, and foreign camps cannot be recorded.',
        suggestionEn: 'multicultural literature unit in class',
      },
      {
        id: 'eng_3',
        ruleNum: 11,
        phrase: '유네스코',
        category: '국제기구 명칭 기재 금지',
        reason: '유네스코(UNESCO), UN 등 특정 국제기구 명칭은 한글·영문 모두 학생부에 직접 기재할 수 없습니다.',
        suggestion: '국제 교육·문화 전문 기구의 권고안',
        phraseEn: 'UNESCO',
        categoryEn: 'Prohibited International Organization Name',
        reasonEn: 'Specific international organization names (UNESCO, UN, etc.) must be generalized.',
        suggestionEn: 'an international cultural organization',
      },
      {
        id: 'eng_4',
        ruleNum: 15,
        phrase: 'scope',
        category: '불필요한 영단어 남용 지양',
        reason: '통용되는 영문 약어(SNS 등) 외에 불필요한 영단어(scope 등)는 우리말(범위/시야)로 표기해야 합니다.',
        suggestion: '해석 범위',
        phraseEn: "raison d'être",
        categoryEn: 'Unnecessary Foreign Expression',
        reasonEn: 'Outside common acronyms like SNS, unnecessary foreign-language loan phrases should be replaced with standard wording.',
        suggestionEn: 'core purpose',
      },
      {
        id: 'eng_5',
        ruleNum: 13,
        phrase: '코세라',
        category: '온라인 공개강좌 기재 금지',
        reason: '코세라(Coursera), K-MOOC 등 온라인 공개강좌 수강 내용은 세특에 입력할 수 없습니다.',
        suggestion: '영문학 비평 도서 자기주도 심화 독서',
        phraseEn: 'Coursera',
        categoryEn: 'Prohibited MOOC / Online Course',
        reasonEn: 'Open online courses (Coursera, K-MOOC, KOCW) and after-school classes cannot be recorded.',
        suggestionEn: 'independent reading of literary criticism texts',
      },
    ],
  },
  {
    id: 'soc_law',
    difficulty: 2,
    subject: '사회',
    subjectEn: 'Social Studies',
    courseName: '법과 사회',
    courseNameEn: 'Law & Society',
    studentLabel: '세특 04',
    studentLabelEn: 'Sample 04',
    text: '헌법의 기본 원리와 사회 내 법적 분쟁 해결 절차를 다루는 수업에서 시사 현안에 대한 예리한 문제의식과 주도적인 탐구 태도를 보임. 기본권 충돌 시 법익 형량 기준을 판례 중심으로 정리하여 모둠 토의를 합리적으로 이끌었으며, 평소 시중 사교육 강좌의 판례 쟁점 노트를 참고해 헌법 이론의 기초를 보완함. 모친의 법률사무소에서 전해 들은 계약 분쟁 사례를 계기로 민사소송 요건과 지식재산권 보호 제도의 입법 취지에 깊은 관심을 갖게 되었고, 방학 중 쌓은 교외 스타트업 인턴 경력을 토대로 온라인 거래 약관의 공정성을 분석한 보고서를 발표함. 아울러 교외 청소년 정책 제안 활동으로 외부 기관 표창을 받고 성실한 학업 태도를 인정받아 장학증서를 수여받는 등 공동체 의식을 실천함.',
    textEn: "Demonstrated sharp critical inquiry and proactive engagement in lessons on constitutional principles and legal dispute resolution. Organized balancing standards for conflicting fundamental rights using court precedents to guide group discussions, and reinforced constitutional theory by reviewing case-issue notes from private academy lectures. Inspired by contract dispute cases heard at a mother's law office, explored civil litigation requirements and the legislative intent of intellectual property protection, presenting a report analyzing online terms of service based on an off-campus startup internship during vacation. Also practiced civic responsibility by receiving an external organization award for youth policy proposals and earning a scholarship certificate for diligent study.",
    items: [
      {
        id: 'soc_1',
        ruleNum: 1,
        phrase: '사교육 강좌',
        category: '사교육·외부활동 기재 금지',
        reason: '사교육 강좌 등 학원·인터넷 사교육 수강 내용은 학교교육활동 중심 기록 원칙에 어긋나 기재 불가합니다.',
        suggestion: '교과서 및 대법원 공개 판례 해설 자료',
        phraseEn: 'private academy lectures',
        categoryEn: 'Prohibited Private Tutoring / Cram School',
        reasonEn: 'Records must focus on in-school teacher-observed learning rather than private academy coursework.',
        suggestionEn: 'textbook and public court precedent archives',
      },
      {
        id: 'soc_2',
        ruleNum: 8,
        phrase: '모친의 법률사무소',
        category: '부모 사회경제적 배경 암시 금지',
        reason: '부모의 직업(변호사 등)과 직장명(법률사무소·로펌)을 암시하는 표현은 엄격히 금지됩니다.',
        suggestion: '표현 삭제 (시사 뉴스 속 계약 분쟁 사례로 수정)',
        phraseEn: "mother's law office",
        categoryEn: 'Prohibited Family Background Clue',
        reasonEn: 'Any clue implying parents’ occupations or workplaces (e.g., law office, hospital) is prohibited.',
        suggestionEn: 'Remove reference and cite public news cases',
      },
      {
        id: 'soc_3',
        ruleNum: 17,
        phrase: '교외 스타트업 인턴 경력',
        category: '학교 안 교육활동 중심 원칙 위반',
        reason: '외부 인턴 경력 등 교외 스펙 나열보다 학교 안에서 수행한 교육활동 과정과 학습 특성을 기록해야 합니다.',
        suggestion: '교과 탐구 활동을 바탕으로 온라인 약관 분석',
        phraseEn: 'off-campus startup internship',
        categoryEn: 'External Resume Spec Violation',
        reasonEn: 'Focus on in-school educational activities rather than external internship credentials.',
        suggestionEn: 'in-school consumer law inquiry project',
      },
      {
        id: 'soc_4',
        ruleNum: 4,
        phrase: '외부 기관 표창',
        category: '교외상·외부 표창 기재 금지',
        reason: '외부 기관에서 받은 표창 및 교외 수상·실적은 학생부에 기재할 수 없습니다.',
        suggestion: '문구 삭제 (정책 제안 활동 과정의 탐구 태도 서술)',
        phraseEn: 'external organization award',
        categoryEn: 'Prohibited External Award',
        reasonEn: 'Awards, commendations, or records obtained from outside organizations cannot be written.',
        suggestionEn: 'Remove award mention and describe civic inquiry attitude',
      },
      {
        id: 'soc_5',
        ruleNum: 9,
        phrase: '장학증서',
        category: '장학금·장학증서 수여 금지',
        reason: '장학금 수혜, 장학생 선발, 장학증서 수여 사실은 학생부에 기재할 수 없습니다.',
        suggestion: '문구 삭제 (성실한 학업 태도 중심으로 서술)',
        phraseEn: 'scholarship certificate',
        categoryEn: 'Prohibited Scholarship Record',
        reasonEn: 'Receiving scholarships or scholarship certificates cannot be recorded.',
        suggestionEn: 'Remove mention and focus on consistent study habits',
      },
    ],
  },

  // Difficulty 3: 수학 (미적분 / Calculus) & 과학 (화학Ⅰ / Chemistry)
  {
    id: 'math_calc',
    difficulty: 3,
    subject: '수학',
    subjectEn: 'Mathematics',
    courseName: '미적분',
    courseNameEn: 'Calculus',
    studentLabel: '세특 05',
    studentLabelEn: 'Sample 05',
    text: '함수의 극한, 연속성, 미분계수의 기하학적 의미를 실생활 최적화 문제에 적용하는 수학적 모델링 능력이 매우 뛰어남. 곡선 도로의 곡률과 접선의 기울기 변화를 연계해 차량 주행 거리 및 에너지 손실을 최소화하는 모델을 스스로 도출하고, 연속성 검증→미분계수 도출의 과정을 그래프 개형으로 정당화함. 수업 중 난도가 높은 적분 문항을 접할 때마다 여러 풀이 전략을 비교하며 오답의 논리적 비약을 스스로 교정하는 의미 있는 기준을 세움. 어릴 적 모친의 연구실에서 접한 수치해석 시뮬레이션을 계기로 응용수학에 깊은 흥미를 품어 왔으며, 영문 원서 수학 자료를 읽기 위해 평소 텝스 수준의 독해력을 꾸준히 길러 극한 근사 이론을 원문으로 탐색함. 또한 포스텍 공개 학술 자료에서 다룬 수치적분 아이디어를 수업 발표에 접목하고, 수학 올림피아드 기출의 발상 구조를 응용하여 고난도 정적분 문항을 독창적으로 해결함.',
    textEn: "Showed exceptional mathematical modeling skills by applying limits, continuity, and derivatives to real-world optimization problems. Derived a model minimizing travel distance and energy loss using road curvature and tangent slopes, justifying the sequence of continuity verification→derivative derivation through curve sketching. Compared multiple solution strategies on challenging integral problems to eliminate logical leaps independently. Developed an early interest in applied mathematics after observing numerical simulations at a mother's research lab, and built English reading proficiency comparable to TEPS standards to study limit-approximation texts in the original language. Further integrated numerical integration ideas from POSTECH open lecture materials into class presentations and creatively solved advanced definite integral problems using Olympiad-style problem-solving structures.",
    items: [
      {
        id: 'math_1',
        ruleNum: 14,
        phrase: '→',
        category: '특수문자·화살표 사용 지양',
        reason: '화살표(→, ▶), 별표(★) 등 장식용·기호성 특수문자는 지양하고 자연스러운 줄글로 연결해야 합니다.',
        suggestion: '연속성 검증 이후 미분계수를 도출하는 과정',
        phraseEn: '→',
        categoryEn: 'Prohibited Special Arrow Symbol',
        reasonEn: 'Arrows (→, ▶) and decorative symbols should be replaced with standard prose.',
        suggestionEn: 'continuity verification to derivative derivation',
      },
      {
        id: 'math_2',
        ruleNum: 8,
        phrase: '모친의 연구실',
        category: '부모 사회경제적 배경 암시 금지',
        reason: '부모나 친인척의 직업, 연구실·직장 등 사회경제적 배경을 암시하는 표현은 금지됩니다.',
        suggestion: '교과 독서에서 접한 수치해석 시뮬레이션',
        phraseEn: "mother's research lab",
        categoryEn: 'Prohibited Family Background Clue',
        reasonEn: 'Hints about a parent’s profession or workplace (research lab, hospital, etc.) are strictly forbidden.',
        suggestionEn: 'numerical simulations encountered in class readings',
      },
      {
        id: 'math_3',
        ruleNum: 2,
        phrase: '텝스',
        category: '공인어학시험 명칭 금지',
        reason: '텝스(TEPS) 등 공인어학시험 명칭은 한글 표기라도 학생부에 일체 기재할 수 없습니다.',
        suggestion: '원문 학술 자료를 이해할 수 있는 영어 독해력',
        phraseEn: 'TEPS',
        categoryEn: 'Prohibited Standardized Language Test',
        reasonEn: 'Certified language test names like TEPS, TOEIC, or TOEFL cannot be mentioned.',
        suggestionEn: 'advanced academic English reading skills',
      },
      {
        id: 'math_4',
        ruleNum: 10,
        phrase: '포스텍',
        category: '특정 대학명 연계 금지',
        reason: '특정 대학명(포스텍 등)을 자료나 활동과 연계하여 학생부에 기재할 수 없습니다.',
        suggestion: '공개 학술 강좌의 수치적분 아이디어',
        phraseEn: 'POSTECH',
        categoryEn: 'Prohibited Specific University Name',
        reasonEn: 'Specific university names (POSTECH, Seoul National Univ., etc.) cannot be included.',
        suggestionEn: 'open academic lecture materials',
      },
      {
        id: 'math_5',
        ruleNum: 3,
        phrase: '올림피아드',
        category: '교내·외 대회 명칭 기재 금지',
        reason: '올림피아드, 경시대회 등 교내·외 대회 명칭 및 관련 활동은 세특에 기재할 수 없습니다.',
        suggestion: '고난도 추론 문항의 발상 구조',
        phraseEn: 'Olympiad',
        categoryEn: 'Prohibited Contest Name',
        reasonEn: 'Mentions of olympiads, competitions, or contest prep are not permitted.',
        suggestionEn: 'advanced mathematical reasoning patterns',
      },
    ],
  },
  {
    id: 'sci_chem',
    difficulty: 3,
    subject: '과학',
    subjectEn: 'Science',
    courseName: '화학Ⅰ',
    courseNameEn: 'Chemistry I',
    studentLabel: '세특 06',
    studentLabelEn: 'Sample 06',
    text: '화학 결합의 성질과 동적 평형, 산·염기 중화 반응의 양적 관계를 실험 설계와 정밀한 데이터 분석으로 탐구하는 역량이 탁월함. 완충 용액의 pH 변화 실험에서 CO2 용해 평형이 수용액의 산성도에 미치는 영향을 정량적으로 측정하고, 실험 오차의 원인을 농도 변화와 온도 조건으로 구분해 과학적으로 규명함. 단순한 교과 개념 습득을 넘어 친환경 촉매 반응 효율 개선이라는 주제를 선정해 KCI 등재 문헌의 실험 조건을 참고하였으며, 실험 과정에서 고안한 소형 시약 여과 장치에 대해 실용신안 출원을 준비하기도 함. 방학 중에는 KOCW 대학 공개 강의를 통해 반응 속도론 심화 개념을 추가 탐색하고, 해외 과학 캠프에서 접한 탄소 포집 모형 실험을 학급 주제 탐구 보고서로 확장함. 아울러 지역 환경 정화 및 과학 체험 봉사 활동으로 도지사 표창을 수여받는 등 탐구 역량과 공동체 의식을 두루 보여줌.',
    textEn: "Demonstrated outstanding scientific inquiry by investigating chemical bonding, dynamic equilibrium, and acid-base neutralization through careful experimental design and quantitative analysis. Measured how dissolved CO2 equilibrium shifts solution pH in buffer experiments and scientifically attributed experimental errors to concentration and temperature variations. Moving beyond textbook concepts, studied eco-friendly catalyst efficiency using experimental conditions from KCI-indexed literature, and prepared a utility model application for a compact reagent filtration device devised during lab work. During vacation, explored advanced reaction kinetics through KOCW open university lectures and expanded a carbon-capture model encountered at an overseas science camp into a class inquiry report. Also received a Governor's commendation for local environmental cleanup and science outreach volunteering, showing both academic rigor and civic responsibility.",
    items: [
      {
        id: 'chem_1',
        ruleNum: 5,
        phrase: 'KCI 등재',
        category: '논문·학술지 실적 금지',
        reason: 'KCI 등재, 학술지 게재, 소논문(R&E) 등 전문 논문 실적 관련 표현은 세특에 기재할 수 없습니다.',
        suggestion: '화학 분야 학술 문헌의 실험 조건',
        phraseEn: 'KCI-indexed',
        categoryEn: 'Prohibited Academic Journal Indexing',
        reasonEn: 'Academic journal indexing (KCI), thesis, or paper publication claims are prohibited.',
        suggestionEn: 'peer-reviewed chemistry reference materials',
      },
      {
        id: 'chem_2',
        ruleNum: 6,
        phrase: '실용신안 출원',
        category: '특허·실용신안·지식재산권 금지',
        reason: '특허, 실용신안, 상표 등의 출원 및 등록 추진 실적은 세특 기재 금지 사항입니다.',
        suggestion: '창의적인 소형 시약 여과 장치 설계 활동',
        phraseEn: 'utility model application',
        categoryEn: 'Prohibited IP / Utility Model Filing',
        reasonEn: 'Filings or registrations for patents, utility models, trademarks, or designs are banned.',
        suggestionEn: 'creative laboratory apparatus design',
      },
      {
        id: 'chem_3',
        ruleNum: 13,
        phrase: 'KOCW',
        category: '온라인 공개강좌 기재 금지',
        reason: 'K-MOOC, KOCW, Coursera 등 온라인 공개강좌 수강 내용은 세특에 입력할 수 없습니다.',
        suggestion: '교과 심화 반응 속도론 자기주도 탐색',
        phraseEn: 'KOCW',
        categoryEn: 'Prohibited MOOC / Online Course',
        reasonEn: 'Online open courses like KOCW, K-MOOC, or Coursera cannot be entered in subject records.',
        suggestionEn: 'self-directed study of reaction kinetics',
      },
      {
        id: 'chem_4',
        ruleNum: 7,
        phrase: '해외 과학 캠프',
        category: '해외 활동 실적 금지',
        reason: '해외 캠프, 해외 연수, 교환학생 등 해외 활동 실적은 학생부에 기재할 수 없습니다.',
        suggestion: '교내 탐구에서 접한 탄소 포집 모형 실험',
        phraseEn: 'overseas science camp',
        categoryEn: 'Prohibited Overseas Activity',
        reasonEn: 'Overseas camps, study trips, and international programs cannot be listed.',
        suggestionEn: 'class environmental modeling project',
      },
      {
        id: 'chem_5',
        ruleNum: 4,
        phrase: '도지사 표창',
        category: '교외상·외부 표창 기재 금지',
        reason: '도지사 표창 등 학교 밖 기관에서 받은 교외 표창 및 외부 실적은 서술형 항목에 기재할 수 없습니다.',
        suggestion: '문구 삭제 (지역 환경 봉사에서의 성실성 중심 서술)',
        phraseEn: "Governor's commendation",
        categoryEn: 'Prohibited External Commendation',
        reasonEn: 'Off-campus awards and external government or organization commendations are prohibited.',
        suggestionEn: 'Remove commendation and focus on community service participation',
      },
    ],
  },
];

function buildSpans(text: string, items: RawItem[], lang: AppLang): ForbiddenSpanSpec[] {
  return items.map((item) => {
    const phrase = lang === 'en' ? item.phraseEn : item.phrase;
    const category = lang === 'en' ? item.categoryEn : item.category;
    const reason = lang === 'en' ? item.reasonEn : item.reason;
    const suggestion = lang === 'en' ? item.suggestionEn : item.suggestion;
    const idx = text.indexOf(phrase);
    if (idx === -1) {
      throw new Error(`Phrase "${phrase}" (${lang}) not found in sample`);
    }
    return {
      id: item.id,
      phrase,
      ruleNum: item.ruleNum,
      category,
      reason,
      suggestion,
      start: idx,
      end: idx + phrase.length - 1,
    };
  });
}

export const SETEUK_SAMPLES: SeteukSample[] = RAW_SAMPLES.map((raw) => ({
  id: raw.id,
  difficulty: raw.difficulty,
  subject: raw.subject,
  subjectEn: raw.subjectEn,
  courseName: raw.courseName,
  courseNameEn: raw.courseNameEn,
  studentLabel: raw.studentLabel,
  studentLabelEn: raw.studentLabelEn,
  text: raw.text,
  textEn: raw.textEn,
  forbiddenSpans: buildSpans(raw.text, raw.items, 'ko'),
  forbiddenSpansEn: buildSpans(raw.textEn, raw.items, 'en'),
}));

export interface LocalizedSeteukSample {
  id: string;
  difficulty: DifficultyLevel;
  subject: string;
  courseName: string;
  studentLabel: string;
  text: string;
  forbiddenSpans: ForbiddenSpanSpec[];
}

export function getLocalizedSample(sample: SeteukSample, lang: AppLang): LocalizedSeteukSample {
  if (lang === 'en') {
    return {
      id: sample.id,
      difficulty: sample.difficulty,
      subject: sample.subjectEn,
      courseName: sample.courseNameEn,
      studentLabel: sample.studentLabelEn,
      text: sample.textEn,
      forbiddenSpans: sample.forbiddenSpansEn,
    };
  }
  return {
    id: sample.id,
    difficulty: sample.difficulty,
    subject: sample.subject,
    courseName: sample.courseName,
    studentLabel: sample.studentLabel,
    text: sample.text,
    forbiddenSpans: sample.forbiddenSpans,
  };
}

export function getDifficultyLabel(difficulty: DifficultyLevel, lang: AppLang): string {
  if (lang === 'en') {
    if (difficulty === 1) return 'Difficulty: Easy';
    if (difficulty === 2) return 'Difficulty: Medium';
    return 'Difficulty: Hard';
  }
  if (difficulty === 1) return '난이도 하';
  if (difficulty === 2) return '난이도 중';
  return '난이도 상';
}

/**
 * Draw 1 random Seteuk sample across all 6 subjects.
 * Every sample contains 5 forbidden items.
 */
export function drawRandomSingleSeteuk(
  difficultyFilter: DifficultyLevel | 'all' = 'all'
): SeteukSample {
  const pool =
    difficultyFilter === 'all'
      ? SETEUK_SAMPLES
      : SETEUK_SAMPLES.filter((s) => s.difficulty === difficultyFilter);
  const effectivePool = pool.length > 0 ? pool : SETEUK_SAMPLES;
  return effectivePool[Math.floor(Math.random() * effectivePool.length)];
}

export interface TextRange {
  start: number; // inclusive char index
  end: number;   // inclusive char index
}

export function mergeRanges(ranges: TextRange[]): TextRange[] {
  if (ranges.length === 0) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: TextRange[] = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr.start <= prev.end + 1) {
      prev.end = Math.max(prev.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export interface SampleEvaluation {
  sampleId: string;
  foundIds: string[];
  missedIds: string[];
  highlightedCharsCount: number;
  matchedForbiddenCharsCount: number;
}

export interface RoundEvaluation {
  foundCount: number;
  totalCount: number;
  accuracyPct: number;
  bySample: Record<string, SampleEvaluation>;
}

export function evaluateRoundHighlights(
  samples: LocalizedSeteukSample[],
  highlightsBySample: Record<string, TextRange[]>
): RoundEvaluation {
  let foundCount = 0;
  let totalCount = 0;
  let totalHighlightedChars = 0;
  let totalMatchedForbiddenChars = 0;
  const bySample: Record<string, SampleEvaluation> = {};

  for (const sample of samples) {
    const ranges = mergeRanges(highlightsBySample[sample.id] || []);
    const highlightedSet = new Set<number>();
    for (const r of ranges) {
      for (let i = r.start; i <= r.end; i++) {
        highlightedSet.add(i);
      }
    }

    const foundIds: string[] = [];
    const missedIds: string[] = [];
    const forbiddenCharSet = new Set<number>();

    for (const span of sample.forbiddenSpans) {
      totalCount += 1;
      const spanLen = span.end - span.start + 1;
      let overlap = 0;
      for (let i = span.start; i <= span.end; i++) {
        forbiddenCharSet.add(i);
        if (highlightedSet.has(i)) {
          overlap += 1;
        }
      }
      const required = Math.max(1, Math.ceil(spanLen * 0.45));
      if (overlap >= required) {
        foundCount += 1;
        foundIds.push(span.id);
      } else {
        missedIds.push(span.id);
      }
    }

    let matchedCharsInSample = 0;
    highlightedSet.forEach((idx) => {
      if (forbiddenCharSet.has(idx)) {
        matchedCharsInSample += 1;
      }
    });

    totalHighlightedChars += highlightedSet.size;
    totalMatchedForbiddenChars += matchedCharsInSample;

    bySample[sample.id] = {
      sampleId: sample.id,
      foundIds,
      missedIds,
      highlightedCharsCount: highlightedSet.size,
      matchedForbiddenCharsCount: matchedCharsInSample,
    };
  }

  const precision = totalHighlightedChars > 0 ? totalMatchedForbiddenChars / totalHighlightedChars : 0;
  const recall = totalCount > 0 ? foundCount / totalCount : 0;
  const accuracyPct = foundCount === 0 ? 0 : Math.min(100, Math.round((recall * 0.65 + precision * 0.35) * 100));

  return {
    foundCount,
    totalCount,
    accuracyPct,
    bySample,
  };
}
