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
    <header className="sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-md border-b-2 border-slate-200/90 shadow-xs">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand / Logo Button - Always redirects to Home */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-3 group text-right focus:outline-hidden shrink-0 cursor-pointer bubbly-button min-h-[48px]"
          title="חזרה לדף הבית"
          aria-label="חזרה לדף הבית של YumWise"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF6B4A] to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-200/80 group-hover:rotate-3 transition-transform duration-200 ease-out">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="font-black text-xl sm:text-2xl tracking-tight text-slate-900 group-hover:text-[#FF6B4A] transition-colors duration-200">
              YumWise
            </span>
          </div>
        </button>

        {/* Parents Area Toggle */}
        <div className="flex items-center">
          {activeMode === 'parent' ? (
            <button
              onClick={onExitParentArea}
              className="flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black border-2 border-slate-300 bubbly-button cursor-pointer"
              title="חזרה למסך ילדים"
            >
              <span>🧒</span>
              <span>חזרה לילדים</span>
            </button>
          ) : (
            <button
              onClick={onOpenParentArea}
              className="flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black shadow-md shadow-slate-300/60 bubbly-button cursor-pointer"
              title="כניסה לאזור הורים (דרוש קוד)"
              aria-label="כניסה לאזור הורים"
            >
              <Lock className="w-4 h-4 text-teal-400" />
              <span>אזור הורים</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};