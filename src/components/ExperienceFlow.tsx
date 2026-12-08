import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  BookOpenCheck,
  Check,
  Award,
  Eye,
  RotateCcw,
  Trophy,
  AlertCircle,
  PartyPopper,
  UserPlus,
  Settings,
} from 'lucide-react';
import { MASCOT_IMAGES } from './LoadingScreen';
import {
  AppLang,
  SeteukSample,
  TextRange,
  drawRandomSingleSeteuk,
  getLocalizedSample,
  getDifficultyLabel,
  evaluateRoundHighlights,
  RoundEvaluation,
} from '../data/seteukSamples';
import { Guidelines17Modal } from './Guidelines17Modal';
import { SeteukHighlighterCard } from './SeteukHighlighterCard';
import { ExperienceSettingsModal } from './ExperienceSettingsModal';
import {
  unlockAudioContext,
  playButtonClickSound,
  playFinishChime,
  playCountdownBeep,
} from '../utils/typingSound';
import {
  submitRankingResult,
  RankingEntry,
  getRankForEntry,
} from '../services/rankingService';

type ExperienceStep =
  | 'INTRO'
  | 'COUNTDOWN'
  | 'PLAYING'
  | 'SUBMITTING'
  | 'RESULT'
  | 'ANSWERS'
  | 'MY_RANK';

interface ExperienceFlowProps {
  onBackToModeSelect: () => void;
  rankings: RankingEntry[];
}

const TOTAL_GAME_SECONDS = 90; // 1분 30초 제한
const MAX_HIGHLIGHTS = 5;

