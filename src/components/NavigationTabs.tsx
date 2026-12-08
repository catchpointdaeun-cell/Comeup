import React from 'react';
import { FileText, Activity, GraduationCap, SpellCheck, Users, User } from 'lucide-react';
import { ActiveTabType } from '../types';

interface NavigationTabsProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
}

interface TabItem {
  id: ActiveTabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabItem[] = [
  { id: 'record', label: '기록장', icon: FileText },
  { id: 'proofreader', label: '교정기', icon: SpellCheck },
  { id: 'grades', label: '성적 분석', icon: Activity },
  { id: 'feedback', label: '종합 피드백', icon: GraduationCap },
  { id: 'group', label: '그룹방', icon: Users },
  { id: 'mypage', label: '마이페이지', icon: User },
];

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <nav
      aria-label="하단 메뉴 내비게이션"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] pt-1.5 transition-colors select-none shadow-[0_-1px_4px_rgba(0,0,0,0.03)]"
    >
      <div className="max-w-lg md:max-w-2xl mx-auto px-2 flex items-center justify-around gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-lg transition-all duration-150 touch-manipulation select-none active:scale-95 group cursor-pointer ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium'
              }`}
            >
              <Icon className="w-5 h-5 transition-transform" />
              <span className="text-[11px] leading-tight tracking-tight mt-1 whitespace-nowrap">
                {tab.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-blue-600 dark:bg-blue-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
