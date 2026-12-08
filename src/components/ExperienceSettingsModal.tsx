import React, { useState, useEffect, useRef } from 'react';
import { Lock, Settings, X, AlertCircle, Globe, LogOut } from 'lucide-react';
import { AppLang } from '../data/seteukSamples';

interface ExperienceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLang;
  onChangeLang: (nextLang: AppLang) => void;
  onExitToModeSelect: () => void;
}

const ADMIN_PASSWORD = 'CatchAd';

export const ExperienceSettingsModal: React.FC<ExperienceSettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onChangeLang,
  onExitToModeSelect,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUnlocked(false);
      setPassword('');
      setError(false);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isEn = lang === 'en';

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(false);
      setPassword('');
      setUnlocked(true);
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              {unlocked ? <Settings className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-sm font-bold text-slate-900">
                {unlocked
                  ? isEn
                    ? 'Settings / 설정'
                    : '체험 설정'
                  : isEn
                  ? 'Admin Password / 관리자 확인'
                  : '설정 잠금 해제'}
              </h2>
              <p className="text-xs text-slate-500">
                {unlocked
                  ? isEn
                    ? 'Select language or exit to mode screen'
                    : '언어 선택 및 모드 화면으로 나가기'
                  : isEn
                  ? 'Enter admin password to open settings'
                  : '설정을 열려면 비밀번호를 입력하세요'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : '닫기'}
            className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {!unlocked ? (
          <form onSubmit={handleVerifyPassword} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="settings-password-input" className="block text-xs font-bold text-slate-700">
                {isEn ? 'Admin Password / 관리자 비밀번호' : '관리자 비밀번호'}
              </label>
              <input
                ref={inputRef}
                id="settings-password-input"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                placeholder={isEn ? 'Enter password' : '비밀번호 입력'}
                autoComplete="off"
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-slate-50 focus:bg-white focus:outline-none text-sm font-semibold text-slate-900 transition-colors ${
                  error
                    ? 'border-rose-400 focus:border-rose-600'
                    : 'border-slate-300 focus:border-slate-900'
                }`}
              />
              {error && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 pt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isEn
                      ? 'Incorrect password. / 비밀번호가 일치하지 않습니다.'
                      : '비밀번호가 일치하지 않습니다.'}
                  </span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEn ? 'Cancel' : '취소'}
              </button>
              <button
                type="submit"
                disabled={!password}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-sm font-bold text-white transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isEn ? 'Unlock' : '확인'}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-5">
            {/* 1. 언어 선택 */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Globe className="w-4 h-4 text-slate-500" />
                <span>{isEn ? 'Language / 언어 선택' : '언어 선택'}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => onChangeLang('ko')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    lang === 'ko'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Korea (한국어)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    lang === 'en'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* 2. 나가기 & 닫기 */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                onClick={onExitToModeSelect}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Exit to Mode Select' : '나가기 (모드 선택 화면)'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEn ? 'Done' : '닫기'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
