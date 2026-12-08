import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Undo2, RotateCcw, CheckCircle2, XCircle, Highlighter } from 'lucide-react';
import { AppLang, LocalizedSeteukSample, TextRange, mergeRanges, getDifficultyLabel } from '../data/seteukSamples';

interface SeteukHighlighterCardProps {
  indexLabel?: string;
  sample: LocalizedSeteukSample;
  lang?: AppLang;
  mode: 'play' | 'answer';
  highlights: TextRange[];
  onChangeHighlights?: (next: TextRange[]) => void;
  foundIds?: string[];
  maxHighlights?: number;
}

export const SeteukHighlighterCard: React.FC<SeteukHighlighterCardProps> = ({
  indexLabel,
  sample,
  lang = 'ko' as AppLang,
  mode,
  highlights,
  onChangeHighlights,
  foundIds = [],
  maxHighlights = 5,
}) => {
  const isEn = lang === 'en';
  const maxSingleDragChars = isEn ? 40 : 24;

  const textContainerRef = useRef<HTMLDivElement | null>(null);
  const [historyStack, setHistoryStack] = useState<TextRange[][]>([]);
  const [dragRange, setDragRange] = useState<TextRange | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const gestureRef = useRef<{
    active: boolean;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    startIdx: number;
    phase: 'pending' | 'highlight' | 'scroll';
  } | null>(null);

  useEffect(() => {
    if (!noticeMsg) return;
    const timer = setTimeout(() => setNoticeMsg(null), 2800);
    return () => clearTimeout(timer);
  }, [noticeMsg]);

  const chars = useMemo(() => Array.from(sample.text), [sample.text]);

  const userHighlightedSet = useMemo(() => {
    const set = new Set<number>();
    const merged = mergeRanges(highlights);
    for (const r of merged) {
      for (let i = r.start; i <= r.end; i++) set.add(i);
    }
    return set;
  }, [highlights]);

  const dragPreviewSet = useMemo(() => {
    const set = new Set<number>();
    if (!dragRange) return set;
    const a = Math.min(dragRange.start, dragRange.end);
    const b = Math.max(dragRange.start, dragRange.end);
    for (let i = a; i <= b; i++) set.add(i);
    return set;
  }, [dragRange]);

  const answerSpanByChar = useMemo(() => {
    const map = new Map<number, { ruleNum: number; found: boolean }>();
    if (mode !== 'answer') return map;
    for (const span of sample.forbiddenSpans) {
      const isFound = foundIds.includes(span.id);
      for (let i = span.start; i <= span.end; i++) {
        map.set(i, { ruleNum: span.ruleNum, found: isFound });
      }
    }
    return map;
  }, [mode, sample.forbiddenSpans, foundIds]);

  const resolveCharIndexAtPoint = (clientX: number, clientY: number): number | null => {
    const container = textContainerRef.current;
    if (!container) return null;

    const el = document.elementFromPoint(clientX, clientY);
    if (el && container.contains(el)) {
      const attr = el.getAttribute('data-char-idx');
      if (attr !== null) {
        const parsed = Number(attr);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }

    const spans = container.querySelectorAll<HTMLSpanElement>('[data-char-idx]');
    let bestIdx: number | null = null;
    let bestScore = Infinity;

    for (let i = 0; i < spans.length; i++) {
      const rect = spans[i].getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const dx =
        clientX < rect.left
          ? rect.left - clientX
          : clientX > rect.right
          ? clientX - rect.right
          : 0;
      const dy =
        clientY < rect.top
          ? rect.top - clientY
          : clientY > rect.bottom
          ? clientY - rect.bottom
          : 0;

      const score = dx + dy * 3.5;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = Number(spans[i].getAttribute('data-char-idx'));
      }
    }

    return bestScore < 120 ? bestIdx : null;
  };

  const commitHighlightRange = (rawStart: number, rawEnd: number) => {
    if (!onChangeHighlights) return;
    let a = Math.max(0, Math.min(rawStart, rawEnd));
    let b = Math.min(chars.length - 1, Math.max(rawStart, rawEnd));

    // Prevent overly long single-drag sweeps
    if (b - a + 1 > maxSingleDragChars) {
      if (rawEnd < rawStart) {
        a = b - maxSingleDragChars + 1;
      } else {
        b = a + maxSingleDragChars - 1;
      }
      setNoticeMsg(
        isEn
          ? 'Drag length is limited. Please highlight only the exact phrase.'
          : '너무 길게 드래그할 수 없어 길이를 제한했습니다. 핵심 어구만 칠해주세요.'
      );
    }

    const nextMerged = mergeRanges([...highlights, { start: a, end: b }]);

    // Enforce max 5 highlights
    if (nextMerged.length > maxHighlights) {
      setNoticeMsg(
        isEn
          ? `Maximum ${maxHighlights} highlights allowed. Tap a mark to remove it first.`
          : `형광펜은 최대 ${maxHighlights}번까지만 표시할 수 있습니다. 기존 표시를 눌러 지워주세요.`
      );
      return;
    }

    // Prevent chaining drags into one oversized highlight block
    const hasOversizedMergedRange = nextMerged.some(
      (r) => r.end - r.start + 1 > maxSingleDragChars
    );
    if (hasOversizedMergedRange) {
      setNoticeMsg(
        isEn
          ? 'Highlights cannot be chained into overly long sections.'
          : '형광펜을 이어 붙여 너무 길게 칠할 수 없습니다. 핵심 표현만 선택해주세요.'
      );
      return;
    }

    setHistoryStack((prev) => [...prev, highlights]);
    onChangeHighlights(nextMerged);
  };

  const removeHighlightAtChar = (charIdx: number) => {
    if (!onChangeHighlights) return;
    const target = highlights.find((r) => charIdx >= r.start && charIdx <= r.end);
    if (!target) return;
    setHistoryStack((prev) => [...prev, highlights]);
    onChangeHighlights(highlights.filter((r) => r !== target));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'play') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const idx = resolveCharIndexAtPoint(e.clientX, e.clientY);
    if (idx === null) return;

    gestureRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      startIdx: idx,
      phase: 'pending',
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'play') return;
    const g = gestureRef.current;
    if (!g || !g.active || g.pointerId !== e.pointerId) return;

    const dx = Math.abs(e.clientX - g.startX);
    const dy = Math.abs(e.clientY - g.startY);

    if (g.phase === 'pending') {
      if (g.pointerType === 'mouse') {
        if (dx > 3 || dy > 3) {
          g.phase = 'highlight';
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }
      } else {
        if (dy > 10 && dy > dx * 1.2) {
          g.phase = 'scroll';
          g.active = false;
          setDragRange(null);
          return;
        }
        if (dx > 6 && dx >= dy * 0.75) {
          g.phase = 'highlight';
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }
      }
    }

    if (g.phase === 'highlight') {
      const currIdx = resolveCharIndexAtPoint(e.clientX, e.clientY);
      if (currIdx !== null) {
        let previewStart = g.startIdx;
        let previewEnd = currIdx;
        if (Math.abs(previewEnd - previewStart) + 1 > maxSingleDragChars) {
          previewEnd =
            previewEnd >= previewStart
              ? previewStart + maxSingleDragChars - 1
              : previewStart - maxSingleDragChars + 1;
        }
        setDragRange({ start: previewStart, end: previewEnd });
      }
    }
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureRef.current;
    if (!g || !g.active || g.pointerId !== e.pointerId) return;

    if (g.phase === 'highlight' && !cancelled) {
      const endIdx = resolveCharIndexAtPoint(e.clientX, e.clientY);
      const finalEnd = endIdx !== null ? endIdx : dragRange?.end ?? g.startIdx;
      commitHighlightRange(g.startIdx, finalEnd);
    } else if (g.phase === 'pending' && !cancelled) {
      if (userHighlightedSet.has(g.startIdx)) {
        removeHighlightAtChar(g.startIdx);
      }
    }

    gestureRef.current = null;
    setDragRange(null);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleUndo = () => {
    if (!onChangeHighlights || historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    onChangeHighlights(prev);
  };

  const handleClearAll = () => {
    if (!onChangeHighlights || highlights.length === 0) return;
    setHistoryStack((prev) => [...prev, highlights]);
    onChangeHighlights([]);
  };

  const mergedCount = mergeRanges(highlights).length;
  const difficultyLabel = getDifficultyLabel(sample.difficulty, lang);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-2.5 min-w-0">
          {indexLabel && (
            <span className="text-xs font-mono font-bold text-slate-400 tabular-nums">
              {indexLabel}
            </span>
          )}
          <h3 className="text-base md:text-lg font-bold text-slate-900 truncate">
            {sample.subject} · {sample.courseName}
          </h3>
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            · {difficultyLabel}
          </span>
        </div>

        {mode === 'play' ? (
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`text-xs font-bold font-mono mr-1 tabular-nums ${
                mergedCount >= maxHighlights ? 'text-blue-600' : 'text-slate-600'
              }`}
            >
              {isEn ? `${mergedCount} / ${maxHighlights} marked` : `표시 ${mergedCount} / ${maxHighlights}개`}
            </span>
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyStack.length === 0}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="w-3.5 h-3.5" />
              {isEn ? 'Undo' : '되돌리기'}
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={highlights.length === 0}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isEn ? 'Clear' : '지우기'}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="text-rose-600">
              {isEn
                ? `${foundIds.length} / ${sample.forbiddenSpans.length} matched`
                : `기재금지 ${sample.forbiddenSpans.length}개 중 ${foundIds.length}개 적중`}
            </span>
          </div>
        )}
      </div>

      {/* Instruction / Notice Bar in Play Mode */}
      {mode === 'play' && (
        <div className="px-5 py-2.5 bg-amber-50/70 border-b border-amber-100 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <Highlighter className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              {isEn ? (
                <>
                  Drag <strong>left or right</strong> across up to <strong>{maxHighlights}</strong> phrases. (Tap a highlight to erase)
                </>
              ) : (
                <>
                  글자 위를 <strong>좌우로 드래그</strong>해 최대 <strong>{maxHighlights}개</strong>까지 칠하세요. (누르면 지워집니다)
                </>
              )}
            </span>
          </div>
          {noticeMsg && (
            <span className="text-rose-600 font-semibold">{noticeMsg}</span>
          )}
        </div>
      )}

      {/* Seteuk Document Body */}
      <div
        ref={textContainerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishGesture(e, false)}
        onPointerCancel={(e) => finishGesture(e, true)}
        style={{
          touchAction: mode === 'play' ? 'pan-y' : 'auto',
          WebkitTouchCallout: 'none',
        }}
        className={`px-6 py-7 md:px-8 md:py-8 text-[17px] md:text-[19px] leading-[2.05] tracking-[-0.01em] text-slate-800 select-none ${
          mode === 'play' ? 'cursor-text' : 'cursor-default'
        }`}
      >
        <p className={`whitespace-pre-wrap ${isEn ? 'break-words' : 'break-keep'}`}>
          {chars.map((char, idx) => {
            const isUserMarked = userHighlightedSet.has(idx);
            const isDragging = dragPreviewSet.has(idx);
            const answerInfo = answerSpanByChar.get(idx);

            let markClass = '';
            if (mode === 'answer') {
              if (answerInfo) {
                markClass =
                  'bg-rose-400/55 text-rose-950 font-semibold underline decoration-rose-600 decoration-2 underline-offset-4 py-[2px]';
              } else if (isUserMarked) {
                markClass = 'bg-amber-200/45 text-slate-700 py-[2px]';
              }
            } else {
              if (isDragging || isUserMarked) {
                markClass = 'bg-amber-300/80 text-slate-950 py-[2px]';
              }
            }

            return (
              <span
                key={idx}
                data-char-idx={idx}
                className={`${markClass} transition-colors duration-75`}
              >
                {char}
              </span>
            );
          })}
        </p>
      </div>

      {/* Answer Key Breakdown (shown only in Answer Check mode) */}
      {mode === 'answer' && (
        <div className="px-6 py-5 border-t border-slate-100 bg-slate-50/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-700">
              {isEn
                ? `Answer Key & Explanations (${sample.forbiddenSpans.length} items)`
                : `기재금지 사항 해설 (${sample.forbiddenSpans.length}건)`}
            </h4>
            <span className="text-xs text-slate-500">
              {isEn ? 'Red highlight = Prohibited expression' : '빨간색 형광펜 = 실제 기재금지 표현'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {sample.forbiddenSpans.map((span) => {
              const isFound = foundIds.includes(span.id);
              return (
                <div
                  key={span.id}
                  className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-xs font-bold truncate max-w-[180px]">
                        “{span.phrase}”
                      </span>
                      <span className="text-xs font-semibold text-slate-500 truncate">
                        {isEn ? `Rule #${span.ruleNum}` : `지침 ${span.ruleNum}번`}
                      </span>
                    </div>
                    {isFound ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isEn ? 'Found' : '찾음'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 shrink-0">
                        <XCircle className="w-3.5 h-3.5" />
                        {isEn ? 'Missed' : '놓침'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-slate-700">{span.category}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{span.reason}</p>
                  <p className="text-xs text-blue-700 font-medium">
                    {isEn ? `Better wording: ${span.suggestion}` : `순화 예시: ${span.suggestion}`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
