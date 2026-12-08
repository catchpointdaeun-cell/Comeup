import React from 'react';
import { BookMarked, ShieldAlert, GraduationCap } from 'lucide-react';
import { GradeType } from '../types';

interface HeaderProps {
  grade: GradeType;
  setGrade: (g: GradeType) => void;
  customId?: string;
  avatarUrl?: string;
  isAdmin?: boolean;
  reportsCount?: number;
  pendingTeacherCount?: number;
  onOpenAdminReportsModal?: () => void;
  onOpenTeacherVerificationsModal?: () => void;
  setIsSettingsOpen?: (open: boolean) => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  grade,
  setGrade,
  isAdmin,
  reportsCount = 0,
  pendingTeacherCount = 0,
  onOpenAdminReportsModal,
  onOpenTeacherVerificationsModal,
}) => {
  return (
    <header className="relative z-20 border-b bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800">
      {/* Main Top Bar */}
      <div className="max-w-5xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="w-8 h-8 bg-blue-600 dark:bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs">
            <BookMarked className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                CSSM
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                CatchPoint
              </span>
            </div>
            <span className="text-[10px] font-medium hidden sm:block text-slate-400 dark:text-slate-400">
              학생부 종합 관리 시스템
            </span>
          </div>
        </div>

        {/* Right: Grade Selector & Admin Action */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {isAdmin && onOpenAdminReportsModal && (
            <button
              onClick={onOpenAdminReportsModal}
              className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
              title="어드민 신고 목록 보기"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>신고 관리</span>
              {reportsCount > 0 && (
                <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-mono tabular-nums font-bold">
                  {reportsCount}
                </span>
              )}
            </button>
          )}

          {isAdmin && onOpenTeacherVerificationsModal && (
            <button
              onClick={onOpenTeacherVerificationsModal}
              className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
              title="선생님 가입 인증 목록 및 심사"
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>선생님 인증</span>
              {pendingTeacherCount > 0 && (
                <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-mono tabular-nums font-bold">
                  {pendingTeacherCount}
                </span>
              )}
            </button>
          )}

          {/* Clean Segmented Grade Selector (Directly in Top Bar for all devices) */}
          <div className="flex items-center p-0.5 rounded-lg border bg-slate-100/90 dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-2xs">
            {(['1', '2', '3'] as GradeType[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={`px-3 sm:px-3.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  grade === g
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                고{g}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
