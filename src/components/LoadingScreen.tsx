import React, { useState, useEffect } from 'react';

export const MASCOT_IMAGES = [
  '/assets/aistudio/mascot_detective.png',
  '/assets/aistudio/mascot_sleep.png',
  '/assets/aistudio/mascot_music.png',
  '/assets/aistudio/mascot_boba.png',
];

interface LoadingScreenProps {
  message?: string;
  subMessage?: string;
  fullScreen?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = '잠시만 기다려주세요',
  subMessage,
  fullScreen = true,
}) => {
  // Select one random mascot character on mount
  const [mascotSrc] = useState<string>(() => {
    const randomIndex = Math.floor(Math.random() * MASCOT_IMAGES.length);
    return MASCOT_IMAGES[randomIndex];
  });

  return (
    <div
      className={`${
        fullScreen
          ? 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#f8fafc]/95 dark:bg-[#090d16]/95 backdrop-blur-md'
          : 'flex flex-col items-center justify-center p-8 min-h-[320px]'
      } transition-colors duration-200 select-none`}
    >
      <div className="flex flex-col items-center text-center space-y-5 max-w-xs animate-in fade-in zoom-in-95 duration-200">
        {/* Mascot Character Container */}
        <div className="relative flex items-center justify-center">
          <div className="w-40 h-40 md:w-48 md:h-48 flex items-center justify-center transition-transform duration-300">
            <img
              src={mascotSrc}
              alt="CSSM CatchPoint Mascot"
              className="w-full h-full object-contain filter drop-shadow-md select-none pointer-events-none"
            />
          </div>

          {/* Gentle ambient glow behind transparent mascot */}
          <div className="absolute inset-2 bg-gradient-to-tr from-blue-400/15 via-indigo-400/10 to-sky-300/15 rounded-full blur-2xl -z-10 pointer-events-none" />
        </div>

        {/* Circular Spinner & Loading Text */}
        <div className="flex flex-col items-center space-y-3">
          {/* Classic Circular Spinning Loader */}
          <div
            className="w-8 h-8 rounded-full border-[3px] border-slate-200 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-400 animate-spin"
            role="status"
            aria-label="로딩 중"
          />

          {/* Text: 잠시만 기다려주세요 */}
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              {message}
            </h3>
            {subMessage ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {subMessage}
              </p>
            ) : (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium tracking-wide">
                CSSM CatchPoint 생기부 매니저
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
