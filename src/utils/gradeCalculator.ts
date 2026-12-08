import { isLiberalArtSubject } from '../constants';
import { AllGradesData, GradeType, SubjectItem } from '../types';

export const getByteLength = (str: string): number => {
  if (!str) return 0;
  let byteLength = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code === 10) { 
      byteLength += 2; 
    } else if (code > 127) {
      byteLength += 3; 
    } else {
      byteLength += 1; 
    }
  }
  return byteLength;
};

export const calculateGradeFromRank = (
  rank: number | '',
  total: number | '',
  jointCount: number | '' = 1
): { grade9: number | null; grade5: number | null; percentage: number | null } => {
  const r = Number(rank);
  const t = Number(total);
  const j = Number(jointCount) || 1;

  if (!r || !t || r <= 0 || t <= 0 || r > t) {
    return { grade9: null, grade5: null, percentage: null };
  }

  const midRank = r + (j - 1) / 2;
  const ratio = midRank / t;
  const percentage = ratio * 100;

  let grade9 = 9;
  if (ratio <= 0.04) grade9 = 1;
  else if (ratio <= 0.11) grade9 = 2;
  else if (ratio <= 0.23) grade9 = 3;
  else if (ratio <= 0.40) grade9 = 4;
  else if (ratio <= 0.60) grade9 = 5;
  else if (ratio <= 0.77) grade9 = 6;
  else if (ratio <= 0.89) grade9 = 7;
  else if (ratio <= 0.96) grade9 = 8;

  let grade5 = 5;
  if (ratio <= 0.10) grade5 = 1;
  else if (ratio <= 0.34) grade5 = 2;
  else if (ratio <= 0.66) grade5 = 3;
  else if (ratio <= 0.90) grade5 = 4;

  return { grade9, grade5, percentage };
};

export interface TrendAnalysisResult {
  text: string;
  icon: 'up' | 'down' | 'stable' | 'neutral';
}

export const analyzeTrend = (
  gradePoints: { label: string; val: number | null }[]
): TrendAnalysisResult => {
  const validPoints = gradePoints.filter((p) => p.val !== null);
  if (validPoints.length < 2) {
    return {
      text: "분석을 위한 성적 데이터가 부족합니다. 각 학년별 성적을 기입해주세요.",
      icon: "neutral",
    };
  }

  const first = validPoints[0];
  const last = validPoints[validPoints.length - 1];
  const diff = (first.val as number) - (last.val as number); // lower number in grade means better grade!

  if (diff > 0.15) {
    return {
      text: "학년이 갈수록 등급이 낮아지는(성적이 상승하는) 대표적인 '지속 우상향(학업 성취도 개선형)' 흐름입니다. 대입 학생부 종합전형에서 학업 주도성과 발전 가능성 부문에서 매우 긍정적인 정성 평가를 받을 확률이 높습니다.",
      icon: "up",
    };
  } else if (diff < -0.15) {
    return {
      text: "학년이 올라갈수록 등급 수치가 올라가는 '우하향(학업 관리 보완 필요형)' 흐름이 감지되었습니다. 3학년 1학기 최종 내신 및 주력 선택과목들의 성적 방어가 필요하며, 학생부 기재 내용(세특)을 통해 학업적 성실성을 추가 보강하는 보완 전략이 요구됩니다.",
      icon: "down",
    };
  } else {
    return {
      text: "일정한 내신 등급 구간을 유지하는 '성적 안정형(지속 유지형)' 흐름입니다. 급격한 편차 없이 성실함을 꾸준히 증명하고 있으므로, 전공 핵심 권장 과목의 이수 여부와 성취도 수준이 입시 성공의 핵심 열쇠가 될 것입니다.",
      icon: "stable",
    };
  }
};

export const getGradesTabSubjects = (
  allGradesData: AllGradesData,
  grade: GradeType
): SubjectItem[] => {
  const activeSubjects = allGradesData[grade]?.subjects || [];
  if (grade !== '1') return activeSubjects;

  const splitSubjects: SubjectItem[] = [];
  activeSubjects.forEach((sub) => {
    const targetNamesToSplit = [
      "공통국어",
      "공통수학",
      "공통영어",
      "통합사회",
      "통합과학",
    ];
    if (targetNamesToSplit.includes(sub.name)) {
      splitSubjects.push({
        id: `${sub.id}_1`,
        name: `${sub.name}1`,
        limit: sub.limit,
        content: sub.content,
        isSplit: true,
      });
      splitSubjects.push({
        id: `${sub.id}_2`,
        name: `${sub.name}2`,
        limit: sub.limit,
        content: sub.content,
        isSplit: true,
      });
    } else {
      splitSubjects.push(sub);
    }
  });
  return splitSubjects;
};

export const calculateGPAByGrade = (
  allGradesData: AllGradesData,
  targetGrade: GradeType
) => {
  const currentGrades = allGradesData[targetGrade]?.grades || {};
  const activeSubjects = allGradesData[targetGrade]?.subjects || [];

  const processingSubjects: { id: string; name: string }[] = [];
  if (targetGrade === '1') {
    activeSubjects.forEach((sub) => {
      const targetNamesToSplit = [
        "공통국어",
        "공통수학",
        "공통영어",
        "통합사회",
        "통합과학",
      ];
      if (targetNamesToSplit.includes(sub.name)) {
        processingSubjects.push({ id: `${sub.id}_1`, name: `${sub.name}1` });
        processingSubjects.push({ id: `${sub.id}_2`, name: `${sub.name}2` });
      } else {
        processingSubjects.push(sub);
      }
    });
  } else {
    processingSubjects.push(...activeSubjects);
  }

  let count9 = 0;
  let sumGrades9 = 0;
  let count5 = 0;
  let sumGrades5 = 0;

  processingSubjects.forEach((sub) => {
    if (!isLiberalArtSubject(sub.name)) {
      const subGrade = currentGrades[sub.id] || {
        units: '',
        rank: '',
        total: '',
        joint: 1,
      };
      const { grade9, grade5 } = calculateGradeFromRank(
        subGrade.rank,
        subGrade.total,
        subGrade.joint
      );

      if (grade9 !== null) {
        count9 += 1;
        sumGrades9 += grade9;
      }
      if (grade5 !== null) {
        count5 += 1;
        sumGrades5 += grade5;
      }
    }
  });

  const average9 =
    count9 > 0 ? Number((sumGrades9 / count9).toFixed(2)) : null;
  const average5 =
    count5 > 0 ? Number((sumGrades5 / count5).toFixed(2)) : null;

  return { average9, average5, count9, count5, totalUnits9: count9, totalUnits5: count5 };
};
