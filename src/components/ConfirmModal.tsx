import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ConfirmModalProps {
  show: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  show,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="rounded-xl shadow-lg border p-5 max-w-sm w-full bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
        <h4 className="text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500" />
          {title}
        </h4>
        <p className="text-xs mt-2 font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
          {message}
        </p>
        <div className="flex gap-2 mt-5">
          <button
            onClick={onConfirm}
            className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs transition-colors"
          >
            확인
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded-lg font-semibold text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
};
