import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  X,
  Lock,
  KeyRound,
  Check,
  ShieldAlert,
  Camera,
  ImagePlus,
  Trash2,
  User,
  Copy,
} from 'lucide-react';
import { ByteCalcMode } from '../types';
import { UserAvatar } from './UserAvatar';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customId: string;
  setCustomId: (id: string) => void;
  avatarUrl: string;
  setAvatarUrl: (url: string) => void;
  shareGrades: boolean;
  setShareGrades: (share: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  byteCalcMode: ByteCalcMode;
  setByteCalcMode: (mode: ByteCalcMode) => void;
  appPinCode: string;
  onSetAppPinCode: (newPin: string) => void;
  onRemoveAppPinCode: () => void;
  onManualLock?: () => void;
  onSaveProfile: (newId: string, newShare: boolean, newAvatar: string) => void;
  currentGrade?: string;
  onResetCurrentGrade?: () => void;
  onResetAllData?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  customId,
  setCustomId,
  avatarUrl,
  setAvatarUrl,
  shareGrades,
  setShareGrades,
  isDarkMode,
  setIsDarkMode,
  byteCalcMode,
  setByteCalcMode,
  appPinCode,
  onSetAppPinCode,
  onRemoveAppPinCode,
  onManualLock,
  onSaveProfile,
  currentGrade,
  onResetCurrentGrade,
  onResetAllData,
}) => {
  const [localCustomId, setLocalCustomId] = useState(customId);
  const [localAvatarUrl, setLocalAvatarUrl] = useState(avatarUrl || '');
  const [isEditingPin, setIsEditingPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirmInput, setPinConfirmInput] = useState('');
  const [pinError, setPinError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLocalCustomId(customId);
      setLocalAvatarUrl(avatarUrl || '');
      setIsEditingPin(false);
      setPinInput('');
      setPinConfirmInput('');
      setPinError('');
    }
  }, [isOpen, customId, avatarUrl]);

  if (!isOpen) return null;

  const handleComplete = () => {
    const finalId = localCustomId.trim() || customId || '사용자';
    setCustomId(finalId);
    setAvatarUrl(localAvatarUrl);
    onSaveProfile(finalId, shareGrades, localAvatarUrl);
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 240;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setLocalAvatarUrl(compressedDataUrl);
        }
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetToDefaultAvatar = () => {
    setLocalAvatarUrl('');
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4 || !/^\d{4}$/.test(pinInput)) {
      setPinError('비밀번호는 숫자 4자리여야 합니다.');
      return;
    }
    if (pinInput !== pinConfirmInput) {
      setPinError('비밀번호가 일치하지 않습니다.');
      return;
    }
    onSetAppPinCode(pinInput);
    setIsEditingPin(false);
    setPinInput('');
    setPinConfirmInput('');
    setPinError('');
  };

  const handleToggleLock = () => {
    if (appPinCode) {
      onRemoveAppPinCode();
      setIsEditingPin(false);
    } else {
      setIsEditingPin(true);
      setPinError('');
    }
  };

  const isCustomPhoto = Boolean(localAvatarUrl && (localAvatarUrl.startsWith('data:image') || localAvatarUrl.startsWith('http') || localAvatarUrl.startsWith('blob:')));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="rounded-xl border p-5 max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-lg space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Settings className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            프로필 사진 및 시스템 설정
          </h3>
          <button
            onClick={handleComplete}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* 프로필 사진 설정 섹션 */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-indigo-600" />
                프로필 사진
              </h4>
              <span className="text-[11px] font-medium text-slate-400">
                {isCustomPhoto ? '사용자 업로드 사진 사용 중' : '기본 프로필 사용 중'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
              <div className="relative group shrink-0">
                <UserAvatar
                  avatarUrl={localAvatarUrl}
                  name={localCustomId}
                  size="xl"
                  className="ring-4 ring-indigo-500/20 shadow-md"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-transform active:scale-90"
                  title="사진 등록/변경"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 space-y-2.5 text-center sm:text-left">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {localCustomId || '학생'}님의 프로필 사진
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-0.5">
                    내 앨범이나 파일에서 사진을 직접 업로드하거나 기본 프로필을 사용할 수 있습니다. 등록된 사진은 채팅방과 성적표에 적용됩니다.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
                  >
                    <ImagePlus className="w-4 h-4" />
                    {isCustomPhoto ? '사진 변경하기' : '내 사진 업로드'}
                  </button>

                  {isCustomPhoto && (
                    <button
                      type="button"
                      onClick={handleResetToDefaultAvatar}
                      className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      기본 프로필로 변경
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold">내 아이디(닉네임)</h4>
            <input
              type="text"
              value={localCustomId}
              onChange={(e) => {
                setLocalCustomId(e.target.value);
              }}
              placeholder="사용자 닉네임 입력"
              className="w-full px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* App Lock Section (KakaoTalk Style) */}
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
                  <Lock className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                  어플 잠금 비밀번호 (4자리 PIN)
                </h4>
                <p className="text-[11px] text-slate-400 font-medium">
                  앱을 열 때 카카오톡처럼 4자리 암호를 입력하도록 합니다.
                </p>
              </div>
              <button
                onClick={handleToggleLock}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  appPinCode ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    appPinCode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {appPinCode && !isEditingPin && (
              <div className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    암호 잠금 활성화됨 (••••)
                  </span>
                  <button
                    onClick={() => {
                      setIsEditingPin(true);
                      setPinInput('');
                      setPinConfirmInput('');
                      setPinError('');
                    }}
                    className="px-2.5 py-1 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    비밀번호 변경
                  </button>
                </div>
                {onManualLock && (
                  <button
                    onClick={onManualLock}
                    className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    지금 바로 화면 잠그기
                  </button>
                )}
              </div>
            )}

            {isEditingPin && (
              <form onSubmit={handleSavePin} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-slate-600" />
                  {appPinCode ? '새 비밀번호(4자리) 설정' : '비밀번호(4자리) 신규 설정'}
                </h5>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      비밀번호 (4자리)
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full px-3 py-1.5 border rounded-lg text-center text-sm font-bold tracking-widest bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-slate-900"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      비밀번호 재확인
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={pinConfirmInput}
                      onChange={(e) => setPinConfirmInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full px-3 py-1.5 border rounded-lg text-center text-sm font-bold tracking-widest bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                {pinError && (
                  <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    {pinError}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    비밀번호 저장
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingPin(false)}
                    className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors"
                  >
                    취소
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h4 className="text-sm font-bold">그룹 내에 나의 내신성적 실시간 공개</h4>
              <p className="text-[10px] text-slate-400 font-semibold">
                그룹원들에게 내 1~3학년 GPA가 공유됩니다.
              </p>
            </div>
            <button
              onClick={() => {
                const toggled = !shareGrades;
                setShareGrades(toggled);
                const currentId = localCustomId.trim() || customId || '사용자';
                setCustomId(currentId);
                onSaveProfile(currentId, toggled, localAvatarUrl);
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                shareGrades ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  shareGrades ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold">다크 모드 적용</h4>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isDarkMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold">나이스 글자 수 연산 규칙</h4>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              <button
                onClick={() => setByteCalcMode('char')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                  byteCalcMode === 'char'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                    : 'text-slate-400'
                }`}
              >
                일반 글자수
              </button>
              <button
                onClick={() => setByteCalcMode('byte')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                  byteCalcMode === 'byte'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                    : 'text-slate-400'
                }`}
              >
                나이스 바이트 (NEIS)
              </button>
            </div>
          </div>

          {(onResetCurrentGrade || onResetAllData) && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">생기부 데이터 초기화</h4>
              <p className="text-[11px] text-slate-400">
                기존 테스트 데이터나 계정 간 섞인 기록을 비우고 새 서식으로 시작할 수 있습니다.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {onResetCurrentGrade && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onResetCurrentGrade();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors"
                  >
                    고{currentGrade || '현재'}학년 서식 초기화
                  </button>
                )}
                {onResetAllData && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onResetAllData();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
                  >
                    전체 데이터 완전 초기화
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={handleComplete}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            설정 완료
          </button>
        </div>
      </div>
    </div>
  );
};
