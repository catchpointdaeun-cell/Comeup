import React, { useState } from 'react';
import {
  X,
  GraduationCap,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Eye,
  Download,
  AlertTriangle,
  UserCheck,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { TeacherVerificationRequest } from '../types';

interface TeacherVerificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  verifications: TeacherVerificationRequest[];
  onApprove: (verification: TeacherVerificationRequest) => Promise<void> | void;
  onReject: (verification: TeacherVerificationRequest) => Promise<void> | void;
  onRevoke?: (verification: TeacherVerificationRequest, reason: string) => Promise<void> | void;
}

export const TeacherVerificationsModal: React.FC<TeacherVerificationsModalProps> = ({
  isOpen,
  onClose,
  verifications,
  onApprove,
  onReject,
  onRevoke,
}) => {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'revoked' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<TeacherVerificationRequest | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revokeError, setRevokeError] = useState('');

  if (!isOpen) return null;

  const pendingCount = verifications.filter((v) => v.status === 'pending').length;
  const approvedCount = verifications.filter((v) => v.status === 'approved').length;
  const rejectedCount = verifications.filter((v) => v.status === 'rejected').length;
  const revokedCount = verifications.filter((v) => v.status === 'revoked').length;

  const filteredVerifications = verifications.filter((v) => {
    if (filter !== 'all' && v.status !== filter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = v.customId.toLowerCase().includes(q);
      const matchEmail = v.email.toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });

  const formatDate = (isoString?: string) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '-';
    return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const handleApproveClick = async (item: TeacherVerificationRequest) => {
    setProcessingId(item.id);
    try {
      await onApprove(item);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectClick = async (item: TeacherVerificationRequest) => {
    setProcessingId(item.id);
    try {
      await onReject(item);
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenRevokeModal = (item: TeacherVerificationRequest) => {
    setRevokeTarget(item);
    setRevokeReason('');
    setRevokeError('');
  };

  const handleConfirmRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeTarget || !onRevoke) return;
    const trimmed = revokeReason.trim();
    if (!trimmed) {
      setRevokeError('자격 박탈 사유를 입력해 주세요.');
      return;
    }
    setRevokeError('');
    setProcessingId(revokeTarget.id);
    try {
      await onRevoke(revokeTarget, trimmed);
      setRevokeTarget(null);
      setRevokeReason('');
    } catch (err: any) {
      setRevokeError(err?.message || '자격 박탈 처리 중 오류가 발생했습니다.');
    } finally {
      setProcessingId(null);
    }
  };

  const isImageFile = (url?: string, fileName?: string) => {
    if (!url) return false;
    if (url.startsWith('data:image/')) return true;
    const name = (fileName || url).toLowerCase();
    return name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png') || name.endsWith('.webp') || name.endsWith('.gif');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#131b2c] border border-indigo-100 dark:border-[#1e2a42] rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  선생님 계정 인증 관리
                </h3>
                {pendingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-500 text-white shadow-2xs">
                    대기 {pendingCount}건
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                제출된 교원증 및 재직증명서를 확인하고 선생님 계정 승격, 거절 및 자격 박탈을 처리합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="px-5 py-3 bg-slate-50/70 dark:bg-[#0c1322] border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === 'pending'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              대기 중 ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('approved')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === 'approved'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              승인 완료 ({approvedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('rejected')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === 'rejected'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              거절됨 ({rejectedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('revoked')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === 'revoked'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              자격 박탈 ({revokedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              전체 ({verifications.length})
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="이름 또는 이메일 검색..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Content list */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {filteredVerifications.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <UserCheck className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-400" />
              <p className="text-xs font-bold">해당 상태의 선생님 인증 신청 내역이 없습니다.</p>
            </div>
          ) : (
            filteredVerifications.map((item) => {
              const isImg = isImageFile(item.proofUrl, item.fileName);
              const isProcessing = processingId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border bg-white dark:bg-[#0f172a] border-slate-200 dark:border-[#243350] hover:border-indigo-200 dark:hover:border-indigo-800 transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {/* Document Preview thumbnail */}
                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shrink-0 flex items-center justify-center relative group">
                      {isImg ? (
                        <>
                          <img
                            src={item.proofUrl}
                            alt="증빙서류"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <button
                            type="button"
                            onClick={() => setPreviewImage(item.proofUrl)}
                            className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                            title="크게 보기"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                        </>
                      ) : (
                        <a
                          href={item.proofUrl}
                          download={item.fileName || '교원증빙서류'}
                          className="flex flex-col items-center justify-center p-2 text-slate-500 hover:text-indigo-600 text-center"
                          title="다운로드 / 열기"
                        >
                          <FileText className="w-7 h-7 text-indigo-500 mb-1" />
                          <span className="text-[9px] font-bold line-clamp-1">파일 보기</span>
                        </a>
                      )}
                    </div>

                    {/* Applicant Info */}
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {item.customId}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          ({item.email})
                        </span>

                        {item.status === 'pending' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            인증 대기 중
                          </span>
                        )}
                        {item.status === 'approved' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            선생님 승격 완료
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            거절됨
                          </span>
                        )}
                        {item.status === 'revoked' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" />
                            자격 박탈됨
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          신청일: {formatDate(item.createdAt)}
                        </span>
                        {item.fileName && (
                          <span className="truncate max-w-[200px]" title={item.fileName}>
                            첨부: {item.fileName}
                          </span>
                        )}
                      </div>

                      {item.reviewedAt && (
                        <div className="text-[10px] text-slate-400">
                          처리일시: {formatDate(item.reviewedAt)}
                        </div>
                      )}

                      {item.status === 'revoked' && item.revokeReason && (
                        <div className="mt-1.5 px-2.5 py-1.5 rounded-lg bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300 font-medium">
                          <span className="font-bold">박탈 사유:</span> {item.revokeReason}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 md:self-center flex-wrap">
                    {/* View Document button */}
                    {isImg ? (
                      <button
                        type="button"
                        onClick={() => setPreviewImage(item.proofUrl)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>서류 확인</span>
                      </button>
                    ) : (
                      <a
                        href={item.proofUrl}
                        download={item.fileName || '선생님_증빙서류'}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>파일 다운로드</span>
                      </a>
                    )}

                    {/* Approve / Reject / Revoke buttons */}
                    {item.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleApproveClick(item)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>확인 (선생님 승격)</span>
                        </button>
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRejectClick(item)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>거절</span>
                        </button>
                      </>
                    ) : item.status === 'approved' && onRevoke ? (
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => handleOpenRevokeModal(item)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>선생님 자격 박탈</span>
                      </button>
                    ) : (
                      <div className="text-[11px] font-bold text-slate-400 px-2 py-1 bg-slate-100 dark:bg-slate-800/80 rounded-md">
                        {item.status === 'revoked' ? '자격 박탈 완료' : '처리 완료'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#0c1322] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1 text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>승격 확인 시 선생님 권한이 부여되며, 거절 또는 자격 박탈 시 해당 계정 마이페이지에 사유 및 안내가 표시됩니다.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-bold text-xs transition-colors cursor-pointer shrink-0 ml-2"
          >
            닫기
          </button>
        </div>
      </div>

      {/* Revoke Reason Modal */}
      {revokeTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            if (!processingId) {
              setRevokeTarget(null);
              setRevokeReason('');
              setRevokeError('');
            }
          }}
        >
          <form
            onSubmit={handleConfirmRevoke}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131b2c] border border-rose-200 dark:border-rose-900/60 shadow-2xl overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    선생님 자격 박탈
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {revokeTarget.customId} ({revokeTarget.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(processingId)}
                onClick={() => {
                  setRevokeTarget(null);
                  setRevokeReason('');
                  setRevokeError('');
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                선생님 자격을 박탈하면 해당 계정은 즉시 일반(학생) 계정으로 전환되며, 작성하신 박탈 사유가 해당 계정의 마이페이지에 표시됩니다.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  박탈 사유 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={revokeReason}
                  onChange={(e) => {
                    setRevokeReason(e.target.value);
                    if (revokeError) setRevokeError('');
                  }}
                  rows={4}
                  maxLength={500}
                  autoFocus
                  placeholder="예: 제출된 교원 증빙 서류 재확인 결과 유효하지 않음, 운영 정책 위반 등 구체적인 사유를 입력해 주세요."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 resize-none"
                />
                <div className="flex items-center justify-between mt-1">
                  {revokeError ? (
                    <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                      {revokeError}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">
                      해당 사용자에게 사유가 안내됩니다.
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400 font-mono">
                    {revokeReason.length} / 500
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#0c1322] border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(processingId)}
                onClick={() => {
                  setRevokeTarget(null);
                  setRevokeReason('');
                  setRevokeError('');
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-200/80 hover:bg-slate-300/80 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={Boolean(processingId)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {processingId === revokeTarget.id ? (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                <span>자격 박탈 확정</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Image Zoom Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2 border border-slate-700" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-black/90 text-white rounded-full transition-colors cursor-pointer"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImage}
              alt="증빙서류 원본"
              className="max-h-[82vh] w-auto max-w-full object-contain mx-auto rounded-lg"
            />
            <div className="mt-2 text-center text-xs text-slate-300 flex items-center justify-center gap-3">
              <span>교원증 / 재직증명서 증빙 서류</span>
              <a
                href={previewImage}
                download="teacher_proof_document.png"
                className="inline-flex items-center gap-1 text-indigo-400 hover:underline font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                다운로드
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
