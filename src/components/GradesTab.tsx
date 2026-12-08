import React, { useEffect, useRef, useMemo } from 'react';
import { Award, Activity, Users, Info, AlertCircle } from 'lucide-react';
import { AllGradesData, GradeType, TeacherClassFolder, TeacherFolderStudent } from '../types';
import { isLiberalArtSubject } from '../constants';
import {
  calculateGPAByGrade,
  calculateGradeFromRank,
  getGradesTabSubjects,
  analyzeTrend,
} from '../utils/gradeCalculator';
import { TeacherFolderBar } from './TeacherFolderBar';

interface GradesTabProps {
  grade: GradeType;
  allGradesData: AllGradesData;
  isDarkMode: boolean;
  onUpdateGradeData: (
    subId: string,
    field: 'units' | 'rank' | 'total' | 'joint',
    value: number | ''
  ) => void;
  onUpdateAllGrade1Totals: (value: number | '') => void;
  isTeacher?: boolean;
  teacherFolders?: TeacherClassFolder[];
  activeTeacherFolderId?: string | null;
  onSelectTeacherFolder?: (folderId: string) => void;
  onCreateTeacherFolder?: (name: string) => Promise<void> | void;
  onRenameTeacherFolder?: (folderId: string, newName: string) => Promise<void> | void;
  onDeleteTeacherFolder?: (folderId: string) => Promise<void> | void;
  selectedStudent?: TeacherFolderStudent | null;
  onSelectStudent?: (student: TeacherFolderStudent) => void;
  onDeselectStudent?: () => void;
  isLoadingStudentRecords?: boolean;
  studentRecordsLoadError?: string;
  onRetryLoadStudent?: () => void;
}

