import React from 'react';
import { Sparkles, Lock } from 'lucide-react';

interface HeaderProps {
  activeMode: 'child' | 'parent';
  onOpenParentArea: () => void;
  onExitParentArea: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeMode,
  onOpenParentArea,
  onExitParentArea,
  onGoHome,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#161836]/90 backdrop-blur-md border-b border-indigo-400/20 shadow-md">
      <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand / Logo Badge - Always redirects to Home */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 px-3.5 py-2 min-h-[48px] rounded-2xl bg-gradient-to-r from-[#FF6B4A] via-orange-500 to-amber-400 text-white shadow-[0_4px_0_#c2410c] border-2 border-amber-200/70 focus:outline-hidden shrink-0 cursor-pointer bubbly-button"
          title="חזרה לדף הבית"
          aria-label="חזרה לדף הבית של YumWise"
        >
          <Sparkles className="w-5 h-5 text-yellow-100 shrink-0" />
          <span className="font-black text-xl sm:text-2xl tracking-tight drop-shadow-xs">
            YumWise
          </span>
        </button>

        {/* Parents Area Lock Pill */}
        <div className="flex items-center">
          {activeMode === 'parent' ? (
            <button
              onClick={onExitParentArea}
              className="flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-2xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs sm:text-sm font-black border-2 border-amber-100 shadow-[0_4px_0_#b45309] bubbly-button cursor-pointer"
              title="חזרה למסך ילדים"
            >
              <span>🥑</span>
              <span>חזרה לילדים</span>
            </button>
          ) : (
            <button
              onClick={onOpenParentArea}
              className="flex items-center gap-2 px-4 py-2 min-h-[48px] rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs sm:text-sm font-black border-2 border-indigo-400/40 shadow-[0_4px_0_#090a1a] bubbly-button cursor-pointer"
              title="כניסה לאזור הורים (קוד: 1234)"
              aria-label="כניסה לאזור הורים"
            >
              <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="text-right leading-tight">
                <span className="block">אזור הורים</span>
                <span className="block text-[10px] font-bold text-indigo-300">
                  PIN 1234
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};