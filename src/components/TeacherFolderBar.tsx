import React, { useState } from 'react';
import {
  FolderPlus,
  Folder,
  FolderOpen,
  Users,
  Key,
  Copy,
  Check,
  Edit2,
  Trash2,
  X,
  UserCheck,
  Info,
  GraduationCap,
} from 'lucide-react';
import { TeacherClassFolder, TeacherFolderStudent } from '../types';

interface TeacherFolderBarProps {
  folders: TeacherClassFolder[];
  activeFolderId: string | null;
  onSelectFolder: (folderId: string) => void;
  onCreateFolder: (name: string) => Promise<void> | void;
  onRenameFolder: (folderId: string, newName: string) => Promise<void> | void;
  onDeleteFolder: (folderId: string) => Promise<void> | void;
  selectedStudent: TeacherFolderStudent | null;
  onSelectStudent: (student: TeacherFolderStudent) => void;
  onDeselectStudent: () => void;
}

export const TeacherFolderBar: React.FC<TeacherFolderBarProps> = ({
  folders,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  selectedStudent,
  onSelectStudent,
  onDeselectStudent,
}) => {
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [showCodeModalFolder, setShowCodeModalFolder] = useState<TeacherClassFolder | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeFolder = folders.find((f) => f.id === activeFolderId) || (folders.length > 0 ? folders[0] : null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await onCreateFolder(newFolderName.trim());
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFolderId || !editName.trim()) return;
    await onRenameFolder(editingFolderId, editName.trim());
    setEditingFolderId(null);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="mb-5 space-y-3">
      {/* 1. Teacher Class Management Container */}
      <div className="rounded-2xl border border-indigo-100 dark:border-indigo-950/80 bg-white dark:bg-[#111827] shadow-xs overflow-hidden">
        {/* Top Header of the Bar */}
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-50/90 via-sky-50/50 to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-[#111827] border-b border-indigo-100/70 dark:border-indigo-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-indigo-950 dark:text-indigo-200">
                  선생님 학급 폴더 관리
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {folders.length}개 반
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                반별 참여 코드를 발급하고 학생들의 생기부 및 성적을 직접 확인·수정합니다.
              </p>
            </div>
          </div>

          {/* Create New Folder Button */}
          {!isCreatingFolder ? (
            <button
              type="button"
              onClick={() => setIsCreatingFolder(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>새 학급 폴더 추가</span>
            </button>
          ) : (
            <form onSubmit={handleCreateSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="폴더 이름 (예: 1학년 3반)"
                className="px-2.5 py-1 text-xs rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500 w-36 sm:w-48"
              />
              <button
                type="submit"
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                생성
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingFolder(false);
                  setNewFolderName('');
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* Folder Tabs list */}
        <div className="p-3 bg-slate-50/50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto flex items-center gap-2">
          {folders.length === 0 ? (
            <div className="py-2 text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1.5 font-medium">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              <span>등록된 학급 폴더가 없습니다. 우측 상단의 '+ 새 학급 폴더 추가' 버튼을 눌러 반을 생성해 보세요!</span>
            </div>
          ) : (
            folders.map((folder) => {
              const isActive = (activeFolder?.id === folder.id);
              const count = folder.students?.length || folder.studentIds?.length || 0;

              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  className={`group relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  {isActive ? (
                    <FolderOpen className="w-4 h-4 text-white" />
                  ) : (
                    <Folder className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                  )}
                  <span>{folder.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {count}명
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Folder Details & Student List */}
        {activeFolder && (
          <div className="p-4 space-y-3.5">
            {/* Active Folder Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              {editingFolderId === activeFolder.id ? (
                <form onSubmit={handleRenameSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="px-2.5 py-1 text-xs font-bold rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 text-xs font-bold rounded-lg bg-indigo-600 text-white cursor-pointer"
                  >
                    수정 저장
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFolderId(null)}
                    className="px-2 py-1 text-xs font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    취소
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>{activeFolder.name}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFolderId(activeFolder.id);
                      setEditName(activeFolder.name);
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="폴더 이름 수정"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  {confirmDeleteFolderId === activeFolder.id ? (
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteFolder(activeFolder.id);
                          setConfirmDeleteFolderId(null);
                        }}
                        className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                      >
                        삭제 확인
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFolderId(null)}
                        className="px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFolderId(activeFolder.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="폴더 삭제"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Unique Join Code Button */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCodeModalFolder(activeFolder)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200/90 dark:border-amber-800/80 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors shadow-2xs cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>반 참여 코드:</span>
                  <span className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-extrabold">
                    {activeFolder.joinCode}
                  </span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold underline ml-0.5">
                    보기/복사
                  </span>
                </button>
              </div>
            </div>

            {/* Students List in Active Folder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  <span>
                    참여 학생 목록 ({activeFolder.students?.length || 0}명)
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    (학생 클릭으로 선택/해제)
                  </span>
                </span>
              </div>

              {!activeFolder.students || activeFolder.students.length === 0 ? (
                <div className="py-6 px-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2 bg-slate-50/50 dark:bg-slate-900/20">
                  <UserCheck className="w-8 h-8 text-indigo-300 dark:text-indigo-700 mx-auto" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    아직 참여한 학생이 없습니다
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    학생들에게 고유 참여 코드{' '}
                    <strong className="text-indigo-600 font-mono">{activeFolder.joinCode}</strong>를 공유하면,
                    학생이 마이페이지에서 코드를 입력하여 반에 등록됩니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCodeModalFolder(activeFolder)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>참여 코드 안내창 열기</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
                  {activeFolder.students.map((student) => {
                    const isStudentActive = selectedStudent?.userId === student.userId;

                    return (
                      <button
                        key={student.userId}
                        type="button"
                        onClick={() => {
                          if (isStudentActive) {
                            onDeselectStudent();
                          } else {
                            onSelectStudent(student);
                          }
                        }}
                        title={isStudentActive ? '다시 클릭하여 선택 해제' : '클릭하여 학생 기록 선택'}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer relative group ${
                          isStudentActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 dark:border-indigo-500 shadow-xs ring-2 ring-indigo-500/20'
                            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-2xs'
                        }`}
                      >
                        {/* Student Avatar */}
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-600">
                          {student.avatarUrl ? (
                            <img src={student.avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-black text-indigo-600 dark:text-indigo-300">
                              {student.customId.slice(0, 1)}
                            </span>
                          )}
                        </div>

                        {/* Student Details */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                              {student.customId}
                            </span>
                            {isStudentActive && (
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                            )}
                          </div>
                          {student.targetDept && (
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                              {student.targetDept}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Class Join Code Modal */}
      {showCodeModalFolder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setShowCodeModalFolder(null)}
        >
          <div
            className="bg-white dark:bg-[#131b2c] border border-amber-200 dark:border-amber-900/60 rounded-3xl w-full max-w-md p-6 shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-xs">
              <Key className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                [{showCodeModalFolder.name}] 반 고유 참여 코드
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                학생들에게 이 코드를 알려주세요. 학생이 마이페이지의 '반 참여' 입력란에 코드를 입력하면 이 폴더에 즉시 등록됩니다.
              </p>
            </div>

            {/* Display Big Code */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border-2 border-dashed border-amber-300 dark:border-amber-800 space-y-2">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                Class Join Code
              </span>
              <div className="text-3xl font-black font-mono tracking-wider text-slate-900 dark:text-white select-all">
                {showCodeModalFolder.joinCode}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyCode(showCodeModalFolder.joinCode)}
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? '참여 코드 복사 완료!' : '참여 코드 1클릭 복사'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCodeModalFolder(null)}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
