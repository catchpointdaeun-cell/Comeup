import React, { useState } from 'react';
import { Plus, Trash2, FileText, Camera, AlertCircle } from 'lucide-react';
import { ByteCalcMode, FixedActivities, GradeType, SubjectItem, TeacherClassFolder, TeacherFolderStudent } from '../types';
import { FIXED_STRUCTURE, SELECTABLE_OPTIONAL_SUBJECTS, isLiberalArtSubject } from '../constants';
import { getByteLength } from '../utils/gradeCalculator';
import { RecordOCRModal, OCRTargetInfo } from './RecordOCRModal';
import { TeacherFolderBar } from './TeacherFolderBar';

interface RecordTabProps {
  grade: GradeType;
  subjects: SubjectItem[];
  fixed: FixedActivities;
  byteCalcMode: ByteCalcMode;
  onUpdateSubjectContent: (id: string, value: string) => void;
  onAddSubject: (subjectName: string) => void;
  onDeleteSubject: (id: string, name: string) => void;
  onUpdateFixedField: (field: keyof FixedActivities, value: string) => void;
  onOpenProofreaderForRecord?: (text: string, targetType: 'subject' | 'fixed', targetId: string, targetName: string) => void;
  setMessage: (msg: { type: 'success' | 'error' | ''; text: string }) => void;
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

export const RecordTab: React.FC<RecordTabProps> = ({
  grade,
  subjects,
  fixed,
  byteCalcMode,
  onUpdateSubjectContent,
  onAddSubject,
  onDeleteSubject,
  onUpdateFixedField,
  onOpenProofreaderForRecord,
  setMessage,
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
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');

  // OCR Modal State
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [ocrTarget, setOcrTarget] = useState<OCRTargetInfo | null>(null);

  const handleOpenOCR = (
    type: 'subject' | 'fixed' | 'global',
    id: string | undefined,
    name: string,
    currentContent?: string
  ) => {
    setOcrTarget({ type, id, name, currentContent });
    setOcrModalOpen(true);
  };

  const handleApplyOCRText = (
    type: 'subject' | 'fixed' | 'manual' | 'global',
    id: string,
    newText: string,
    mode: 'replace' | 'append'
  ) => {
    if (type === 'subject') {
      const prev = subjects.find((s) => s.id === id)?.content || '';
      const finalVal =
        mode === 'append' && prev.trim()
          ? `${prev.trim()}\n\n${newText.trim()}`
          : newText.trim();
      onUpdateSubjectContent(id, finalVal);
    } else if (type === 'fixed') {
      const prev = fixed[id as keyof FixedActivities] || '';
      const finalVal =
        mode === 'append' && prev.trim()
          ? `${prev.trim()}\n\n${newText.trim()}`
          : newText.trim();
      onUpdateFixedField(id as keyof FixedActivities, finalVal);
    } else if (type === 'global' || type === 'manual') {
      if (subjects.length > 0) {
        const first = subjects[0];
        const prev = first.content || '';
        const finalVal = mode === 'append' && prev.trim() ? `${prev.trim()}\n\n${newText.trim()}` : newText.trim();
        onUpdateSubjectContent(first.id, finalVal);
      }
    }
    setMessage({
      type: 'success',
      text: `[${ocrTarget?.name || '생기부'}] 사진에서 텍스트를 성공적으로 인식하여 입력했습니다.`,
    });
    setTimeout(() => setMessage({ type: '', text: '' }), 3500);
  };

  const handleApplyMultiSections = (
    sections: Array<{ type: 'subject' | 'fixed'; name: string; content: string }>
  ) => {
    let count = 0;
    sections.forEach((sec) => {
      const rawName = (sec.name || '').trim();
      if (!sec.content || !sec.content.trim()) return;

      const normName = rawName.replace(/\s+/g, '');

      // 1. Check for "행동특성 및 종합의견" (or variations: 행특, 종합의견, 행동특성, 담임의견, 행동발달)
      const isComprehensive =
        normName.includes('행동특성') ||
        normName.includes('종합의견') ||
        normName.includes('행특') ||
        normName.includes('담임의견') ||
        normName.includes('행동발달') ||
        rawName.includes('행동특성');

      if (isComprehensive) {
        onUpdateFixedField('comprehensive', sec.content.trim());
        count++;
        return;
      }

      // 2. Check other fixed activities (창체)
      if (normName.includes('자율')) {
        onUpdateFixedField('autonomous', sec.content.trim());
        count++;
        return;
      }
      if (normName.includes('동아리')) {
        onUpdateFixedField('club', sec.content.trim());
        count++;
        return;
      }
      if (normName.includes('진로')) {
        onUpdateFixedField('career', sec.content.trim());
        count++;
        return;
      }
      if (normName.includes('봉사')) {
        onUpdateFixedField('service', sec.content.trim());
        count++;
        return;
      }

      // 3. Match subject
      const cleanSubjectName = rawName
        .replace(/세부능력\s*및\s*특기사항/g, '')
        .replace(/세부능력/g, '')
        .replace(/특기사항/g, '')
        .replace(/세특/g, '')
        .replace(/[\[\]\(\)]/g, '')
        .trim();

      const cleanNorm = cleanSubjectName.replace(/\s+/g, '');

      const match = subjects.find((s) => {
        const sNorm = s.name.replace(/\s+/g, '');
        return (
          sNorm === cleanNorm ||
          sNorm.includes(cleanNorm) ||
          cleanNorm.includes(sNorm)
        );
      });

      if (match) {
        onUpdateSubjectContent(match.id, sec.content.trim());
        count++;
      } else if (cleanSubjectName && cleanSubjectName.length <= 15) {
        onAddSubject(cleanSubjectName);
        count++;
      }
    });

    setMessage({
      type: 'success',
      text: `생기부 사진에서 ${count}개 영역(과목 세특 및 행동특성·창체)을 성공적으로 자동 분류하여 입력했습니다.`,
    });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleAddSelectedSubject = (subName: string) => {
    if (subjects.some((s) => s.name === subName)) {
      setMessage({ type: 'error', text: `이미 '${subName}' 과목이 리스트에 존재합니다.` });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      setIsAddingSubject(false);
      return;
    }
    onAddSubject(subName);
    setIsAddingSubject(false);
  };

  const handleAddManualSubject = () => {
    const trimmed = newSubjectName.trim();
    if (!trimmed) return;
    handleAddSelectedSubject(trimmed);
    setNewSubjectName('');
  };

  return (
    <div className="space-y-12">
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
            {selectedStudent.customId} 학생의 세특 데이터를 불러오는 중입니다...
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
      {/* 교과 학습 발달 상황 (과목별 세특) */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            교과 학습 발달 상황 (과목별 세특)
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsAddingSubject(!isAddingSubject)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-colors bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              과목 추가 및 선택
            </button>
          </div>
        </div>

        {/* 선택 과목 추가 패널 */}
        {isAddingSubject && (
          <div className="mb-6 p-5 border rounded-xl shadow-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in duration-200">
            {grade !== '1' && SELECTABLE_OPTIONAL_SUBJECTS[grade] && SELECTABLE_OPTIONAL_SUBJECTS[grade].length > 0 && (
              <div>
                <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  추천 선택과목 목록 (클릭 시 자동 추가됨)
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-950">
                  {SELECTABLE_OPTIONAL_SUBJECTS[grade].map((subName, index) => {
                    const isAlreadyAdded = subjects.some((s) => s.name === subName);
                    return (
                      <button
                        key={index}
                        onClick={() => handleAddSelectedSubject(subName)}
                        disabled={isAlreadyAdded}
                        className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                          isAlreadyAdded
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-transparent cursor-not-allowed'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-400 dark:hover:text-blue-300'
                        }`}
                      >
                        {subName} {isAlreadyAdded && '(추가됨)'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={grade !== '1' ? "pt-2 border-t border-slate-100 dark:border-slate-800" : ""}>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                과목 직접 수동 추가
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddManualSubject()}
                  placeholder="예: 고급 수학, 인공지능 기초"
                  className="flex-1 px-3.5 py-2 border rounded-lg font-medium text-xs outline-none bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:ring-blue-400/30"
                  maxLength={25}
                />
                <button
                  onClick={handleAddManualSubject}
                  className="px-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors text-xs cursor-pointer shadow-xs"
                >
                  등록
                </button>
                <button
                  onClick={() => {
                    setIsAddingSubject(false);
                    setNewSubjectName('');
                  }}
                  className="px-3 font-medium rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 과목 리스트 */}
        <div className="grid gap-6">
          {subjects.length === 0 && !isAddingSubject && (
            <div className="py-14 text-center rounded-xl border border-dashed bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="font-semibold text-xs text-slate-400 dark:text-slate-500">등록된 과목 세특란이 없습니다.</p>
            </div>
          )}

          {subjects.map((sub) => {
            const charCount = sub.content ? sub.content.length : 0;
            const byteCount = getByteLength(sub.content || '');
            const currentCount = byteCalcMode === 'char' ? charCount : byteCount;
            const maxLimit = byteCalcMode === 'char' ? sub.limit : sub.limit * 3;
            const isOverLimit = currentCount > maxLimit;
            const isWarning = currentCount >= maxLimit * 0.9;
            const isLiberal = isLiberalArtSubject(sub.name);

            return (
              <div
                key={sub.id}
                className={`rounded-xl border bg-white dark:bg-slate-900 transition-all ${
                  isOverLimit
                    ? 'border-rose-300 dark:border-rose-800/80'
                    : 'border-slate-200/90 dark:border-slate-800 shadow-2xs'
                }`}
              >
                {/* Header of subject card */}
                <div className="px-5 py-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                    <span className="font-bold text-sm tracking-tight">{sub.name} 세부능력 및 특기사항</span>
                    {isLiberal && (
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">
                        (성적 제외)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* OCR Button for this subject */}
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenOCR('subject', sub.id, `${sub.name} 세특`, sub.content)
                      }
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                      title={`${sub.name} 세특 사진을 찍어 본문에 바로 텍스트로 인식 입력합니다`}
                    >
                      <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      사진 인식 입력
                    </button>

                    <div
                      className={`text-[11px] font-mono tabular-nums px-2.5 py-1 rounded-md border ${
                        isOverLimit
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 font-semibold'
                          : isWarning
                          ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 font-medium'
                      }`}
                    >
                      {currentCount} / {maxLimit} {byteCalcMode === 'char' ? '자' : 'Byte'}
                      {isOverLimit && ` (+${currentCount - maxLimit}자)`}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(sub.id, sub.name)}
                      className="text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 transition-colors p-1 cursor-pointer"
                      title="과목 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Direct Textarea - Single Surface without double-box border */}
                <div className="p-4 sm:p-5">
                  <textarea
                    value={sub.content || ''}
                    onChange={(e) => onUpdateSubjectContent(sub.id, e.target.value)}
                    placeholder={`${sub.name} 과목 수업 중 학업 기여 및 탐구 내역을 기입하거나, 상단의 '사진 인식 입력' 버튼을 눌러 사진을 첨부하세요.`}
                    className="w-full h-36 bg-transparent border-none resize-none leading-relaxed font-sans text-sm outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                  />

                  {isOverLimit && (
                    <div className="pt-3 border-t border-rose-100 dark:border-rose-950/60 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      작성된 내용이 나이스 권장 기준({maxLimit}{byteCalcMode === 'char' ? '자' : 'Byte'})을 {currentCount - maxLimit}자 초과했습니다.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 창의적 체험활동 및 행동특성 종합의견 */}
      <section>
        <h3 className="text-base font-bold mb-4 text-slate-900 dark:text-slate-100">
          창의적 체험활동 및 행동특성 종합의견 초안
        </h3>
        <div className="grid gap-6">
          {Object.entries(FIXED_STRUCTURE).map(([key, config]) => {
            const fieldKey = key as keyof FixedActivities;
            const value = fixed[fieldKey] || '';
            const charCount = value.length;
            const byteCount = getByteLength(value);
            const currentCount = byteCalcMode === 'char' ? charCount : byteCount;
            const maxLimit = byteCalcMode === 'char' ? config.limit : config.limit * 3;
            const isOverLimit = currentCount > maxLimit;
            const isWarning = currentCount >= maxLimit * 0.9;

            return (
              <div
                key={key}
                className={`rounded-xl border bg-white dark:bg-slate-900 transition-all ${
                  isOverLimit
                    ? 'border-rose-300 dark:border-rose-800/80'
                    : 'border-slate-200/90 dark:border-slate-800 shadow-2xs'
                }`}
              >
                <div className="px-5 py-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-slate-100 dark:border-slate-800/80">
                  <div className="flex flex-col text-slate-900 dark:text-slate-100">
                    <label className="text-sm font-bold tracking-tight">{config.label}</label>
                    <span className="text-[11px] text-slate-400 dark:text-slate-400 font-normal">{config.tip}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* OCR Button for this fixed activity */}
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenOCR('fixed', key, config.label, value)
                      }
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                      title={`${config.label} 사진을 찍어 본문에 바로 텍스트로 인식 입력합니다`}
                    >
                      <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      사진 인식 입력
                    </button>

                    <div
                      className={`text-[11px] font-mono tabular-nums px-2.5 py-1 rounded-md border ${
                        isOverLimit
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 font-semibold'
                          : isWarning
                          ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 font-medium'
                      }`}
                    >
                      {currentCount} / {maxLimit} {byteCalcMode === 'char' ? '자' : 'Byte'}
                      {isOverLimit && ` (+${currentCount - maxLimit}자)`}
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  <textarea
                    value={value}
                    onChange={(e) => onUpdateFixedField(fieldKey, e.target.value)}
                    placeholder={`${config.placeholder} (또는 상단의 '사진 인식 입력' 버튼을 눌러 사진을 첨부하세요)`}
                    className="w-full h-36 bg-transparent border-none resize-none leading-relaxed font-sans text-sm outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                  />

                  {isOverLimit && (
                    <div className="pt-3 border-t border-rose-100 dark:border-rose-950/60 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      작성된 내용이 나이스 권장 기준({maxLimit}{byteCalcMode === 'char' ? '자' : 'Byte'})을 {currentCount - maxLimit}자 초과했습니다.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Record Photo OCR Modal */}
      <RecordOCRModal
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        target={ocrTarget}
        onApplyText={handleApplyOCRText}
        onApplyMultiSections={handleApplyMultiSections}
        subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
      />
        </>
      )}
    </div>
  );
};
