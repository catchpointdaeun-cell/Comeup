import React, { useEffect, useState, useRef } from 'react';
import { ArrowLeft, Trophy, Medal, Clock, Users, Trash2 } from 'lucide-react';
import { RankingEntry, deleteRankingEntry } from '../services/rankingService';
import { AdminPasswordModal } from './AdminPasswordModal';

interface LiveRankingBoardProps {
  rankings: RankingEntry[];
  isLoading: boolean;
  errorMsg: string | null;
  onBackToModeSelect: () => void;
}

interface SwipeDeleteWrapperProps {
  onDelete: () => void;
  disabled?: boolean;
  roundedClass?: string;
  children: React.ReactNode;
}

const SWIPE_DELETE_THRESHOLD = -100;

const SwipeDeleteWrapper: React.FC<SwipeDeleteWrapperProps> = ({
  onDelete,
  disabled = false,
  roundedClass = 'rounded-2xl',
  children,
}) => {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const gestureRef = useRef<{
    active: boolean;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    phase: 'pending' | 'swipe' | 'scroll';
    currentDx: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    gestureRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      phase: 'pending',
      currentDx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || !g.active || g.pointerId !== e.pointerId) return;

    const rawDx = e.clientX - g.startX;
    const rawDy = e.clientY - g.startY;
    const absDx = Math.abs(rawDx);
    const absDy = Math.abs(rawDy);

    if (g.phase === 'pending') {
      if (g.pointerType !== 'mouse' && absDy > 10 && absDy > absDx * 1.15) {
        g.phase = 'scroll';
        g.active = false;
        setIsDragging(false);
        setOffsetX(0);
        return;
      }

      if (rawDx < -8 && absDx >= absDy * 1.1) {
        g.phase = 'swipe';
        setIsDragging(true);
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
    }

    if (g.phase === 'swipe') {
      const clampedDx = Math.max(-220, Math.min(0, rawDx));
      g.currentDx = clampedDx;
      setOffsetX(clampedDx);
    }
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureRef.current;
    if (!g || !g.active || g.pointerId !== e.pointerId) return;

    const finalDx = g.currentDx;
    const wasSwipe = g.phase === 'swipe';

    gestureRef.current = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!cancelled && wasSwipe && finalDx <= SWIPE_DELETE_THRESHOLD) {
      setOffsetX(-320);
      onDelete();
    } else {
      setOffsetX(0);
    }
  };

  const readyToDelete = offsetX <= SWIPE_DELETE_THRESHOLD;

  return (
    <div
      className={`relative overflow-hidden ${roundedClass} select-none`}
      style={{ touchAction: 'pan-y' }}
    >
      <div
        className={`absolute inset-0 flex items-center justify-end pr-5 transition-colors duration-150 ${
          readyToDelete ? 'bg-rose-600 text-white' : 'bg-rose-500/90 text-white'
        }`}
        aria-hidden="true"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
          <Trash2 className="w-4 h-4 shrink-0" />
          <span>{readyToDelete ? '놓으면 삭제' : '밀어서 삭제'}</span>
        </div>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishGesture(e, false)}
        onPointerCancel={(e) => finishGesture(e, true)}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative z-10 cursor-grab active:cursor-grabbing"
      >
        {children}
      </div>
    </div>
  );
};

