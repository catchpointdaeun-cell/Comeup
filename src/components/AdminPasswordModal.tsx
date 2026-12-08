import React, { useState, useEffect, useRef } from 'react';
import { Lock, X, AlertCircle } from 'lucide-react';

interface AdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lang?: 'ko' | 'en';
}

const ADMIN_PASSWORD = 'CatchAd';

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  lang = 'ko',
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(false);
      setPassword('');
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-lock-title"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 id="admin-lock-title" className="text-sm font-bold text-slate-900">
                {isEn ? 'Admin Verification / 관리자 확인' : '관리자 비밀번호 확인'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEn
                  ? 'Enter password to return to mode select'
                  : '처음 화면으로 돌아가려면 비밀번호를 입력하세요'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-password-input" className="block text-xs font-bold text-slate-700">
              {isEn ? 'Password / 비밀번호' : '관리자 비밀번호'}
            </label>
            <input
              ref={inputRef}
              id="admin-password-input"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder={isEn ? 'Enter admin password' : '비밀번호 입력'}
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
      </div>
    </div>
  );
};
