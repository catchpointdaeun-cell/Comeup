import React, { useState, useRef } from 'react';
import { BookMarked, AlertCircle, Users, Lock, User, ShieldCheck, HelpCircle, Check, Copy, GraduationCap, UploadCloud, FileText, CheckCircle2, Trash2 } from 'lucide-react';

interface AuthScreenProps {
  email: string;
  setEmail: (e: string) => void;
  password: string;
  setPassword: (p: string) => void;
  rememberMe: boolean;
  setRememberMe: (r: boolean) => void;
  message: { type: 'success' | 'error' | ''; text: string };
  onAuthSubmit: (
    type: 'login' | 'signup',
    nickname?: string,
    role?: 'student' | 'teacher',
    teacherFile?: { dataUrl: string; fileName: string }
  ) => void;
  onGoogleLogin?: (
    role?: 'student' | 'teacher',
    teacherFile?: { dataUrl: string; fileName: string }
  ) => void;
  isRedirectChecking?: boolean;
}

const compressImageDataUrl = (rawDataUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const tryCompress = (maxDim: number, quality: number) => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return rawDataUrl;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let result = tryCompress(1400, 0.78);
        if (result.length > 650_000) {
          result = tryCompress(1024, 0.6);
        }
        if (result.length > 650_000) {
          result = tryCompress(800, 0.45);
        }
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
    img.src = rawDataUrl;
  });
};