export const ExperienceFlow: React.FC<ExperienceFlowProps> = ({
  onBackToModeSelect,
  rankings,
}) => {
  const [step, setStep] = useState<ExperienceStep>('INTRO');
  const [lang, setLang] = useState<AppLang>('ko');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Game round state (1 Seteuk per round, 5 forbidden items)
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [roundSample, setRoundSample] = useState<SeteukSample>(() => drawRandomSingleSeteuk());
  const [highlights, setHighlights] = useState<TextRange[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_GAME_SECONDS);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);

  // Result & Post-game Ranking opt-in state
  const [mascotSrc, setMascotSrc] = useState<string>(
    () => MASCOT_IMAGES[Math.floor(Math.random() * MASCOT_IMAGES.length)]
  );
  const [evaluation, setEvaluation] = useState<RoundEvaluation | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [rankingChoice, setRankingChoice] = useState<'prompt' | 'form'>('prompt');
  const [nickname, setNickname] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [submittedEntryId, setSubmittedEntryId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [localFallbackRank, setLocalFallbackRank] = useState<{ rank: number; total: number } | null>(
    null
  );

  const hasFinishedRef = useRef(false);
  const isEn = lang === 'en';

  const localizedSample = useMemo(
    () => getLocalizedSample(roundSample, lang),
    [roundSample, lang]
  );

  // Sequential 3 -> 2 -> 1 countdown before PLAYING
  useEffect(() => {
    if (step !== 'COUNTDOWN') return;

    playCountdownBeep(false);

    const timer = setTimeout(() => {
      if (countdownNum > 1) {
        setCountdownNum((prev) => prev - 1);
      } else {
        playCountdownBeep(true);
        startPlayingRound();
      }
    }, 850);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, countdownNum]);

  // Countdown 90-second timer during PLAYING
  useEffect(() => {
    if (step !== 'PLAYING') return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  // Auto-finish when timer hits 0
  useEffect(() => {
    if (step === 'PLAYING' && remainingSeconds === 0 && !hasFinishedRef.current) {
      handleFinishGame();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, remainingSeconds]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStartFromIntro = () => {
    unlockAudioContext();
    playButtonClickSound();
    setCountdownNum(3);
    setStep('COUNTDOWN');
  };

  const startPlayingRound = () => {
    const picked = drawRandomSingleSeteuk();
    setRoundSample(picked);
    setHighlights([]);
    setRemainingSeconds(TOTAL_GAME_SECONDS);
    setEvaluation(null);
    setRankingChoice('prompt');
    setNickname('');
    setSubmittedEntryId(null);
    setSubmitError(null);
    setLocalFallbackRank(null);
    setShowGuidelinesModal(false);
    hasFinishedRef.current = false;
    setStep('PLAYING');
  };

  const handleFinishGame = async () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;

    playFinishChime();
    setShowGuidelinesModal(false);

    const usedSeconds = Math.max(1, TOTAL_GAME_SECONDS - remainingSeconds);
    const evalResult = evaluateRoundHighlights([localizedSample], {
      [localizedSample.id]: highlights,
    });
    setElapsedSeconds(usedSeconds);
    setEvaluation(evalResult);
    setMascotSrc(MASCOT_IMAGES[Math.floor(Math.random() * MASCOT_IMAGES.length)]);
    setStep('SUBMITTING');

    await new Promise((resolve) => setTimeout(resolve, 1100));
    setStep('RESULT');
  };

  const handleRegisterRanking = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!evaluation || !nickname.trim() || isRegistering) return;

    unlockAudioContext();
    playButtonClickSound();
    setIsRegistering(true);
    setSubmitError(null);

    const subjectLabel = `${localizedSample.subject} · ${getDifficultyLabel(localizedSample.difficulty, lang)}`;
    try {
      const createdId = await submitRankingResult({
        nickname: nickname.trim(),
        foundCount: evaluation.foundCount,
        totalCount: evaluation.totalCount,
        accuracyPct: evaluation.accuracyPct,
        elapsedSeconds,
        subjectPair: subjectLabel,
      });
      setSubmittedEntryId(createdId);
      setStep('MY_RANK');
    } catch (err) {
      console.error('Failed to submit ranking to Firestore:', err);
      setSubmitError(
        isEn
          ? 'Ranking server sync delayed. Showing estimated local rank.'
          : '실시간 랭킹 서버 연결이 지연되어 로컬 순위로 안내됩니다.'
      );
      const tempEntry: RankingEntry = {
        id: 'local_temp',
        nickname: nickname.trim(),
        foundCount: evaluation.foundCount,
        totalCount: evaluation.totalCount,
        accuracyPct: evaluation.accuracyPct,
        elapsedSeconds,
        subjectPair: subjectLabel,
        createdAtMs: Date.now(),
      };
      setLocalFallbackRank(getRankForEntry([...rankings, tempEntry], 'local_temp'));
      setSubmittedEntryId('local_temp');
      setStep('MY_RANK');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleResetToStart = () => {
    playButtonClickSound();
    setHighlights([]);
    setEvaluation(null);
    setRankingChoice('prompt');
    setNickname('');
    setSubmittedEntryId(null);
    setSubmitError(null);
    setLocalFallbackRank(null);
    setStep('INTRO');
  };

  const computedMyRank = useMemo(() => {
    if (submittedEntryId && submittedEntryId !== 'local_temp') {
      return getRankForEntry(rankings, submittedEntryId);
    }
    if (localFallbackRank) return localFallbackRank;
    return { rank: 1, total: Math.max(1, rankings.length) };
  }, [submittedEntryId, rankings, localFallbackRank]);

  // 1. INTRO SCREEN (Password-Protected Settings top-left + Direct Random Start)
  if (step === 'INTRO') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
        <header className="px-5 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4" />
            <span>{isEn ? 'Settings' : '설정'}</span>
          </button>
          <span className="text-xs font-semibold text-slate-400 tracking-wide">
            CSSM CatchPoint
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 pb-14">
          <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-sm p-8 md:p-12 text-center space-y-8">
            <div className="w-32 h-32 mx-auto flex items-center justify-center">
              <img
                src={MASCOT_IMAGES[0]}
                alt={isEn ? 'Student record check mascot' : '세특 점검 체험 캐릭터'}
                className="w-full h-full object-contain drop-shadow-sm select-none"
              />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold tracking-wide text-blue-600">
                {isEn
                  ? 'NEIS 17 Prohibited Student Record Items'
                  : '학교생활기록부 17대 기재금지사항 찾기'}
              </p>
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
                {isEn ? 'Student Record Check' : '세특 점검 체험'}
              </h1>
              <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-md mx-auto">
                {isEn
                  ? 'Find 5 prohibited items hidden inside a randomly assigned student record within 1 minute 30 seconds.'
                  : '제한시간 1분 30초 안에 랜덤으로 주어지는 세특에서 기재 금지 사항 5개를 형광펜으로 찾아보세요.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartFromIntro}
              className="w-full min-h-[56px] py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-lg font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isEn ? 'Start' : '시작하기'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </main>

        <ExperienceSettingsModal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          lang={lang}
          onChangeLang={setLang}
          onExitToModeSelect={() => {
            setShowSettingsModal(false);
            onBackToModeSelect();
          }}
        />
      </div>
    );
  }

  // 2. COUNTDOWN SCREEN (3 -> 2 -> 1)
  if (step === 'COUNTDOWN') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 select-none">
        <div className="flex flex-col items-center text-center space-y-5">
          <p className="text-sm md:text-base font-bold text-slate-500">
            {isEn ? 'Starting soon...' : '잠시 후 세특 점검이 시작됩니다'}
          </p>
          <div
            key={countdownNum}
            className="text-8xl md:text-9xl font-extrabold font-mono tabular-nums text-blue-600 animate-in zoom-in-75 fade-in duration-200"
          >
            {countdownNum}
          </div>
        </div>
      </div>
    );
  }

  // 3. PLAYING SCREEN (Single Seteuk, 5 Forbidden Items, Max 5 Highlights)
  if (step === 'PLAYING') {
    const isUrgent = remainingSeconds <= 20;

    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col">
        {/* Top Sticky HUD Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-2.5">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            {/* Left: Back to Experience Intro */}
            <button
              type="button"
              onClick={handleResetToStart}
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              title={isEn ? 'Back to start' : '체험 처음으로 돌아가기'}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {/* Center: Large 90-Second Countdown Timer */}
            <div
              className={`inline-flex items-center gap-2 px-5 md:px-7 py-1.5 rounded-2xl border-2 font-mono text-2xl md:text-4xl font-extrabold tabular-nums tracking-tight shrink-0 shadow-xs ${
                isUrgent
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-slate-900 border-slate-900 text-white'
              }`}
            >
              <Clock className="w-5 h-5 md:w-7 md:h-7 shrink-0" />
              <span>{formatClock(remainingSeconds)}</span>
            </div>

            {/* Right: Top-right 17대 기재금지 사항 표 button */}
            <button
              type="button"
              onClick={() => setShowGuidelinesModal(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpenCheck className="w-4 h-4 shrink-0" />
              <span>{isEn ? '17 Rules Table' : '17대 기재금지 표'}</span>
            </button>
          </div>
        </header>

        {/* Scrollable 1 Seteuk Area */}
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <span className="text-xs md:text-sm text-slate-600">
                {isEn ? (
                  <>
                    Highlight the <strong className="text-slate-900">5 prohibited items</strong> by dragging horizontally (max 5 marks).
                  </>
                ) : (
                  <>
                    아래 세특에서 기재금지 사항 <strong className="text-slate-900">5개</strong>를 찾아 <strong className="text-slate-900">좌우 드래그</strong>로 형광펜을 칠해주세요. (최대 5회)
                  </>
                )}
              </span>
              <span
                className={`text-sm md:text-base font-extrabold tracking-tight whitespace-nowrap ${
                  localizedSample.difficulty === 3
                    ? 'text-rose-600'
                    : localizedSample.difficulty === 2
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
              >
                {getDifficultyLabel(localizedSample.difficulty, lang)}
              </span>
            </div>

            <SeteukHighlighterCard
              sample={localizedSample}
              lang={lang}
              mode="play"
              highlights={highlights}
              onChangeHighlights={setHighlights}
              maxHighlights={MAX_HIGHLIGHTS}
            />

            {/* Complete Button Below the Seteuk */}
            <div className="pt-2 pb-10">
              <button
                type="button"
                onClick={handleFinishGame}
                className="w-full min-h-[56px] py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-lg font-extrabold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>{isEn ? 'Finish' : '완료'}</span>
              </button>
            </div>
          </div>
        </main>

        <Guidelines17Modal
          isOpen={showGuidelinesModal}
          onClose={() => setShowGuidelinesModal(false)}
          lang={lang}
        />
      </div>
    );
  }

  // 4. SUBMITTING / RESULT LOADING SCREEN
  if (step === 'SUBMITTING') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex flex-col items-center text-center space-y-5 max-w-xs">
          <div className="w-40 h-40 md:w-48 md:h-48 flex items-center justify-center">
            <img
              src={mascotSrc}
              alt={isEn ? 'Checking results' : '결과 정리 중'}
              className="w-full h-full object-contain drop-shadow-md select-none"
            />
          </div>
          <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              {isEn ? 'Checking Results...' : '결과 정리 중...'}
            </h3>
            <p className="text-xs text-slate-500">
              {isEn
                ? 'Comparing your highlights against the 17 guidelines'
                : '형광펜 표시 영역과 17대 기재금지 기준을 대조하고 있습니다'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 5. RESULT REPORT SCREEN (With 5/5 Celebration & Optional Ranking Registration)
  if (step === 'RESULT' && evaluation) {
    const isPerfect = evaluation.foundCount === evaluation.totalCount && evaluation.totalCount > 0;
    const isNicknameValid = nickname.trim().length > 0;
    const ratio = evaluation.totalCount > 0 ? evaluation.foundCount / evaluation.totalCount : 0;

    const summaryLabel = isPerfect
      ? isEn
        ? 'You found every single prohibited item accurately!'
        : '모든 기재금지 사항을 완벽하게 찾아냈어요!'
      : ratio >= 0.6
      ? isEn
        ? 'Great eye! Check the answer key for any missed points.'
        : '훌륭한 눈썰미예요! 답 확인하기에서 놓친 포인트를 확인해보세요.'
      : isEn
      ? 'Nice try! Review the 17 rules and check the answer key.'
      : '수고하셨어요! 답 확인하기에서 정답 해설을 살펴보세요.';

    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-5 py-10">
        <div className="max-w-xl w-full mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-7 md:p-10 space-y-7 text-center">
          {isPerfect && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2.5 text-emerald-800">
              <PartyPopper className="w-6 h-6 text-emerald-600 shrink-0" />
              <span className="text-xl md:text-2xl font-extrabold tracking-tight">
                {isEn ? 'Congratulations!!' : '축하합니다!!'}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-blue-600 tracking-wide">
              {localizedSample.subject} · {getDifficultyLabel(localizedSample.difficulty, lang)}
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {isEn ? 'Check Complete!' : '체험을 완료했습니다!'}
            </h2>
            <p className="text-sm text-slate-600">{summaryLabel}</p>
          </div>

          {/* Found / Total Score Showcase */}
          <div className="py-6 px-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-semibold text-slate-500">
              {isEn ? 'Prohibited Items Found' : '찾은 기재금지 사항'}
            </span>
            <div className="text-5xl md:text-6xl font-extrabold font-mono tabular-nums text-slate-900 tracking-tight">
              <span className={isPerfect ? 'text-emerald-600' : 'text-blue-600'}>
                {evaluation.foundCount}
              </span>
              <span className="text-slate-300 mx-2">/</span>
              <span>{evaluation.totalCount}</span>
            </div>
            <div className="flex items-center justify-center gap-4 pt-2 text-xs font-medium text-slate-500 font-mono tabular-nums">
              <span>
                {isEn ? `Time ${formatClock(elapsedSeconds)}` : `소요 시간 ${formatClock(elapsedSeconds)}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn ? `Accuracy ${evaluation.accuracyPct}%` : `정확도 ${evaluation.accuracyPct}%`}
              </span>
            </div>
          </div>

          {/* Check Answers Button */}
          <button
            type="button"
            onClick={() => {
              playButtonClickSound();
              setStep('ANSWERS');
            }}
            className="w-full min-h-[50px] py-3.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-base transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Eye className="w-5 h-5" />
            <span>{isEn ? 'Check Answers' : '답 확인하기'}</span>
          </button>

          {/* Optional Ranking Registration */}
          <div className="pt-5 border-t border-slate-100 space-y-4 text-left">
            {submittedEntryId ? (
              <div className="space-y-3 text-center">
                <p className="text-sm font-bold text-emerald-700">
                  {isEn ? 'Registered to leaderboard!' : '랭킹 등록이 완료되었습니다!'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('MY_RANK')}
                    className="min-h-[48px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>{isEn ? 'View My Rank' : '내 랭킹 확인하기'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToStart}
                    className="min-h-[48px] py-3 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{isEn ? 'Back to Start' : '처음으로'}</span>
                  </button>
                </div>
              </div>
            ) : rankingChoice === 'prompt' ? (
              <div className="space-y-3 text-center">
                <p className="text-sm font-bold text-slate-900">
                  {isEn
                    ? 'Would you like to register your score on the ranking?'
                    : '체험 결과를 랭킹에 등록하시겠습니까?'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      playButtonClickSound();
                      setRankingChoice('form');
                    }}
                    className="min-h-[48px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isEn ? 'Yes, Register Score' : '네, 랭킹에 등록하기'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToStart}
                    className="min-h-[48px] py-3 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{isEn ? 'No, Finish' : '등록 안 함 (처음으로)'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterRanking} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="post-nickname" className="text-xs font-bold text-slate-700">
                    {isEn ? 'Enter Nickname for Ranking' : '랭킹에 표시할 닉네임 입력'}
                  </label>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {nickname.trim().length} / 20
                  </span>
                </div>
                <input
                  id="post-nickname"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={isEn ? 'e.g., Alex, Jihyun' : '예: 김학생, 탐구왕'}
                  autoFocus
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-slate-900 focus:outline-none text-base font-semibold text-slate-900 placeholder:text-slate-400 transition-colors"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="submit"
                    disabled={!isNicknameValid || isRegistering}
                    className={`min-h-[48px] py-3 px-5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                      isNicknameValid && !isRegistering
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>
                      {isRegistering
                        ? isEn
                          ? 'Submitting...'
                          : '등록 중...'
                        : isEn
                        ? 'Submit & View Rank'
                        : '등록하고 순위 보기'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRankingChoice('prompt')}
                    className="min-h-[48px] py-3 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {isEn ? 'Cancel' : '취소'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 6. ANSWERS VIEW (Red Highlighter Answer Key)
  if (step === 'ANSWERS' && evaluation) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('RESULT')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isEn ? 'Results' : '결과 보고서'}</span>
            </button>

            <div className="text-sm font-bold text-slate-900 font-mono tabular-nums whitespace-nowrap">
              {isEn
                ? `Answers · ${evaluation.foundCount} / ${evaluation.totalCount}`
                : `정답 확인 · ${evaluation.foundCount} / ${evaluation.totalCount}`}
            </div>

            {submittedEntryId ? (
              <button
                type="button"
                onClick={() => setStep('MY_RANK')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-4 h-4" />
                <span>{isEn ? 'My Rank' : '내 랭킹'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetToStart}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isEn ? 'Finish' : '처음으로'}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 md:px-8 py-6 md:py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs md:text-sm text-rose-900 font-medium">
              {isEn ? (
                <>
                  Phrases highlighted in <strong className="font-bold">red</strong> are the actual prohibited items.
                </>
              ) : (
                <>
                  <strong className="font-bold">빨간색 형광펜</strong>으로 표시된 부분이 실제 17대 기재금지 사항 정답입니다.
                </>
              )}
            </div>

            <SeteukHighlighterCard
              sample={localizedSample}
              lang={lang}
              mode="answer"
              highlights={highlights}
              foundIds={evaluation.bySample[localizedSample.id]?.foundIds || []}
              maxHighlights={MAX_HIGHLIGHTS}
            />

            <div className="flex flex-col sm:flex-row gap-3 pt-2 pb-10">
              {!submittedEntryId ? (
                <button
                  type="button"
                  onClick={() => {
                    setRankingChoice('form');
                    setStep('RESULT');
                  }}
                  className="flex-1 min-h-[52px] py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Trophy className="w-5 h-5" />
                  <span>{isEn ? 'Register to Ranking' : '랭킹에 기록 등록하기'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep('MY_RANK')}
                  className="flex-1 min-h-[52px] py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Trophy className="w-5 h-5" />
                  <span>{isEn ? 'View My Rank' : '내 랭킹 확인하기'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetToStart}
                className="min-h-[52px] py-3.5 px-6 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-base transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                <span>{isEn ? 'Next Participant' : '다음 참가자 시작하기'}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 7. MY RANK VIEW (Shows ONLY participant's own rank)
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-5 py-10">
      <div className="max-w-md w-full mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-8 md:p-10 text-center space-y-7">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
          <Award className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500">
            {isEn
              ? `${nickname.trim()}'s Current Live Rank`
              : `${nickname.trim()}님의 현재 실시간 순위`}
          </p>
          <div className="text-5xl md:text-6xl font-extrabold font-mono tabular-nums text-slate-900">
            {isEn ? `#${computedMyRank.rank}` : (
              <>
                {computedMyRank.rank}
                <span className="text-2xl font-bold text-slate-500 ml-1">등</span>
              </>
            )}
          </div>
          <p className="text-sm text-slate-500 tabular-nums">
            {isEn
              ? `Rank #${computedMyRank.rank} out of ${computedMyRank.total} participants`
              : `전체 ${computedMyRank.total}명의 참가자 중 ${computedMyRank.rank}위입니다`}
          </p>
        </div>

        {submitError && (
          <div className="flex items-center gap-2 justify-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {evaluation && (
          <div className="grid grid-cols-3 gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div>
              <div className="text-xs text-slate-500">{isEn ? 'Matched' : '맞춘 개수'}</div>
              <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 mt-0.5">
                {evaluation.foundCount} / {evaluation.totalCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{isEn ? 'Accuracy' : '정확도'}</div>
              <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 mt-0.5">
                {evaluation.accuracyPct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{isEn ? 'Time' : '소요 시간'}</div>
              <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 mt-0.5">
                {formatClock(elapsedSeconds)}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={handleResetToStart}
            className="w-full min-h-[52px] py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{isEn ? 'Finish & Return' : '체험 마치고 처음으로'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStep('ANSWERS')}
            className="w-full min-h-[48px] py-3 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
          >
            {isEn ? 'Review Answers' : '정답 다시 확인하기'}
          </button>
        </div>
      </div>
    </div>
  );
};
