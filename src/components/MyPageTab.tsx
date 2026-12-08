import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  Camera,
  ImagePlus,
  Trash2,
  Lock,
  KeyRound,
  Check,
  ShieldAlert,
  Moon,
  Sun,
  Layers,
  RotateCcw,
  LogOut,
  AlertTriangle,
  Users,
  Mail,
  Edit3,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Sliders,
  Database,
  Shield,
  GraduationCap,
  Clock,
  X,
  Key,
  FolderCheck,
} from 'lucide-react';
import { GradeType, ByteCalcMode, TeacherVerificationStatus, TeacherClassFolder } from '../types';
import { UserAvatar } from './UserAvatar';

export type MyPageWindow = 'overview' | 'account' | 'security' | 'preferences' | 'data';

interface MyPageTabProps {
  customId: string;
  setCustomId: (id: string) => void;
  avatarUrl: string;
  setAvatarUrl: (url: string) => void;
  grade: GradeType;
  setGrade: (g: GradeType) => void;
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
  onResetCurrentGrade?: () => void;
  onResetAllData?: () => void;
  onLogout: () => void;
  saveToCloud?: () => void;
  userEmail?: string;
  isAdmin?: boolean;
  isTeacher?: boolean;
  teacherVerificationStatus?: TeacherVerificationStatus;
  teacherRevokeReason?: string;
  reportsCount?: number;
  onOpenAdminReportsModal?: () => void;
  setMessage: (msg: { type: string; text: string }) => void;
  onVerifyCurrentPassword?: (currentPass: string) => boolean;
  onChangeEmail?: (newEmail: string) => { success: boolean; message: string } | Promise<{ success: boolean; message: string }>;
  onChangePassword?: (currentPass: string, newPass: string) => { success: boolean; message: string };
  hasExistingPassword?: boolean;
  onPreviewLoadingScreen?: () => void;
  enrolledFolders?: TeacherClassFolder[];
  onJoinClassFolder?: (code: string) => Promise<{ success: boolean; message: string }>;
  onLeaveClassFolder?: (folderId: string) => Promise<void>;
  userId?: string;
}

