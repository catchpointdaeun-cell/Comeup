import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Lock, LogOut, AlertCircle } from 'lucide-react';

interface AppLockScreenProps {
  pinCode: string;
  customId: string;
  onUnlock: () => void;
  onLogout: () => void;
}

export const AppLockScreen: React.FC<AppLockScreenProps> = ({
  pinCode,
  customId,
  onUnlock,
  onLogout,
}) => {
  const [inputPin, setInputPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  // Synchronous ref to prevent missed or delayed inputs during fast consecutive taps
  const pinRef = useRef('');
  const isProcessingRef = useRef(false);

  const handleNumClick = useCallback((numStr: string) => {
    if (isProcessingRef.current) return;
    if (pinRef.current.length >= 4) return;

    const nextPin = pinRef.current + numStr;
    pinRef.current = nextPin;
    setInputPin(nextPin);
    setErrorMessage('');

    // Check when exactly 4 digits entered
    if (nextPin.length === 4) {
      if (nextPin === pinCode) {
        isProcessingRef.current = true;
        setTimeout(() => {
          onUnlock();
        }, 50);
      } else {
        isProcessingRef.current = true;
        setIsShaking(true);
        setErrorMessage('비밀번호가 일치하지 않습니다.');
        setTimeout(() => {
          pinRef.current = '';
          setInputPin('');
          setIsShaking(false);
          isProcessingRef.current = false;
        }, 400);
      }
    }
  }, [pinCode, onUnlock]);

  const handleDelete = useCallback(() => {
    if (isProcessingRef.current) return;
    const nextPin = pinRef.current.slice(0, -1);
    pinRef.current = nextPin;
    setInputPin(nextPin);
    setErrorMessage('');
  }, []);

  const handleClear = useCallback(() => {
    if (isProcessingRef.current) return;
    pinRef.current = '';
    setInputPin('');
    setErrorMessage('');
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleNumClick(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumClick, handleDelete, handleClear]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f0f4fa] dark:bg-[#0a0f1d] text-slate-900 dark:text-slate-100 select-none transition-colors">
      <div
        className={`max-w-xs w-full text-center space-y-6 p-7 rounded-2xl bg-white dark:bg-[#131b2c] border border-blue-100/90 dark:border-[#1e2a42] shadow-[0_4px_24px_rgba(37,99,235,0.06)] ${
          isShaking ? 'animate-bounce' : ''
        }`}
      >
        {/* Header Icon & Title */}
        <div className="flex flex-col items-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/50 mb-1 shadow-2xs">
            <Lock className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-1.5 justify-center">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">CSSM</span>
            <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 rounded-md border border-blue-200/70 dark:border-blue-900/40">
              CatchPoint
            </span>
          </div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {customId ? `${customId}님 계정` : '화면 잠금 해제'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            비밀번호 4자리를 입력해 주세요.
          </p>
        </div>

        {/* 4 PIN Indicators */}
        <div className="flex justify-center items-center gap-3 py-1">
          {[0, 1, 2, 3].map((index) => {
            const isFilled = inputPin.length > index;
            return (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-100 ${
                  isFilled
                    ? 'bg-blue-600 dark:bg-blue-400 scale-110 shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        <div className="h-4">
          {errorMessage && (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1 animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5" />
              {errorMessage}
            </p>
          )}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[230px] mx-auto pt-1 touch-manipulation select-none">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleNumClick(num)}
              className="w-16 h-14 rounded-xl bg-slate-50 hover:bg-slate-200 active:bg-slate-900 active:text-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:active:bg-slate-100 dark:active:text-slate-900 text-slate-900 dark:text-white font-semibold text-lg flex items-center justify-center border border-slate-200/80 dark:border-slate-700 active:scale-95 transition-all duration-75 touch-manipulation select-none"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="w-16 h-14 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium text-xs flex items-center justify-center active:scale-95 transition-all duration-75 touch-manipulation select-none"
          >
            전체 지움
          </button>
          <button
            type="button"
            onClick={() => handleNumClick('0')}
            className="w-16 h-14 rounded-xl bg-slate-50 hover:bg-slate-200 active:bg-slate-900 active:text-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:active:bg-slate-100 dark:active:text-slate-900 text-slate-900 dark:text-white font-semibold text-lg flex items-center justify-center border border-slate-200/80 dark:border-slate-700 active:scale-95 transition-all duration-75 touch-manipulation select-none"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="w-16 h-14 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium text-xs flex items-center justify-center active:scale-95 transition-all duration-75 touch-manipulation select-none"
          >
            지우기
          </button>
        </div>

        {/* Footer actions */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end px-1">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 font-medium transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            로그아웃
          </button>
        </div>
      </div>
    </div>
  );
};