export const AuthScreen: React.FC<AuthScreenProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  rememberMe,
  setRememberMe,
  message,
  onAuthSubmit,
  onGoogleLogin,
  isRedirectChecking,
}) => {
  const [view, setView] = useState<'login' | 'signup'>('login');
  const [signupRole, setSignupRole] = useState<'student' | 'teacher'>('student');
  const [nickname, setNickname] = useState('');
  const [teacherFile, setTeacherFile] = useState<{ dataUrl: string; fileName: string } | null>(null);
  const [fileError, setFileError] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(file.name);

    if (isImage) {
      if (file.size > 15 * 1024 * 1024) {
        setFileError('이미지 용량은 15MB를 초과할 수 없습니다.');
        return;
      }
    } else if (file.size > 650 * 1024) {
      setFileError('문서 파일(PDF 등)은 최대 650KB까지 첨부 가능합니다. 용량이 크다면 사진(JPG/PNG)으로 캡처하여 첨부해 주세요.');
      return;
    }

    setIsProcessingFile(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let dataUrl = event.target?.result as string;
        if (isImage && dataUrl.length > 450_000) {
          dataUrl = await compressImageDataUrl(dataUrl);
        }
        if (dataUrl.length > 850_000) {
          setFileError('첨부 파일 크기가 너무 큽니다. 더 작은 파일이나 사진으로 다시 시도해 주세요.');
          setTeacherFile(null);
          return;
        }
        setTeacherFile({
          dataUrl,
          fileName: file.name,
        });
      } catch (err) {
        setFileError('첨부 파일을 처리하는 중 오류가 발생했습니다. JPG 또는 PNG 파일로 시도해 주세요.');
      } finally {
        setIsProcessingFile(false);
      }
    };
    reader.onerror = () => {
      setIsProcessingFile(false);
      setFileError('파일을 읽는 중 오류가 발생했습니다.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessingFile) {
      setFileError('파일을 처리 중입니다. 잠시만 기다려 주세요.');
      return;
    }
    if (view === 'signup' && signupRole === 'teacher' && !teacherFile) {
      setFileError('교원증 또는 재직증명서 사진이나 파일을 첨부해 주세요.');
      return;
    }
    onAuthSubmit(view, nickname, signupRole, teacherFile || undefined);
  };

  const handleGoogleButtonClick = () => {
    if (!onGoogleLogin) return;
    if (view === 'signup' && signupRole === 'teacher') {
      if (isProcessingFile) {
        setFileError('파일을 처리 중입니다. 잠시만 기다려 주세요.');
        return;
      }
      if (!teacherFile) {
        setFileError('선생님 회원가입 시 교원증 또는 재직증명서 사진이나 파일을 먼저 첨부해 주세요.');
        return;
      }
      onGoogleLogin('teacher', teacherFile);
      return;
    }
    onGoogleLogin('student');
  };

  const handleFillAdmin = () => {
    setEmail('CPAdMin');
    setPassword('AdCp1600!');
  };

  const handleFillStudent = () => {
    setEmail('student@school.kr');
    setPassword('student1234!');
    setNickname('김학생');
  };

  const handleCopyHostname = () => {
    navigator.clipboard.writeText(window.location.hostname);
    setCopiedDomain(true);
    setTimeout(() => setCopiedDomain(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f0f4fa] dark:bg-[#0a0f1d] text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-md w-full rounded-2xl p-7 border shadow-[0_4px_24px_rgba(37,99,235,0.06)] bg-white dark:bg-[#131b2c] border-blue-100/90 dark:border-[#1e2a42]">
        <div className="flex flex-col items-center mb-6">
          <div className="w-11 h-11 bg-blue-600 dark:bg-blue-600 rounded-xl flex items-center justify-center text-white mb-2.5 shadow-xs">
            <BookMarked className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              CSSM
            </h1>
            <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded-md border border-blue-200/80 dark:border-blue-900/50">
              CatchPoint
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-500 dark:text-slate-400 text-center">
            {view === 'login'
              ? '학생부 종합 관리 및 학업 기록 시스템'
              : '신규 회원 가입 후 학업 기록을 시작하세요'}
          </p>
        </div>

        {/* Redirect Auth Verification Spinner */}
        {isRedirectChecking && (
          <div className="mb-5 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 flex items-center gap-3 text-xs text-indigo-800 dark:text-indigo-200">
            <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin shrink-0" />
            <span>Google 계정 로그인 인증을 확인하고 있습니다...</span>
          </div>
        )}

        {message.text && (
          <div
            className={`p-4 mb-5 rounded-2xl border text-xs font-semibold leading-relaxed flex items-start gap-2.5 ${
              message.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
            }`}
          >
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div>{message.text}</div>

              {message.text.includes('Firebase') && (
                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyHostname}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xs cursor-pointer hover:bg-slate-100"
                  >
                    {copiedDomain ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copiedDomain ? '도메인 복사됨' : '현재 도메인 복사'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Google Login Button */}
        {onGoogleLogin && (
          <div className="mb-4">
            <button
              type="button"
              onClick={handleGoogleButtonClick}
              className="w-full py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 border border-slate-300/80 dark:border-slate-700 rounded-xl font-bold text-xs shadow-xs flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Google 계정으로 계속하기</span>
            </button>
            <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
              구글 로그인 오류 발생 시 크롬, 사파리로 접속해 주세요.
            </p>
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="bg-white dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider absolute">
                또는 이메일/ID로 직접 로그인
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                가입 유형 선택
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setSignupRole('student');
                    setFileError('');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    signupRole === 'student'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>🎓 학생 회원가입</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignupRole('teacher');
                    setFileError('');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    signupRole === 'teacher'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>선생님 회원가입</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              {signupRole === 'teacher' && view === 'signup' ? '선생님 계정 (이메일)' : '이메일 주소 / 관리자 ID'}
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5">
                <Users className="w-4.5 h-4.5 text-slate-400" />
              </div>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={signupRole === 'teacher' && view === 'signup' ? 'teacher@school.kr' : 'student@school.com 또는 관리자 ID'}
                className="w-full pl-11 pr-4 py-2.5 border rounded-xl font-semibold text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              비밀번호
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5">
                <Lock className="w-4.5 h-4.5 text-slate-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full pl-11 pr-4 py-2.5 border rounded-xl font-semibold text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          {view === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                {signupRole === 'teacher' ? '선생님 성함 / 호칭' : '닉네임 / 아이디'}
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5">
                  <User className="w-4.5 h-4.5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={signupRole === 'teacher' ? '예: 김선생님, 박교사' : '예: 홍길동 (미입력 시 이메일 아이디 사용)'}
                  className="w-full pl-11 pr-4 py-2.5 border rounded-xl font-semibold text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Teacher Verification Certificate / File Upload Section */}
          {view === 'signup' && signupRole === 'teacher' && (
            <div className="p-4 rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                </div>
                <div className="text-[11px] text-indigo-950 dark:text-indigo-200 font-semibold leading-relaxed">
                  교원증이나 재직증명서 사진또는 파일을 제출해주세요. <br className="hidden sm:inline" />
                  선생님 계정 인증에 최대 2일까지도 소요될 수 있습니다.
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />

              {!teacherFile ? (
                <button
                  type="button"
                  disabled={isProcessingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 hover:border-indigo-500 bg-white dark:bg-slate-900/80 text-center transition-all cursor-pointer group flex flex-col items-center justify-center gap-1.5 shadow-2xs disabled:opacity-60"
                >
                  <UploadCloud className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    {isProcessingFile ? '파일 최적화 처리 중...' : '교원증 / 재직증명서 사진 또는 파일 첨부'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    사진 (JPG, PNG 최대 15MB 자동 압축), 문서 (PDF 최대 650KB)
                  </span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {teacherFile.dataUrl.startsWith('data:image/') ? (
                      <img
                        src={teacherFile.dataUrl}
                        alt="서류 미리보기"
                        className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {teacherFile.fileName}
                      </p>
                      <span className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        증빙 파일 첨부 완료
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTeacherFile(null)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="첨부 파일 취소 및 다시 선택"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {fileError && (
                <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fileError}</span>
                </p>
              )}
            </div>
          )}

          {view === 'login' && (
            <div className="flex items-center justify-between py-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-500 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
                />
                <span>로그인 정보 기억하기</span>
              </label>
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-2.5 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer ${
              view === 'signup' && signupRole === 'teacher'
                ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {view === 'login'
              ? '시작하기'
              : signupRole === 'teacher'
              ? '선생님 계정 인증 신청 및 가입'
              : '동의하고 회원가입'}
          </button>
        </form>

        {/* Quick Test Credential Helpers */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 font-medium">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              빠른 계정 입력
            </span>
            <button
              type="button"
              onClick={() => setShowHelp(!showHelp)}
              className="text-slate-400 hover:text-indigo-600 flex items-center gap-0.5 cursor-pointer"
            >
              <HelpCircle className="w-3 h-3" />
              <span>{showHelp ? '도움말 닫기' : '도움말'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleFillStudent}
              className="py-1.5 px-2 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-[11px] font-bold transition-all text-center cursor-pointer border border-slate-200/60 dark:border-slate-700/60"
            >
              🎓 학생 계정 자동입력
            </button>
            <button
              type="button"
              onClick={handleFillAdmin}
              className="py-1.5 px-2 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-[11px] font-bold transition-all text-center cursor-pointer border border-slate-200/60 dark:border-slate-700/60"
            >
              👑 관리자 자동입력
            </button>
          </div>

          {showHelp && (
            <div className="mt-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-[11px] text-slate-600 dark:text-slate-400 space-y-1 leading-relaxed border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-800 dark:text-slate-200">📌 계정 안내 및 배포 시 팁</p>
              <p>• <strong>Google 로그인</strong>: Firebase 콘솔의 승인된 도메인에 현재 호스트가 등록되어 있을 때 완벽 연동됩니다.</p>
              <p>• <strong>도메인 미승인 시</strong>: 일반 이메일/ID 로그인을 통해 즉시 모든 기능을 사용하실 수 있습니다.</p>
              <p>• <strong>관리자 계정</strong>: ID: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded text-indigo-600">CPAdMin</code> / PW: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded text-indigo-600">AdCp1600!</code></p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 text-center">
          {view === 'login' ? (
            <p className="text-xs text-slate-400 font-bold">
              아직 계정이 없으신가요?{' '}
              <button
                onClick={() => setView('signup')}
                className="text-indigo-600 hover:underline font-bold ml-1 cursor-pointer"
              >
                회원가입 하기
              </button>
            </p>
          ) : (
            <button
              onClick={() => setView('login')}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              로그인 화면으로 돌아가기
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