export const MyPageTab: React.FC<MyPageTabProps> = ({
  customId,
  setCustomId,
  avatarUrl,
  setAvatarUrl,
  grade,
  setGrade,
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
  onResetCurrentGrade,
  onResetAllData,
  onLogout,
  saveToCloud,
  userEmail,
  isAdmin,
  isTeacher,
  teacherVerificationStatus,
  teacherRevokeReason,
  reportsCount = 0,
  onOpenAdminReportsModal,
  setMessage,
  onVerifyCurrentPassword,
  onChangeEmail,
  onChangePassword,
  hasExistingPassword = true,
  onPreviewLoadingScreen,
  enrolledFolders = [],
  onJoinClassFolder,
  onLeaveClassFolder,
  userId,
}) => {
  // Navigation State for the 4 Windows (계정 / 보안 / 앱 환경설정 / 데이터)
  const [activeWindow, setActiveWindow] = useState<MyPageWindow>('overview');

  // 1. Profile State
  const [localCustomId, setLocalCustomId] = useState(customId);
  const [localAvatarUrl, setLocalAvatarUrl] = useState(avatarUrl || '');
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 2. Email Change State
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailChangeError, setEmailChangeError] = useState('');
  const [isSavingEmail, setIsSavingEmail] = useState(false);

  // 3. Password Change State
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [isCurrentPassVerified, setIsCurrentPassVerified] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // 4. App Lock PIN State
  const [isEditingPin, setIsEditingPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirmInput, setPinConfirmInput] = useState('');
  const [pinError, setPinError] = useState('');
  const confirmInputRef = useRef<HTMLInputElement | null>(null);

  // 5. Class Join State & Rejection Notice State
  const [classCodeInput, setClassCodeInput] = useState('');
  const [classJoinLoading, setClassJoinLoading] = useState(false);
  const [leavingFolderId, setLeavingFolderId] = useState<string | null>(null);
  const [confirmLeaveFolderId, setConfirmLeaveFolderId] = useState<string | null>(null);
  const [classJoinMsg, setClassJoinMsg] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });
  const [dismissedRejection, setDismissedRejection] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && userId) {
      return localStorage.getItem(`catchpoint_dismissed_teacher_rejection_${userId}`) === 'true';
    }
    return false;
  });
  const revokeDismissKey = userId
    ? `catchpoint_dismissed_teacher_revocation_${userId}_${teacherRevokeReason || ''}`
    : '';
  const [dismissedRevocation, setDismissedRevocation] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && revokeDismissKey) {
      return localStorage.getItem(revokeDismissKey) === 'true';
    }
    return false;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && revokeDismissKey) {
      setDismissedRevocation(localStorage.getItem(revokeDismissKey) === 'true');
    }
  }, [revokeDismissKey]);

  const handleDismissRejection = () => {
    setDismissedRejection(true);
    if (userId) {
      localStorage.setItem(`catchpoint_dismissed_teacher_rejection_${userId}`, 'true');
    }
  };

  const handleDismissRevocation = () => {
    setDismissedRevocation(true);
    if (revokeDismissKey) {
      localStorage.setItem(revokeDismissKey, 'true');
    }
  };

  const handleJoinClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCodeInput.trim() || !onJoinClassFolder) return;
    setClassJoinLoading(true);
    setClassJoinMsg({ type: '', text: '' });
    try {
      const res = await onJoinClassFolder(classCodeInput.trim());
      if (res.success) {
        setClassJoinMsg({ type: 'success', text: res.message });
        setClassCodeInput('');
      } else {
        setClassJoinMsg({ type: 'error', text: res.message });
      }
    } catch (err: any) {
      setClassJoinMsg({ type: 'error', text: err?.message || '반 참여 처리 중 오류가 발생했습니다.' });
    } finally {
      setClassJoinLoading(false);
    }
  };

  const handleConfirmLeaveClass = async (folderId: string, folderName: string) => {
    if (!onLeaveClassFolder || leavingFolderId) return;
    setLeavingFolderId(folderId);
    setClassJoinMsg({ type: '', text: '' });
    try {
      await onLeaveClassFolder(folderId);
      setConfirmLeaveFolderId(null);
      setClassJoinMsg({ type: 'success', text: `'${folderName}' 반에서 나갔습니다.` });
    } catch (err: any) {
      setClassJoinMsg({ type: 'error', text: err?.message || '반 나가기 처리 중 오류가 발생했습니다.' });
    } finally {
      setLeavingFolderId(null);
    }
  };

  useEffect(() => {
    setLocalCustomId(customId);
    setLocalAvatarUrl(avatarUrl || '');
  }, [customId, avatarUrl]);

  // Handle Profile Photo Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: '사진 용량은 5MB 이하여야 합니다.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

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
          setAvatarUrl(compressedDataUrl);
          onSaveProfile(localCustomId || customId, shareGrades, compressedDataUrl);
          setMessage({ type: 'success', text: '프로필 사진이 성공적으로 변경되었습니다.' });
          setTimeout(() => setMessage({ type: '', text: '' }), 3000);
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
    setAvatarUrl('');
    onSaveProfile(localCustomId || customId, shareGrades, '');
    setMessage({ type: 'success', text: '기본 프로필 아이콘으로 복원되었습니다.' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    const finalId = localCustomId.trim() || '학생';
    setCustomId(finalId);
    onSaveProfile(finalId, shareGrades, localAvatarUrl);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
    setMessage({ type: 'success', text: '아이디(닉네임)가 성공적으로 저장되었습니다.' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  // Handle Email Change Submit
  const handleSaveEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailChangeError('');
    const trimmed = newEmailInput.trim().toLowerCase();

    if (!trimmed) {
      setEmailChangeError('이메일 주소를 입력해 주세요.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setEmailChangeError('올바른 이메일 형식을 입력해 주세요. (예: user@example.com)');
      return;
    }

    if (userEmail && userEmail.toLowerCase() === trimmed) {
      setEmailChangeError('현재 사용 중인 이메일과 동일합니다.');
      return;
    }

    if (onChangeEmail) {
      setIsSavingEmail(true);
      try {
        const result = await onChangeEmail(trimmed);
        if (result.success) {
          setIsEditingEmail(false);
          setEmailChangeError('');
          setMessage({ type: 'success', text: result.message || '이메일 주소가 성공적으로 변경되었습니다.' });
          setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } else {
          setEmailChangeError(result.message || '이메일 변경에 실패했습니다.');
        }
      } catch (err: any) {
        setEmailChangeError(err?.message || '이메일 변경 처리 중 오류가 발생했습니다.');
      } finally {
        setIsSavingEmail(false);
      }
    } else {
      setIsEditingEmail(false);
      setMessage({ type: 'success', text: '이메일 주소가 변경되었습니다.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  // Step 1: Verify Current Password
  const handleVerifyCurrentPass = () => {
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    if (!currentPasswordInput) {
      setPasswordChangeError('현재 비밀번호를 입력해 주세요.');
      return;
    }

    if (onVerifyCurrentPassword) {
      const isCorrect = onVerifyCurrentPassword(currentPasswordInput);
      if (isCorrect) {
        setIsCurrentPassVerified(true);
        setPasswordChangeError('');
        setPasswordChangeSuccess('현재 비밀번호가 일치합니다. 이제 새 비밀번호를 설정할 수 있습니다.');
      } else {
        setIsCurrentPassVerified(false);
        setPasswordChangeError('현재 비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
      }
    } else {
      setIsCurrentPassVerified(true);
    }
  };

  // Step 2: Save New Password
  const handleSaveNewPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    if (hasExistingPassword && !isCurrentPassVerified) {
      setPasswordChangeError('먼저 현재 비밀번호를 확인해 주세요.');
      return;
    }

    if (!newPasswordInput || newPasswordInput.length < 4) {
      setPasswordChangeError('새 비밀번호는 최소 4자리 이상이어야 합니다.');
      return;
    }

    if (hasExistingPassword && newPasswordInput === currentPasswordInput) {
      setPasswordChangeError('새 비밀번호는 기존 비밀번호와 다른 비밀번호여야 합니다.');
      return;
    }

    if (onChangePassword) {
      const res = onChangePassword(currentPasswordInput, newPasswordInput);
      if (res.success) {
        setIsEditingPassword(false);
        setCurrentPasswordInput('');
        setIsCurrentPassVerified(false);
        setNewPasswordInput('');
        setPasswordChangeError('');
        setPasswordChangeSuccess('');
        setMessage({
          type: 'success',
          text: hasExistingPassword
            ? '비밀번호가 성공적으로 변경되었습니다.'
            : '새 비밀번호가 성공적으로 등록되었습니다.',
        });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setPasswordChangeError(res.message || '비밀번호 처리에 실패했습니다.');
      }
    } else {
      setIsEditingPassword(false);
      setMessage({
        type: 'success',
        text: hasExistingPassword
          ? '비밀번호가 안전하게 변경되었습니다.'
          : '새 비밀번호가 안전하게 등록되었습니다.',
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  // Screen Lock PIN Handlers
  const isLockActive = Boolean(appPinCode || isEditingPin);

  const handleToggleLock = () => {
    if (appPinCode) {
      onRemoveAppPinCode();
      setIsEditingPin(false);
      setPinInput('');
      setPinConfirmInput('');
      setPinError('');
    } else {
      if (isEditingPin) {
        setIsEditingPin(false);
        setPinInput('');
        setPinConfirmInput('');
        setPinError('');
      } else {
        setIsEditingPin(true);
        setPinError('');
      }
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4 || !/^\d{4}$/.test(pinInput)) {
      setPinError('화면 잠금 번호는 숫자 4자리여야 합니다.');
      return;
    }
    if (pinInput !== pinConfirmInput) {
      setPinError('잠금 번호가 일치하지 않습니다.');
      return;
    }
    onSetAppPinCode(pinInput);
    setIsEditingPin(false);
    setPinInput('');
    setPinConfirmInput('');
    setPinError('');
  };

  const isCustomPhoto = Boolean(
    localAvatarUrl &&
      (localAvatarUrl.startsWith('data:image') ||
        localAvatarUrl.startsWith('http') ||
        localAvatarUrl.startsWith('blob:'))
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-in fade-in duration-200">
      {/* ======================================================== */}
      {/* [상단 프로필 영역] 설정 기능 없이 오직 프로필 사진과 아이디만 표시 */}
      {/* ======================================================== */}
      <section className="p-4 sm:p-6 md:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-xs relative overflow-hidden">
        {/* Soft decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-500/5 via-indigo-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-center justify-between gap-5 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
            {/* 프로필 사진만 깔끔하게 노출 */}
            <div className="relative">
              <UserAvatar
                avatarUrl={localAvatarUrl}
                name={localCustomId || customId}
                size="xl"
                className="ring-4 ring-blue-500/10 dark:ring-blue-400/20 shadow-sm"
              />
            </div>

            {/* 아이디 & 계정 상태만 깔끔하게 노출 */}
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {localCustomId || customId || '학생'}
                </h2>
                {isAdmin && (
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-900/40">
                    관리자
                  </span>
                )}
                {isTeacher && (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-900/40 flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" />
                    선생님
                  </span>
                )}
                {teacherVerificationStatus === 'pending' && (
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200/60 dark:border-amber-900/40 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    선생님 인증 대기
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {userEmail || '이메일 미등록'}
              </p>
            </div>
          </div>

          {/* 로그아웃 및 관리자 버튼 */}
          <div className="flex items-center gap-2">
            {isAdmin && onOpenAdminReportsModal && (
              <button
                type="button"
                onClick={onOpenAdminReportsModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-amber-700 dark:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-xs font-semibold border border-amber-200 dark:border-amber-900/50 transition-colors cursor-pointer"
              >
                <span>신고 내역</span>
                {reportsCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {reportsCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/30 text-xs font-semibold border border-slate-200/70 dark:border-slate-700/80 transition-colors cursor-pointer"
              title="로그아웃"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>로그아웃</span>
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* [메뉴 창 네비게이션 또는 서브 창] */}
      {/* ======================================================== */}

      {/* 1. OVERVIEW: 4개의 메인 창 카드 (계정 / 보안 / 앱 환경설정 / 데이터) */}
      {activeWindow === 'overview' && (
        <section className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* 1. 계정 창 카드 */}
            <button
              type="button"
              onClick={() => setActiveWindow('account')}
              className="p-5 rounded-2xl border bg-white hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800/60 border-slate-200/90 dark:border-slate-800 text-left transition-all duration-200 group cursor-pointer shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700/60"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      계정
                    </h4>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* 2. 보안 창 카드 */}
            <button
              type="button"
              onClick={() => setActiveWindow('security')}
              className="p-5 rounded-2xl border bg-white hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800/60 border-slate-200/90 dark:border-slate-800 text-left transition-all duration-200 group cursor-pointer shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700/60"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        보안
                      </h4>
                      {appPinCode && (
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
                          PIN 활성
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* 3. 앱 환경설정 창 카드 */}
            <button
              type="button"
              onClick={() => setActiveWindow('preferences')}
              className="p-5 rounded-2xl border bg-white hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800/60 border-slate-200/90 dark:border-slate-800 text-left transition-all duration-200 group cursor-pointer shadow-xs hover:shadow-md hover:border-sky-300 dark:hover:border-sky-700/60"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      앱 환경설정
                    </h4>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* 4. 데이터 창 카드 */}
            <button
              type="button"
              onClick={() => setActiveWindow('data')}
              className="p-5 rounded-2xl border bg-white hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800/60 border-slate-200/90 dark:border-slate-800 text-left transition-all duration-200 group cursor-pointer shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700/60"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      데이터
                    </h4>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </div>

          {/* Student Class Join Card (Visible to students) */}
          {!isTeacher && onJoinClassFolder && (
            <div className="p-5 rounded-2xl border border-indigo-100 dark:border-indigo-950/70 bg-gradient-to-br from-indigo-50/60 via-white to-sky-50/40 dark:from-slate-900 dark:via-[#111827] dark:to-slate-900/90 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                    <Key className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>선생님 반 / 학급 참여</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        학생 전용
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      담당 선생님께서 발급해주신 참여 코드(예: TC-8A2F)를 입력하여 반에 등록하세요.
                    </p>
                  </div>
                </div>
              </div>

              {/* Code Input Form */}
              <form onSubmit={handleJoinClassSubmit} className="flex flex-col sm:flex-row items-center gap-2">
                <div className="relative flex-1 w-full">
                  <Key className="w-4 h-4 text-indigo-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={classCodeInput}
                    onChange={(e) => setClassCodeInput(e.target.value.toUpperCase())}
                    placeholder="참여 코드 입력 (예: TC-8A2F)"
                    maxLength={15}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 tracking-wider uppercase placeholder:normal-case placeholder:tracking-normal placeholder:font-sans"
                  />
                </div>
                <button
                  type="submit"
                  disabled={classJoinLoading || !classCodeInput.trim()}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  {classJoinLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FolderCheck className="w-4 h-4" />
                  )}
                  <span>반 참여하기</span>
                </button>
              </form>

              {classJoinMsg.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    classJoinMsg.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{classJoinMsg.text}</span>
                </div>
              )}

              {/* Enrolled Classes List */}
              {enrolledFolders.length > 0 && (
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    현재 등록된 학급 ({enrolledFolders.length}개)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {enrolledFolders.map((f) => (
                      <div
                        key={f.id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="min-w-0">
                          <h5 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                            {f.name}
                          </h5>
                          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                            담당: {f.teacherName} 선생님
                          </p>
                        </div>
                        {onLeaveClassFolder && (
                          confirmLeaveFolderId === f.id ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={leavingFolderId === f.id}
                                onClick={() => handleConfirmLeaveClass(f.id, f.name)}
                                className="px-2.5 py-1 text-[11px] font-bold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                              >
                                {leavingFolderId === f.id && (
                                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                )}
                                <span>나가기 확인</span>
                              </button>
                              <button
                                type="button"
                                disabled={leavingFolderId === f.id}
                                onClick={() => setConfirmLeaveFolderId(null)}
                                className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmLeaveFolderId(f.id)}
                              className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer shrink-0"
                            >
                              반 나가기
                            </button>
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 2. SUB-WINDOWS (계정 / 보안 / 앱 환경설정 / 데이터) */}
      {activeWindow !== 'overview' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Sub-window Navigation Header with Back button and Quick Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveWindow('overview')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors cursor-pointer self-start py-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>전체 메뉴 창으로 돌아가기</span>
            </button>

            {/* Quick Window Switcher Pills */}
            <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveWindow('account')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeWindow === 'account'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                계정
              </button>
              <button
                type="button"
                onClick={() => setActiveWindow('security')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeWindow === 'security'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                보안
              </button>
              <button
                type="button"
                onClick={() => setActiveWindow('preferences')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeWindow === 'preferences'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                앱 환경설정
              </button>
              <button
                type="button"
                onClick={() => setActiveWindow('data')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeWindow === 'data'
                    ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                데이터
              </button>
            </div>
          </div>

          {/* ======================================================== */}
          {/* WINDOW 1: [계정 창] 프로필, 아이디, 이메일 설정 */}
          {/* ======================================================== */}
          {activeWindow === 'account' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 sm:p-6 md:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold shadow-2xs">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      계정
                    </h3>
                  </div>
                </div>

                {/* 1. 프로필 (프로필 사진 변경 및 관리) */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      프로필 사진
                    </h4>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80">
                    <div className="relative group shrink-0">
                      <UserAvatar
                        avatarUrl={localAvatarUrl}
                        name={localCustomId}
                        size="xl"
                        className="ring-4 ring-blue-500/10 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-1 -right-1 p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
                        title="프로필 사진 등록/변경"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        나만의 프로필 이미지
                      </h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        기록장과 스터디 그룹에서 사용할 프로필 사진을 등록하세요. (최대 5MB)
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          <span>{isCustomPhoto ? '사진 변경하기' : '내 사진 업로드'}</span>
                        </button>

                        {isCustomPhoto && (
                          <button
                            type="button"
                            onClick={handleResetToDefaultAvatar}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>기본 프로필로 복원</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. 아이디 (닉네임) */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      아이디 (닉네임)
                    </h4>
                  </div>

                  <form onSubmit={handleSaveNickname} className="p-3.5 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      앱 내에서 표시될 고유 사용자 아이디를 설정합니다.
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={localCustomId}
                        onChange={(e) => setLocalCustomId(e.target.value)}
                        placeholder="사용자 아이디를 입력하세요"
                        maxLength={20}
                        className="flex-1 min-w-0 px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        className="px-3.5 sm:px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>
                          {isSaved ? '저장됨' : (
                            <>
                              <span className="hidden sm:inline">아이디 </span>저장
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* 3. 이메일 설정 */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                        이메일 설정
                      </h4>
                    </div>

                    {!isEditingEmail && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingEmail(true);
                          setNewEmailInput(userEmail || '');
                          setEmailChangeError('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>이메일 변경</span>
                      </button>
                    )}
                  </div>

                  {!isEditingEmail ? (
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">현재 등록된 로그인 이메일</p>
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                          {userEmail || '등록된 이메일 없음'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSaveEmailSubmit}
                      className="p-5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-blue-200 dark:border-blue-900/60 space-y-3 animate-in fade-in duration-150"
                    >
                      <div>
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                          새 이메일 주소 입력
                        </label>
                      </div>

                      <div>
                        <input
                          type="email"
                          value={newEmailInput}
                          onChange={(e) => {
                            setNewEmailInput(e.target.value);
                            setEmailChangeError('');
                          }}
                          placeholder="예: student@school.com"
                          className="w-full px-3.5 py-2.5 border rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          autoFocus
                        />
                      </div>

                      {emailChangeError && (
                        <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{emailChangeError}</span>
                        </p>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={isSavingEmail}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {isSavingEmail ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>이메일 변경 저장</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingEmail(false);
                            setEmailChangeError('');
                          }}
                          className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl transition-colors cursor-pointer"
                        >
                          취소
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* WINDOW 2: [보안 창] 비밀번호 설정, 화면 잠금 PIN */}
          {/* ======================================================== */}
          {activeWindow === 'security' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 sm:p-6 md:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shadow-2xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      보안
                    </h3>
                  </div>
                </div>

                {/* 1. 비밀번호 설정 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                        비밀번호 설정
                      </h4>
                    </div>

                    {!isEditingPassword && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingPassword(true);
                          setCurrentPasswordInput('');
                          setIsCurrentPassVerified(!hasExistingPassword);
                          setNewPasswordInput('');
                          setPasswordChangeError('');
                          setPasswordChangeSuccess('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>{hasExistingPassword ? '비밀번호 변경' : '새 비밀번호 등록'}</span>
                      </button>
                    )}
                  </div>

                  {!isEditingPassword ? (
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">로그인 암호 상태</p>
                        <span className="text-sm font-bold tracking-widest text-slate-600 dark:text-slate-300 font-mono">
                          {hasExistingPassword ? '••••••••••••' : '설정된 비밀번호 없음'}
                        </span>
                      </div>
                    </div>
                  ) : !hasExistingPassword ? (
                    /* Google 첫 가입 / 비밀번호 미등록 사용자: 새 비밀번호만 바로 입력 */
                    <form
                      onSubmit={handleSaveNewPasswordSubmit}
                      className="p-5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-indigo-200 dark:border-indigo-900/60 space-y-3 animate-in fade-in duration-150"
                    >
                      <div>
                        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                          새 비밀번호 설정 (4자리 이상)
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPass ? 'text' : 'password'}
                            value={newPasswordInput}
                            onChange={(e) => {
                              setNewPasswordInput(e.target.value);
                              setPasswordChangeError('');
                            }}
                            placeholder="새 비밀번호 입력"
                            className="w-full pl-3.5 pr-9 py-2.5 border rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            title={showNewPass ? '비밀번호 숨기기' : '비밀번호 보기'}
                          >
                            {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {passwordChangeError && (
                        <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{passwordChangeError}</span>
                        </p>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>새 비밀번호 등록</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingPassword(false);
                            setNewPasswordInput('');
                            setPasswordChangeError('');
                          }}
                          className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl transition-colors cursor-pointer"
                        >
                          취소
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* 기존 비밀번호가 있는 사용자: 현재 비밀번호 확인 후 새 비밀번호(1개만) 설정 */
                    <div className="p-3.5 sm:p-5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-indigo-200 dark:border-indigo-900/60 space-y-4 animate-in fade-in duration-150">
                      {/* 1단계: 현재 비밀번호 입력 및 확인 */}
                      <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                              isCurrentPassVerified ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'
                            }`}>
                              1
                            </span>
                            <span>현재 비밀번호 확인</span>
                          </label>
                          {isCurrentPassVerified && (
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              비밀번호 일치 확인됨
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="relative flex-1 min-w-0">
                            <input
                              type={showCurrentPass ? 'text' : 'password'}
                              value={currentPasswordInput}
                              disabled={isCurrentPassVerified}
                              onChange={(e) => {
                                setCurrentPasswordInput(e.target.value);
                                setPasswordChangeError('');
                                setPasswordChangeSuccess('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !isCurrentPassVerified) {
                                  e.preventDefault();
                                  handleVerifyCurrentPass();
                                }
                              }}
                              placeholder="현재 비밀번호 입력"
                              className="w-full pl-3.5 pr-9 py-2 border rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-75 disabled:bg-slate-100 dark:disabled:bg-slate-800"
                              autoFocus={!isCurrentPassVerified}
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPass(!showCurrentPass)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                              title={showCurrentPass ? '비밀번호 숨기기' : '비밀번호 보기'}
                            >
                              {showCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          {!isCurrentPassVerified ? (
                            <button
                              type="button"
                              onClick={handleVerifyCurrentPass}
                              className="px-3 sm:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              확인
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setIsCurrentPassVerified(false);
                                setCurrentPasswordInput('');
                                setPasswordChangeError('');
                                setPasswordChangeSuccess('');
                              }}
                              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium text-xs rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              재입력
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 2단계: 새 비밀번호 설정 */}
                      <div
                        className={`p-4 rounded-xl border transition-all ${
                          isCurrentPassVerified
                            ? 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-900/60 shadow-xs'
                            : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60 pointer-events-none'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span
                            className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                              isCurrentPassVerified ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'
                            }`}
                          >
                            2
                          </span>
                          <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            새 비밀번호 설정
                          </label>
                        </div>

                        <form onSubmit={handleSaveNewPasswordSubmit} className="space-y-3">
                          <div className="relative">
                            <input
                              type={showNewPass ? 'text' : 'password'}
                              value={newPasswordInput}
                              disabled={!isCurrentPassVerified}
                              onChange={(e) => {
                                setNewPasswordInput(e.target.value);
                                setPasswordChangeError('');
                              }}
                              placeholder="새 비밀번호 입력 (4자리 이상)"
                              className="w-full pl-3 pr-8 py-2.5 border rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPass(!showNewPass)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          {passwordChangeError && (
                            <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{passwordChangeError}</span>
                            </p>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="submit"
                              disabled={!isCurrentPassVerified}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>비밀번호 변경 완료</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingPassword(false);
                                setCurrentPasswordInput('');
                                setIsCurrentPassVerified(false);
                                setNewPasswordInput('');
                                setPasswordChangeError('');
                              }}
                              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl transition-colors cursor-pointer"
                            >
                              취소
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 화면 잠금 PIN */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>화면 잠금 PIN</span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        앱 실행 시 또는 수동 잠금 시 4자리 PIN 번호 인증을 요구합니다.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-bold transition-colors select-none ${
                          appPinCode
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : isEditingPin
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {appPinCode ? 'ON' : isEditingPin ? '설정 중' : 'OFF'}
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleLock}
                        aria-label="화면 잠금 켜기 및 끄기"
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                          isLockActive ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            isLockActive ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {appPinCode && !isEditingPin && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        화면 잠금 활성화됨 (••••)
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingPin(true);
                            setPinInput('');
                            setPinConfirmInput('');
                            setPinError('');
                          }}
                          className="px-3 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          PIN 번호 변경
                        </button>
                        {onManualLock && (
                          <button
                            type="button"
                            onClick={onManualLock}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>지금 바로 잠그기</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {isEditingPin && (
                    <form
                      onSubmit={handleSavePin}
                      className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>{appPinCode ? '새 4자리 화면 잠금 PIN 변경' : '화면 잠금 4자리 PIN 신규 설정'}</span>
                        </h5>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
                          숫자 4자리를 입력하세요
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            잠금 PIN 번호 (숫자 4자리)
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={pinInput}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setPinInput(val);
                              if (val.length === 4) {
                                confirmInputRef.current?.focus();
                              }
                            }}
                            placeholder="••••"
                            className="w-full px-3 py-2 border rounded-xl text-center text-sm font-bold tracking-widest bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            autoFocus
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            PIN 번호 재확인
                          </label>
                          <input
                            ref={confirmInputRef}
                            type="password"
                            maxLength={4}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={pinConfirmInput}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setPinConfirmInput(val);
                            }}
                            placeholder="••••"
                            className="w-full px-3 py-2 border rounded-xl text-center text-sm font-bold tracking-widest bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {pinError && (
                        <p className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>{pinError}</span>
                        </p>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button
                          type="submit"
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                        >
                          PIN 번호 저장
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingPin(false);
                            setPinInput('');
                            setPinConfirmInput('');
                            setPinError('');
                          }}
                          className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium transition-colors cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-700"
                        >
                          취소
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* WINDOW 3: [앱 환경설정 창] 화면 테마, 그룹 내 내신 성적 실시간 공개, 나이스 글자 수 연산단위 */}
          {/* ======================================================== */}
          {activeWindow === 'preferences' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 sm:p-6 md:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold shadow-2xs">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      앱 환경설정
                    </h3>
                  </div>
                </div>

                {/* 1. 화면 테마 */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                      {isDarkMode ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        화면 테마 (다크 모드)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isDarkMode ? '어두운 테마가 적용되어 있습니다.' : '밝은 테마가 적용되어 있습니다.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      isDarkMode ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isDarkMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* 2. 그룹 내 내신 성적 실시간 공개 */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                      <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        그룹 내 내신 성적 실시간 공개
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        참여 중인 스터디 그룹원들에게 나의 1~3학년 GPA 성적이 표시됩니다.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const toggled = !shareGrades;
                      setShareGrades(toggled);
                      onSaveProfile(localCustomId || customId, toggled, localAvatarUrl);
                      setMessage({
                        type: 'success',
                        text: toggled ? '그룹 내 성적 공개가 켜졌습니다.' : '그룹 내 성적 공개가 꺼졌습니다.',
                      });
                      setTimeout(() => setMessage({ type: '', text: '' }), 2500);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      shareGrades ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        shareGrades ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* 3. 나이스 글자 수 연산단위 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                      <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        나이스 글자 수 연산단위
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {byteCalcMode === 'char'
                          ? '일반 글자수(자) 기준으로 세특 길이를 계산합니다.'
                          : 'NEIS 바이트(한글 3Byte, 영문/공백 1Byte) 기준으로 계산합니다.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center p-0.5 rounded-xl border bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 shrink-0">
                    <button
                      type="button"
                      onClick={() => setByteCalcMode('char')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        byteCalcMode === 'char'
                          ? 'bg-sky-600 text-white shadow-xs font-bold'
                          : 'text-slate-600 hover:text-sky-600 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      일반 글자수
                    </button>
                    <button
                      type="button"
                      onClick={() => setByteCalcMode('byte')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        byteCalcMode === 'byte'
                          ? 'bg-sky-600 text-white shadow-xs font-bold'
                          : 'text-slate-600 hover:text-sky-600 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      바이트 (Byte)
                    </button>
                  </div>
                </div>

                {/* 마스코트 로딩 화면 미리보기 */}
                {onPreviewLoadingScreen && (
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-sky-600 dark:text-sky-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          투명 마스코트 로딩 화면 테스트
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          배경이 투명화된 4가지 캐릭터 로딩 화면을 미리 확인합니다.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onPreviewLoadingScreen}
                      className="px-3.5 py-2 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-bold transition-colors cursor-pointer"
                    >
                      화면 미리보기
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* WINDOW 4: [데이터 창] 학년별 기록 초기화, 전체 생기부 완전 초기화 */}
          {/* ======================================================== */}
          {activeWindow === 'data' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 sm:p-6 md:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shadow-2xs">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      데이터
                    </h3>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                      초기화된 데이터는 복구할 수 없으므로 신중하게 진행해 주세요.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    {onResetCurrentGrade && (
                      <button
                        type="button"
                        onClick={onResetCurrentGrade}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800/80 text-left transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold text-xs mb-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>현재 {grade}학년 기록 초기화</span>
                        </div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-normal leading-relaxed">
                          현재 선택된 {grade}학년의 교과세특 및 창체 활동 내용만 비웁니다.
                        </p>
                      </button>
                    )}

                    {onResetAllData && (
                      <button
                        type="button"
                        onClick={onResetAllData}
                        className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 hover:bg-rose-100/60 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-left transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs mb-1">
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>전체 생기부 데이터 완전 초기화</span>
                        </div>
                        <p className="text-[11px] text-rose-600/70 dark:text-rose-400/60 font-normal leading-relaxed">
                          1~3학년 전체 세특, 창체, 성적 데이터를 모두 초기화합니다.
                        </p>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* [선생님 인증 심사 상태 안내 - 최하단 표시] */}
      {/* ======================================================== */}
      {teacherVerificationStatus === 'rejected' && !dismissedRejection && (
        <div className="p-4 sm:p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 shadow-xs flex items-start justify-between gap-3.5 animate-in fade-in">
          <div className="flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                선생님 계정 인증 심사 결과
              </h5>
              <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                관리자에 의해 선생님 계정이 거절되었습니다. 문제가 있으시다면{' '}
                <a
                  href="mailto:catchpointdaeun@gmail.com"
                  className="underline font-bold text-rose-800 dark:text-rose-200 hover:text-rose-900"
                >
                  catchpointdaeun@gmail.com
                </a>
                으로 연락주세요.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismissRejection}
            className="p-1.5 text-rose-400 hover:text-rose-700 dark:hover:text-rose-200 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer shrink-0"
            title="문구 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {teacherVerificationStatus === 'revoked' && !dismissedRevocation && (
        <div className="p-4 sm:p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 shadow-xs flex items-start justify-between gap-3.5 animate-in fade-in">
          <div className="flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h5 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                선생님 자격 박탈 안내
              </h5>
              <p className="text-xs text-rose-700 dark:text-rose-300 font-medium leading-relaxed">
                관리자에 의해 선생님 자격이 박탈되어 일반(학생) 계정으로 전환되었습니다. 문제가 있으시다면{' '}
                <a
                  href="mailto:catchpointdaeun@gmail.com"
                  className="underline font-bold text-rose-800 dark:text-rose-200 hover:text-rose-900"
                >
                  catchpointdaeun@gmail.com
                </a>
                으로 연락주세요.
              </p>
              {teacherRevokeReason && (
                <div className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-rose-200/80 dark:border-rose-800/60 text-xs text-rose-800 dark:text-rose-200 font-semibold">
                  박탈 사유: {teacherRevokeReason}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismissRevocation}
            className="p-1.5 text-rose-400 hover:text-rose-700 dark:hover:text-rose-200 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer shrink-0"
            title="문구 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {teacherVerificationStatus === 'pending' && (
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 shadow-xs flex items-start gap-3.5 animate-in fade-in">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-amber-900 dark:text-amber-200">
              선생님 계정 인증 심사 진행 중
            </h5>
            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium leading-relaxed">
              제출하신 교원증 또는 재직증명서 서류를 관리자가 확인 중입니다. (인증에 최대 2일 소요될 수 있습니다) 관리자 승인 완료 시 선생님 계정으로 승격됩니다.
            </p>
          </div>
        </div>
      )}

      {isTeacher && (
        <div className="p-4 sm:p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 shadow-xs flex items-start gap-3.5 animate-in fade-in">
          <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              선생님 계정 인증 완료
            </h5>
            <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium leading-relaxed">
              선생님 계정 인증이 완료되었습니다. 학생 지도 및 교과 그룹 활동 기능을 온전히 이용하실 수 있습니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
