import React, { useState } from 'react';
import { ShieldAlert, Trash2, X, Calendar, School, DoorOpen, User, Eye, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { GroupReport } from '../types';

interface AdminReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  reports: GroupReport[];
  onDeleteReport: (reportId: string) => Promise<void>;
  onForceDeleteRoomFromReport: (report: GroupReport) => void;
}

export const AdminReportsModal: React.FC<AdminReportsModalProps> = ({
  isOpen,
  onClose,
  reports,
  onDeleteReport,
  onForceDeleteRoomFromReport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredReports = reports.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      r.schoolName.toLowerCase().includes(q) ||
      r.roomName.toLowerCase().includes(q) ||
      r.reason.toLowerCase().includes(q) ||
      r.reporterName.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (reportId: string) => {
    setIsDeletingId(reportId);
    try {
      await onDeleteReport(reportId);
      setConfirmDeleteId(null);
    } catch (e) {
      console.error('Delete report error:', e);
    } finally {
      setIsDeletingId(null);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch {
      return isoString;
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 max-w-3xl w-full shadow-xl space-y-4 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    관리자 신고 접수 목록
                  </h3>
                  <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                    ({reports.length}건)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  사용자들이 접수한 그룹방 신고 내역과 증빙 사진을 확인하고 조치합니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="학교명, 방 이름, 신고 사유, 신고자 검색..."
              className="w-full pl-9 pr-4 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Reports List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {filteredReports.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  {searchQuery ? '검색 조건에 맞는 신고 내역이 없습니다.' : '접수된 신고 내역이 없습니다.'}
                </p>
                <p className="text-xs text-slate-400">
                  신규 신고가 접수되면 실시간으로 이곳에 등록됩니다.
                </p>
              </div>
            ) : (
              filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 rounded-2xl border bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 space-y-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                >
                  {/* Meta Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/60 pb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center gap-1">
                        <School className="w-3.5 h-3.5" />
                        {report.schoolName}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-extrabold flex items-center gap-1">
                        <DoorOpen className="w-3.5 h-3.5" />
                        {report.roomName}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        신고자: <strong>{report.reporterName}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(report.createdAt)}</span>
                    </div>
                  </div>

                  {/* Reason content */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider block">
                      신고 사유
                    </span>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed bg-white/70 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                      {report.reason}
                    </p>
                  </div>

                  {/* Attached Image */}
                  {report.imageUrl && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                        증빙 첨부 사진
                      </span>
                      <div className="inline-block relative group">
                        <img
                          src={report.imageUrl}
                          alt="신고 증빙 사진"
                          onClick={() => setViewingImageUrl(report.imageUrl || null)}
                          className="w-24 h-24 object-cover rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer shadow-xs group-hover:opacity-90 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setViewingImageUrl(report.imageUrl || null)}
                          className="absolute inset-0 bg-black/40 text-white rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-bold gap-1"
                        >
                          <Eye className="w-4 h-4" /> 확대
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => onForceDeleteRoomFromReport(report)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                      title="관리자 권한으로 해당 방 강제 삭제 모달 열기"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      해당 방 강제 삭제
                    </button>

                    {confirmDeleteId === report.id ? (
                      <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 p-1 rounded-xl border border-rose-200 dark:border-rose-900/60 animate-fade-in">
                        <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 px-1">
                          정말 삭제할까요?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(report.id)}
                          disabled={isDeletingId === report.id}
                          className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-extrabold cursor-pointer disabled:opacity-50"
                        >
                          {isDeletingId === report.id ? '삭제 중...' : '확인'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          취소
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(report.id)}
                        className="px-3 py-1.5 bg-slate-200/70 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        title="신고 내역 정리/삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                        신고 내역 삭제
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition-all cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox for Admin */}
      {viewingImageUrl && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setViewingImageUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh] p-2 bg-slate-900 rounded-xl overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setViewingImageUrl(null)}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={viewingImageUrl}
              alt="증빙 사진 원본"
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
};