export const GradesTab: React.FC<GradesTabProps> = ({
  grade,
  allGradesData,
  isDarkMode,
  onUpdateGradeData,
  onUpdateAllGrade1Totals,
  isTeacher,
  teacherFolders = [],
  activeTeacherFolderId = null,
  onSelectTeacherFolder,
  onCreateTeacherFolder,
  onRenameTeacherFolder,
  onDeleteTeacherFolder,
  selectedStudent = null,
  onSelectStudent,
  onDeselectStudent,
  isLoadingStudentRecords = false,
  studentRecordsLoadError = '',
  onRetryLoadStudent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentGradeData = calculateGPAByGrade(allGradesData, grade);
  const subjects = getGradesTabSubjects(allGradesData, grade);

  // Common Total for Grade 1
  const commonTotal1 = useMemo(() => {
    const g1Grades = allGradesData['1']?.grades || {};
    for (const key of Object.keys(g1Grades)) {
      if (g1Grades[key]?.total) {
        return g1Grades[key].total;
      }
    }
    return '';
  }, [allGradesData]);

  const [batchTotalInput, setBatchTotalInput] = React.useState<string>(
    commonTotal1 ? String(commonTotal1) : ''
  );

  // Sync batch input if commonTotal1 or selectedStudent changes externally
  React.useEffect(() => {
    setBatchTotalInput(commonTotal1 ? String(commonTotal1) : '');
  }, [commonTotal1, selectedStudent?.userId]);

  const handleApplyBatchTotal1 = () => {
    const val = batchTotalInput === '' ? '' : Number(batchTotalInput);
    onUpdateAllGrade1Totals(val);
  };

  const gpa1 = calculateGPAByGrade(allGradesData, '1').average9;
  const gpa2 = calculateGPAByGrade(allGradesData, '2').average9;
  const gpa3 = calculateGPAByGrade(allGradesData, '3').average9;

  const gradePoints9 = [
    { label: '고1', val: gpa1 },
    { label: '고2', val: gpa2 },
    { label: '고3', val: gpa3 },
  ];

  const trendAnalysis = analyzeTrend(gradePoints9);

  // Render GPA Trajectory Canvas Chart
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const width = container ? container.clientWidth || 400 : 400;
    const height = 220;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const textColor = isDarkMode ? '#cbd5e1' : '#475569';
    const gridColor = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    const primaryColor = '#4f46e5';

    const margin = { top: 30, right: 40, bottom: 30, left: 40 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    ctx.clearRect(0, 0, width, height);

    const yLevels = [1, 3, 5, 7, 9];
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    yLevels.forEach((level) => {
      const y = margin.top + ((level - 1) / 8) * chartHeight;
      ctx.beginPath();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.moveTo(margin.left, y);
      ctx.lineTo(width - margin.right, y);
      ctx.stroke();

      ctx.fillText(`${level}등급`, margin.left - 8, y);
    });

    const xPositions = [
      margin.left,
      margin.left + chartWidth / 2,
      width - margin.right,
    ];

    const points = [
      { label: '고1', val: gpa1 },
      { label: '고2', val: gpa2 },
      { label: '고3', val: gpa3 },
    ];

    const coordPoints = points.map((p, i) => {
      if (p.val === null) return null;
      const valRatio = (p.val - 1) / 8;
      const y = margin.top + valRatio * chartHeight;
      return { x: xPositions[i], y, label: p.label, val: p.val };
    });

    ctx.beginPath();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let firstPoint = true;
    coordPoints.forEach((pt) => {
      if (pt) {
        if (firstPoint) {
          ctx.moveTo(pt.x, pt.y);
          firstPoint = false;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
    });
    ctx.stroke();

    coordPoints.forEach((pt, i) => {
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(points[i].label, xPositions[i], height - margin.bottom + 8);

      if (pt) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = primaryColor;
        ctx.font = 'extrabold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${pt.val.toFixed(2)}`, pt.x, pt.y - 8);
      }
    });
  }, [gpa1, gpa2, gpa3, isDarkMode]);

  return (
    <div className="space-y-6">
      {/* Teacher Class Folder Management Bar */}
      {isTeacher && onSelectTeacherFolder && onCreateTeacherFolder && onRenameTeacherFolder && onDeleteTeacherFolder && onSelectStudent && onDeselectStudent && (
        <TeacherFolderBar
          folders={teacherFolders}
          activeFolderId={activeTeacherFolderId}
          onSelectFolder={onSelectTeacherFolder}
          onCreateFolder={onCreateTeacherFolder}
          onRenameFolder={onRenameTeacherFolder}
          onDeleteFolder={onDeleteTeacherFolder}
          selectedStudent={selectedStudent}
          onSelectStudent={onSelectStudent}
          onDeselectStudent={onDeselectStudent}
        />
      )}

      {selectedStudent && isLoadingStudentRecords ? (
        <div className="py-16 px-6 rounded-2xl border border-indigo-100 dark:border-indigo-950/70 bg-white dark:bg-slate-900 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {selectedStudent.customId} 학생의 성적 데이터를 불러오는 중입니다...
          </p>
        </div>
      ) : selectedStudent && studentRecordsLoadError ? (
        <div className="py-14 px-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 flex flex-col items-center justify-center gap-3 text-center">
          <AlertCircle className="w-8 h-8 text-rose-500" />
          <p className="text-sm font-bold text-rose-700 dark:text-rose-300">{studentRecordsLoadError}</p>
          {onRetryLoadStudent && (
            <button
              type="button"
              onClick={onRetryLoadStudent}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              다시 불러오기
            </button>
          )}
        </div>
      ) : (
        <>
      {/* 평점 요약 카드리스트 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="p-4 rounded-lg flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
          <div className="space-y-1">
            <span className="text-xs font-semibold flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Award className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              현재 학년 종합 평점 (9등급제)
            </span>
            <p className="text-3xl font-extrabold tracking-tight font-mono tabular-nums text-slate-900 dark:text-white">
              {currentGradeData.average9 !== null ? currentGradeData.average9 : '-'}{' '}
              <span className="text-xs text-slate-500 font-medium font-sans">등급</span>
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              산출 과목 수: {currentGradeData.count9 || 0}개 과목
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-mono font-bold text-base">
            9
          </div>
        </div>

        <div className="p-4 rounded-lg flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
          <div className="space-y-1">
            <span className="text-xs font-semibold flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Award className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              고교학점제 내신 변환 (5등급제)
            </span>
            <p className="text-3xl font-extrabold tracking-tight font-mono tabular-nums text-slate-900 dark:text-white">
              {currentGradeData.average5 !== null ? currentGradeData.average5 : '-'}{' '}
              <span className="text-xs text-slate-500 font-medium font-sans">등급</span>
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              산출 과목 수: {currentGradeData.count5 || 0}개 과목
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-mono font-bold text-base">
            5
          </div>
        </div>
      </div>

      {/* 내신 등급 변화 추이 차트 */}
      <div className="rounded-lg border p-5 bg-white dark:bg-[#111827] border-[#E4E7EC] dark:border-[#1F2937]">
        <div className="mb-4">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-[#20242C] dark:text-white">
            <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>연도별 내신 등급 변화 추이 (1~3학년)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2 flex justify-center bg-slate-50/60 dark:bg-[#0B0F19] p-3 rounded-md border border-[#E4E7EC] dark:border-[#1F2937]">
            <canvas ref={canvasRef} className="max-w-full h-auto" />
          </div>

          <div
            className={`p-4 rounded-md border h-full flex flex-col justify-center ${
              trendAnalysis.icon === 'up'
                ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                : trendAnalysis.icon === 'down'
                ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                : 'bg-slate-50/60 dark:bg-[#0B0F19] border-[#E4E7EC] dark:border-[#1F2937]'
            }`}
          >
            <p className="text-xs leading-relaxed text-[#20242C] dark:text-slate-300 font-medium whitespace-pre-line">
              {trendAnalysis.text}
            </p>
          </div>
        </div>
      </div>

      {/* 과목별 석차 및 응시자 수 등록 테이블 */}
      <div className="rounded-lg border p-5 bg-white dark:bg-[#111827] border-[#E4E7EC] dark:border-[#1F2937] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E4E7EC] dark:border-[#1F2937]">
          <div>
            <h3 className="text-sm font-semibold text-[#20242C] dark:text-white">
              과목별 석차 및 응시자 수 등록
            </h3>
          </div>
        </div>

        {/* 총 학생수 입력 칸 */}
        {grade === '1' && (
          <div className="p-3 sm:p-3.5 rounded-xl border bg-slate-50/70 dark:bg-[#0B0F19] border-[#E4E7EC] dark:border-[#1F2937] flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#20242C] dark:text-slate-100">
              총 학생수
            </span>
            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <input
                  type="number"
                  min="1"
                  value={batchTotalInput}
                  onChange={(e) => setBatchTotalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleApplyBatchTotal1();
                  }}
                  placeholder="예: 250"
                  aria-label="총 학생수 입력"
                  className="w-24 px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border bg-white dark:bg-[#111827] border-[#E4E7EC] dark:border-[#1F2937] text-center outline-none focus:border-blue-500 text-[#20242C] dark:text-white font-medium"
                />
                <span className="ml-1 text-xs text-[#667085] dark:text-[#9CA3AF] mr-2">명</span>
              </div>
              <button
                type="button"
                onClick={handleApplyBatchTotal1}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-xs"
              >
                적용
              </button>
            </div>
          </div>
        )}

        {/* 2, 3학년 안내 문구 */}
        {grade !== '1' && (
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <Info className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              {grade}학년은 선택과목별로 수강 학생 수가 다르므로, 과목별로 '총 응시자'를 각각 입력할 수 있습니다.
            </span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b text-xs font-black text-slate-400 border-slate-100 dark:border-slate-800">
                <th className="py-3 px-3">과목명</th>
                <th className="py-3 px-3 w-36">총 응시자 (명)</th>
                <th className="py-3 px-3 w-28">본인 석차 (등)</th>
                <th className="py-3 px-3 w-28">동석차 수 (명)</th>
                <th className="py-3 px-3 w-28 text-center">9등급제</th>
                <th className="py-3 px-3 w-28 text-center">고교학점제</th>
              </tr>
            </thead>
            <tbody>
              {subjects
                .filter((sub) => !isLiberalArtSubject(sub.name))
                .map((sub) => {
                  const currentGrades = allGradesData[grade]?.grades || {};
                  const subGrade = currentGrades[sub.id] || {
                    units: '',
                    rank: '',
                    total: '',
                    joint: 1,
                  };

                  const effectiveTotal = subGrade.total;

                  const { grade9, grade5, percentage } = calculateGradeFromRank(
                    subGrade.rank,
                    effectiveTotal,
                    subGrade.joint || 1
                  );

                  return (
                    <tr
                      key={sub.id}
                      className="border-b text-sm transition-colors border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-4 px-3 font-bold text-slate-800 dark:text-slate-200">
                        {sub.name}
                      </td>
                      <td className="py-4 px-3">
                        <input
                          type="number"
                          min="1"
                          value={subGrade.total}
                          onChange={(e) =>
                            onUpdateGradeData(
                              sub.id,
                              'total',
                              e.target.value === '' ? '' : Number(e.target.value)
                            )
                          }
                          placeholder={grade === '1' && commonTotal1 ? `${commonTotal1}` : '응시자 수'}
                          className="w-28 px-2.5 py-1.5 text-xs font-bold rounded-lg border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-center outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="py-4 px-3">
                        <input
                          type="number"
                          min="1"
                          value={subGrade.rank}
                          onChange={(e) =>
                            onUpdateGradeData(
                              sub.id,
                              'rank',
                              e.target.value === '' ? '' : Number(e.target.value)
                            )
                          }
                          placeholder="등수"
                          className="w-24 px-2.5 py-1.5 text-xs font-bold rounded-lg border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-center outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="py-4 px-3">
                        <input
                          type="number"
                          min="1"
                          value={subGrade.joint}
                          onChange={(e) =>
                            onUpdateGradeData(
                              sub.id,
                              'joint',
                              e.target.value === '' ? '' : Number(e.target.value)
                            )
                          }
                          placeholder="1"
                          className="w-20 px-2.5 py-1.5 text-xs font-bold rounded-lg border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-center outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="py-4 px-3 text-center">
                        {grade9 !== null ? (
                          <div className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-extrabold text-xs">
                            {grade9}등급
                            {percentage !== null && (
                              <span className="block text-[8px] font-semibold text-slate-400 mt-0.5">
                                {percentage.toFixed(1)}%
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="py-4 px-3 text-center">
                        {grade5 !== null ? (
                          <div className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-extrabold text-xs">
                            {grade5}등급
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
