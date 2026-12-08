import React from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { GUIDELINES_17, AppLang } from '../data/seteukSamples';

interface Guidelines17ModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: AppLang;
}

export const Guidelines17Modal: React.FC<Guidelines17ModalProps> = ({
  isOpen,
  onClose,
  lang = 'ko',
}) => {
  if (!isOpen) return null;

  const isEn = lang === 'en';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidelines-17-title"
    >
      <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="guidelines-17-title" className="text-base md:text-lg font-bold text-slate-900 truncate">
                {isEn
                  ? '17 Prohibited Items in Student Records'
                  : '교육부 학생부 기재요령 17대 기재금지 사항 표'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEn
                  ? 'Highlight any phrases in the student record that violate these 17 guidelines.'
                  : '세특 문장에서 아래 17가지 기준에 위배되는 표현을 찾아 형광펜으로 칠해주세요.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close 17 prohibited rules modal' : '17대 기재금지 사항 표 닫기'}
            className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable 17 Guidelines Table/Grid */}
        <div className="overflow-y-auto p-5 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {GUIDELINES_17.map((item) => (
              <div
                key={item.num}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
              >
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-bold font-mono tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                  {item.num}
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {isEn ? item.titleEn : item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isEn ? item.descEn : item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 font-medium">
            {isEn
              ? '17 Rules · Ministry of Education Record Guidelines'
              : '총 17개 항목 · 교육부 학교생활기록부 기재요령 기준'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Close' : '닫기'}
          </button>
        </div>
      </div>
    </div>
  );
};
