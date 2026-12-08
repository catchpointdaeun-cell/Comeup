import React, { useState } from 'react';
import {
  BookMarked,
  ShieldCheck,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Lock,
  LogOut,
  AlertCircle,
} from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
  userName?: string;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  onAccept,
  onDecline,
  userName = '학생',
}) => {
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeMarketing, setAgreeMarketing] = useState(false);

  const [expandedSection, setExpandedSection] = useState<'terms' | 'privacy' | null>(null);

  if (!isOpen) return null;

  const isAllRequiredAgreed = agreeTerms && agreePrivacy;
  const isAllAgreed = agreeTerms && agreePrivacy && agreeMarketing;

  const handleToggleAll = () => {
    if (isAllAgreed) {
      setAgreeTerms(false);
      setAgreePrivacy(false);
      setAgreeMarketing(false);
    } else {
      setAgreeTerms(true);
      setAgreePrivacy(true);
      setAgreeMarketing(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAllRequiredAgreed) return;
    onAccept();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                  CSSM
                </span>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                  CatchPoint
                </span>
              </div>
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                서비스 이용약관 및 개인정보 처리방침 동의
              </h2>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
            환영합니다, <span className="font-semibold text-slate-800 dark:text-slate-200">{userName}</span>님! 안전한 학교생활기록부 관리 및 맞춤형 분석 서비스 이용을 위해 약관 동의를 진행해 주세요.
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Master Toggle: 전체 동의 */}
          <div
            onClick={handleToggleAll}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              isAllRequiredAgreed
                ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/60'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                  isAllAgreed
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : isAllRequiredAgreed
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                }`}
              >
                {isAllRequiredAgreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
                  전체 약관에 동의합니다
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  I agree to the terms and privacy policy (필수 및 선택 항목 포함)
                </span>
              </div>
            </div>

            {/* Visual Toggle Pill */}
            <div
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${
                isAllRequiredAgreed ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  isAllRequiredAgreed ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </div>
          </div>

          {/* Item 1: 서비스 이용약관 (필수) */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 transition-colors">
            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <label
                onClick={() => setAgreeTerms(!agreeTerms)}
                className="flex items-center gap-2.5 cursor-pointer flex-1 select-none"
              >
                <div
                  className={`w-4.5 h-4.5 rounded flex items-center justify-center border transition-colors ${
                    agreeTerms
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  {agreeTerms && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    [필수]
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    CSSM 서비스 이용약관 동의
                  </span>
                </div>
              </label>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setExpandedSection(expandedSection === 'terms' ? null : 'terms')}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-0.5 p-1 cursor-pointer transition-colors"
                >
                  <span>{expandedSection === 'terms' ? '접기' : '전문'}</span>
                  {expandedSection === 'terms' ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <div
                  onClick={() => setAgreeTerms(!agreeTerms)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    agreeTerms ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  role="switch"
                  aria-checked={agreeTerms}
                  title="서비스 이용약관 토글"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      agreeTerms ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </div>
              </div>
            </div>

            {expandedSection === 'terms' && (
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 max-h-36 overflow-y-auto font-mono space-y-2 select-text">
                <p className="font-bold text-slate-800 dark:text-slate-200">제1조 (목적)</p>
                <p>본 약관은 CSSM CatchPoint(이하 '서비스')가 제공하는 학생부 기록, 바이트 연산, 교과 세특 교정, 성적 관리 등 제반 기능의 이용 조건 및 절차에 관한 기본 사항을 규정함을 목적으로 합니다.</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">제2조 (회원의 권리와 의무)</p>
                <p>1. 회원은 본인의 학업 기록 및 성적 데이터를 안전하게 작성·보관할 권리를 가집니다.<br />2. 타인의 정보를 도용하거나 교육부 학교생활기록부 기재 규정에 위배되는 허위 사실을 조장하는 행위를 하여서는 아니 됩니다.</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">제3조 (서비스 제공 및 책임의 한계)</p>
                <p>서비스 내 제공되는 NEIS 글자 수/바이트 연산 및 AI 교정/피드백은 수시 학생부종합전형 대비 참고 자료이며, 교육행정정보시스템(NEIS)의 실제 입력 결과와 사소한 차이가 있을 수 있습니다.</p>
              </div>
            )}
          </div>

          {/* Item 2: 개인정보 수집 및 이용 동의 (필수) */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 transition-colors">
            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <label
                onClick={() => setAgreePrivacy(!agreePrivacy)}
                className="flex items-center gap-2.5 cursor-pointer flex-1 select-none"
              >
                <div
                  className={`w-4.5 h-4.5 rounded flex items-center justify-center border transition-colors ${
                    agreePrivacy
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  {agreePrivacy && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    [필수]
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    개인정보 수집 및 이용 동의
                  </span>
                </div>
              </label>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedSection(expandedSection === 'privacy' ? null : 'privacy')
                  }
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-0.5 p-1 cursor-pointer transition-colors"
                >
                  <span>{expandedSection === 'privacy' ? '접기' : '전문'}</span>
                  {expandedSection === 'privacy' ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <div
                  onClick={() => setAgreePrivacy(!agreePrivacy)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    agreePrivacy ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  role="switch"
                  aria-checked={agreePrivacy}
                  title="개인정보 수집 및 이용 토글"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      agreePrivacy ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </div>
              </div>
            </div>

            {expandedSection === 'privacy' && (
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 max-h-36 overflow-y-auto font-mono space-y-2 select-text">
                <p className="font-bold text-slate-800 dark:text-slate-200">1. 수집하는 개인정보 항목</p>
                <p>- 필수항목: 계정 식별자(이메일 또는 UID), 사용자 닉네임, 학교생활기록부 교과세특 및 창의적 체험활동 작성 본문, 교과 성적(석차, 총원, 이수단위)<br />- 선택항목: 프로필 사진, 목표 대학/전공학과</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">2. 개인정보의 수집 및 이용 목적</p>
                <p>- 학년별(고1~고3) 생기부 데이터의 안전한 클라우드 암호화 동기화 및 백업<br />- 나이스(NEIS) 글자 수/바이트 자동 계산 및 17대 기재요령 자동 검출 교정<br />- 전공 적합성 AI 컨설팅 보고서 생성 및 내신 등급 산출</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">3. 개인정보의 보유 및 이용 기간</p>
                <p>- 원칙적으로 회원 탈퇴 또는 사용자 본인의 삭제 요청 시 즉시 파기합니다.<br />- 회원은 개인정보 수집 및 이용에 동의를 거부할 권리가 있으나, 거부 시 기록장 및 대시보드 이용이 제한됩니다.</p>
              </div>
            )}
          </div>

          {/* Item 3: 입시 알림 수신 동의 (선택) */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 transition-colors">
            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <label
                onClick={() => setAgreeMarketing(!agreeMarketing)}
                className="flex items-center gap-2.5 cursor-pointer flex-1 select-none"
              >
                <div
                  className={`w-4.5 h-4.5 rounded flex items-center justify-center border transition-colors ${
                    agreeMarketing
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  {agreeMarketing && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                    [선택]
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    수시 입시 정보 및 시스템 업데이트 알림 수신
                  </span>
                </div>
              </label>

              <div
                onClick={() => setAgreeMarketing(!agreeMarketing)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  agreeMarketing ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
                role="switch"
                aria-checked={agreeMarketing}
                title="입시 알림 수신 토글"
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    agreeMarketing ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 sm:p-6 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onDecline}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer order-2 sm:order-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>동의하지 않고 로그아웃</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isAllRequiredAgreed}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold transition-all shadow-xs order-1 sm:order-2 ${
              isAllRequiredAgreed
                ? 'bg-blue-600 hover:bg-blue-700 active:scale-95 text-white cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>동의하고 대시보드 시작하기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
