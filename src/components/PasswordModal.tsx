import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { GroupRoom } from '../types';

interface PasswordModalProps {
  show: boolean;
  targetRoom: GroupRoom | null;
  onJoinRoom: (room: GroupRoom, typedPass: string) => void;
  onClose: () => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  show,
  targetRoom,
  onJoinRoom,
  onClose,
}) => {
  const [typedPassword, setTypedPassword] = useState('');

  if (!show || !targetRoom) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedPassword.trim()) return;
    onJoinRoom(targetRoom, typedPassword);
    setTypedPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="rounded-xl border p-5 max-w-sm w-full bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-lg">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h4 className="text-sm font-bold">비밀번호 입력</h4>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 font-medium">
          [ <span className="font-semibold text-slate-900 dark:text-white">{targetRoom.name}</span> ] 에
          입장하기 위한 비밀번호를 입력해 주세요.
        </p>
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <input
            type="password"
            value={typedPassword}
            onChange={(e) => setTypedPassword(e.target.value)}
            placeholder="비밀번호 입력"
            className="w-full px-3 py-2 border rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!typedPassword.trim()}
              className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer shadow-xs"
            >
              입장하기
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              취소
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