export const LiveRankingBoard: React.FC<LiveRankingBoardProps> = ({
  rankings,
  isLoading,
  errorMsg,
  onBackToModeSelect,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showAdminModal, setShowAdminModal] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  const handleDeleteEntry = async (entryId: string) => {
    setDeleteError(null);
    setDeletingIds((prev) => new Set(prev).add(entryId));
    try {
      await deleteRankingEntry(entryId);
    } catch (err) {
      console.error('Failed to delete ranking entry:', err);
      setDeleteError('랭킹 삭제 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(entryId);
        return next;
      });
    }
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatTimeAgo = (ms: number) => {
    const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
    if (diffSec < 15) return '방금 전';
    if (diffSec < 60) return `${diffSec}초 전`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}분 전`;
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const visibleRankings = rankings.filter((r) => !deletingIds.has(r.id));
  const firstPlace = visibleRankings[0];
  const runnersUp = visibleRankings.slice(1, 3);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Compact Smartphone-Portrait Sticky Header (<= 56px) */}
      <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3.5">
        <div className="max-w-lg mx-auto h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="min-w-[44px] min-h-[44px] -ml-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              title="모드 선택으로 돌아가기"
              aria-label="모드 선택으로 돌아가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight truncate">
                세특 점검 랭킹
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 font-mono tabular-nums shrink-0">
            <Users className="w-4 h-4 text-slate-400" />
            <span>{visibleRankings.length}명</span>
          </div>
        </div>
      </header>

      {/* Portrait Mobile-Optimized Content */}
      <main className="flex-1 px-3.5 py-4 pb-10">
        <div className="max-w-lg mx-auto space-y-4">
          {(errorMsg || deleteError) && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {deleteError || errorMsg}
            </div>
          )}

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
              <p className="text-xs font-medium text-slate-500">랭킹 불러오는 중...</p>
            </div>
          ) : visibleRankings.length === 0 ? (
            <div className="py-16 px-5 bg-white rounded-2xl border border-slate-200 text-center space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                아직 등록된 기록이 없습니다
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                체험을 완료한 참가자가 랭킹에 등록하면 이곳에 바로 표시됩니다.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Portrait Podium: 1st Full Width + 2nd & 3rd Split */}
              <div className="space-y-2.5">
                {firstPlace && (
                  <SwipeDeleteWrapper
                    key={firstPlace.id}
                    onDelete={() => handleDeleteEntry(firstPlace.id)}
                    roundedClass="rounded-2xl"
                  >
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 font-mono tabular-nums">
                            <Medal className="w-4 h-4" />
                            1위
                          </span>
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            · {formatTimeAgo(firstPlace.createdAtMs)}
                          </span>
                        </div>
                        <div className="text-xl font-extrabold text-slate-900 truncate">
                          {firstPlace.nickname}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {firstPlace.subjectPair || '세특 체험'}
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-3xl font-extrabold text-slate-900 leading-none">
                          {firstPlace.foundCount}
                          <span className="text-sm font-semibold text-slate-400">
                            /{firstPlace.totalCount}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-600 mt-1.5">
                          {firstPlace.accuracyPct}% · {formatClock(firstPlace.elapsedSeconds)}
                        </div>
                      </div>
                    </div>
                  </SwipeDeleteWrapper>
                )}

                {runnersUp.length > 0 && (
                  <div className={`grid gap-2.5 ${runnersUp.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {runnersUp.map((entry, idx) => {
                      const rank = idx + 2;
                      const isSecond = rank === 2;
                      return (
                        <SwipeDeleteWrapper
                          key={entry.id}
                          onDelete={() => handleDeleteEntry(entry.id)}
                          roundedClass="rounded-2xl"
                        >
                          <div
                            className={`rounded-2xl border p-3.5 space-y-2.5 ${
                              isSecond
                                ? 'bg-slate-50 border-slate-300'
                                : 'bg-orange-50/70 border-orange-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-extrabold font-mono tabular-nums ${
                                  isSecond ? 'text-slate-700' : 'text-orange-700'
                                }`}
                              >
                                <Medal className="w-3.5 h-3.5" />
                                {rank}위
                              </span>
                              <span className="text-[11px] text-slate-500 tabular-nums">
                                {formatTimeAgo(entry.createdAtMs)}
                              </span>
                            </div>

                            <div className="min-w-0">
                              <div className="text-base font-extrabold text-slate-900 truncate">
                                {entry.nickname}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {entry.subjectPair || '세특 체험'}
                              </div>
                            </div>

                            <div className="flex items-baseline justify-between pt-2 border-t border-slate-200/70 font-mono tabular-nums">
                              <div className="text-xl font-extrabold text-slate-900">
                                {entry.foundCount}
                                <span className="text-xs font-semibold text-slate-400">
                                  /{entry.totalCount}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-slate-600">
                                {entry.accuracyPct}% · {formatClock(entry.elapsedSeconds)}
                              </div>
                            </div>
                          </div>
                        </SwipeDeleteWrapper>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Mobile Portrait Leaderboard List */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-slate-900">전체 순위표</h2>
                  <span className="text-[11px] text-slate-400">
                    왼쪽으로 밀면 삭제됩니다
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {visibleRankings.map((entry, idx) => {
                    const rank = idx + 1;
                    const isRecent = nowMs - entry.createdAtMs < 20000;
                    return (
                      <SwipeDeleteWrapper
                        key={entry.id}
                        onDelete={() => handleDeleteEntry(entry.id)}
                        roundedClass="rounded-none"
                      >
                        <div
                          className={`min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                            isRecent ? 'bg-blue-50/90' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 text-sm font-mono font-extrabold tabular-nums text-slate-900 shrink-0">
                              {rank}위
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-sm font-bold text-slate-900 truncate">
                                  {entry.nickname}
                                </span>
                                {isRecent && (
                                  <span className="text-[10px] font-extrabold text-blue-600 shrink-0">
                                    NEW
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                {entry.subjectPair || '세특 체험'} · {formatTimeAgo(entry.createdAtMs)}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <div className="text-base font-extrabold text-blue-600">
                              {entry.foundCount} / {entry.totalCount}
                            </div>
                            <div className="inline-flex items-center justify-end gap-1 text-[11px] font-semibold text-slate-500 mt-0.5">
                              <span>{entry.accuracyPct}%</span>
                              <span>·</span>
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{formatClock(entry.elapsedSeconds)}</span>
                            </div>
                          </div>
                        </div>
                      </SwipeDeleteWrapper>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <AdminPasswordModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onSuccess={() => {
          setShowAdminModal(false);
          onBackToModeSelect();
        }}
        lang="ko"
      />
    </div>
  );
};
