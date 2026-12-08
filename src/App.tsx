import React, { useEffect, useState } from 'react';
import { Highlighter, Trophy, ArrowRight } from 'lucide-react';
import { ExperienceFlow } from './components/ExperienceFlow';
import { LiveRankingBoard } from './components/LiveRankingBoard';
import { RankingEntry, subscribeRankings } from './services/rankingService';
import { MASCOT_IMAGES } from './components/LoadingScreen';

type AppMode = 'SELECT' | 'EXPERIENCE' | 'RANKING';

function getInitialMode(): AppMode {
  if (typeof window === 'undefined') return 'SELECT';
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (mode === 'experience') return 'EXPERIENCE';
  if (mode === 'ranking') return 'RANKING';
  return 'SELECT';
}

export default function App() {
  const [mode, setMode] = useState<AppMode>(getInitialMode);
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [rankingsLoading, setRankingsLoading] = useState(true);
  const [rankingsError, setRankingsError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeRankings(
      (entries) => {
        setRankings(entries);
        setRankingsLoading(false);
        setRankingsError(null);
      },
      () => {
        setRankingsLoading(false);
        setRankingsError('실시간 랭킹 서버와 연결하지 못했습니다. 네트워크 상태를 확인해주세요.');
      }
    );

    return () => unsubscribe();
  }, []);

  const selectMode = (nextMode: AppMode) => {
    setMode(nextMode);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextMode === 'SELECT') {
        url.searchParams.delete('mode');
      } else {
        url.searchParams.set('mode', nextMode.toLowerCase());
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  if (mode === 'EXPERIENCE') {
    return (
      <ExperienceFlow
        onBackToModeSelect={() => selectMode('SELECT')}
        rankings={rankings}
      />
    );
  }

  if (mode === 'RANKING') {
    return (
      <LiveRankingBoard
        rankings={rankings}
        isLoading={rankingsLoading}
        errorMsg={rankingsError}
        onBackToModeSelect={() => selectMode('SELECT')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="px-6 py-5 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            세특 점검 체험
          </span>
          <span className="text-xs font-semibold text-slate-500">
            Comeup 행사 체험존
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl space-y-10">
          <div className="text-center space-y-3">
            <div className="w-24 h-24 mx-auto flex items-center justify-center">
              <img
                src={MASCOT_IMAGES[0]}
                alt="세특 점검 체험 마스코트"
                className="w-full h-full object-contain drop-shadow-sm select-none"
              />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              원하시는 화면을 선택해주세요
            </h1>
            <p className="text-sm md:text-base text-slate-600 max-w-lg mx-auto">
              참가자용 <strong className="text-slate-900">체험형</strong> 화면과 실시간 순위를 보여주는 <strong className="text-slate-900">랭킹</strong> 화면을 분리하여 운영할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mode 1: 체험형 */}
            <button
              type="button"
              onClick={() => selectMode('EXPERIENCE')}
              className="group text-left bg-white rounded-3xl border border-slate-200 hover:border-blue-500 p-8 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-8"
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <Highlighter className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    체험형
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    한국어·영어 버전을 선택하고, 제한시간 1분 30초 안에 1개의 세특에서 5개의 기재금지 사항을 형광펜으로 찾아보세요.
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
                <span>체험형 화면으로 들어가기</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>

            {/* Mode 2: 랭킹 */}
            <button
              type="button"
              onClick={() => selectMode('RANKING')}
              className="group text-left bg-white rounded-3xl border border-slate-200 hover:border-slate-900 p-8 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-8"
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    랭킹
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    운영자 스마트폰 세로 화면에 맞춰 실시간 순위를 한눈에 보여줍니다. 참가자가 랭킹 등록 시 즉시 반영됩니다.
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center justify-between w-full text-sm font-bold text-slate-900">
                <span className="inline-flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                  <span>실시간 랭킹 보드 열기</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  현재 {rankings.length}명
                </span>
              </div>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
