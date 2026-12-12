import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Check,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { ParentFoodDetailModal } from './ParentFoodDetailModal';

interface DrawingSuggestionsScreenProps {
  drawingImageBase64?: string | null;
  onSelectSuggestion: (itemTitle: string) => void;
  onBackToDraw: () => void;
  onGoHome: () => void;
}

interface SimulatedSuggestion {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  tag: string;
  badgeColor: string;
  caloriesHint: string;
}

const SUGGESTIONS: SimulatedSuggestion[] = [
  {
    id: 'peanut-butter',
    title: 'פרוסה עם ממרח חמאת בוטנים',
    subtitle: 'קרמי, עשיר בחלבון ומשביע',
    emoji: '🥜🍞',
    gradient: 'from-[#FF6B4A] to-orange-500',
    tag: 'חלבון ואנרגיה',
    badgeColor: 'bg-orange-100 text-orange-950 border-orange-300',
    caloriesHint: '195 קק"ל',
  },
  {
    id: 'jam',
    title: 'פרוסה עם ריבה',
    subtitle: 'מתוקה, פירותית ומרעננת',
    emoji: '🍓🍞',
    gradient: 'from-rose-500 to-pink-500',
    tag: 'מתוק ופירותי',
    badgeColor: 'bg-rose-100 text-rose-950 border-rose-300',
    caloriesHint: '138 קק"ל',
  },
  {
    id: 'silan',
    title: 'פרוסה עם סילאן',
    subtitle: 'מתיקות טבעית ומפנקת מתמרים',
    emoji: '🍯🍞',
    gradient: 'from-teal-500 to-emerald-500',
    tag: 'סוכר פירות טבעי',
    badgeColor: 'bg-teal-100 text-teal-950 border-teal-300',
    caloriesHint: '152 קק"ל',
  },
];

export const DrawingSuggestionsScreen: React.FC<DrawingSuggestionsScreenProps> = ({
  drawingImageBase64,
  onSelectSuggestion,
  onBackToDraw,
  onGoHome,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeParentInfoId, setActiveParentInfoId] = useState<string | null>(null);

  const handlePick = (item: SimulatedSuggestion) => {
    setSelectedId(item.id);
    setTimeout(() => {
      onSelectSuggestion(item.title);
    }, 550);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200 text-center" dir="rtl">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToDraw}
          className="flex items-center gap-1.5 px-4 py-2 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black border-2 border-slate-200 bubbly-button cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>חזרה לציור 🎨</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-1.5 px-4 py-2 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black border-2 border-slate-200 bubbly-button cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>דף הבית</span>
        </button>
      </div>

      {/* Modern Header & Drawing Preview */}
      <div className="bg-gradient-to-br from-teal-600 via-cyan-600 to-teal-700 rounded-[32px] p-5 text-white shadow-xl shadow-teal-200/50 relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
          {drawingImageBase64 && (
            <div className="p-1.5 bg-white rounded-2xl shadow-md border-2 border-teal-200 inline-block">
              <img
                src={drawingImageBase64}
                alt="הציור שלך"
                className="w-20 h-16 sm:w-24 sm:h-20 object-contain rounded-xl bg-white"
              />
            </div>
          )}

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-black mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>הציור שלכם מעורר תיאבון!</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              מה תרצו לנשנש עכשיו?
            </h1>
            <p className="text-xs text-cyan-100 font-bold mt-0.5">
              לחצו על ההצעה, או על כפתור ׳מידע להורים׳ לפרטים
            </p>
          </div>
        </div>
      </div>

      {/* THREE SUGGESTIONS CARDS WITH 35ms STAGGERED REVEAL */}
      <div className="space-y-3.5 pt-1">
        {SUGGESTIONS.map((item, idx) => {
          const isChosen = selectedId === item.id;
          return (
            <div
              key={item.id}
              style={{ animationDelay: `${idx * 35}ms` }}
              className={`animate-stagger-in group relative w-full p-4 sm:p-5 rounded-[28px] border-3 text-right flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md bubbly-button overflow-hidden ${
                isChosen
                  ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                  : 'bg-white hover:bg-slate-50/70 border-slate-200 hover:border-teal-400'
              }`}
            >
              {/* Clickable Food Info */}
              <div
                onClick={() => handlePick(item)}
                className="flex items-center gap-3.5 sm:gap-4 flex-1 cursor-pointer"
                title={`בחירה ב${item.title}`}
              >
                <div
                  className={`w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr ${item.gradient} text-white flex items-center justify-center text-2xl sm:text-3xl shadow-md shrink-0`}
                >
                  {isChosen ? (
                    <Check className="w-8 h-8 text-white stroke-[3]" />
                  ) : (
                    item.emoji
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-teal-700 transition-colors duration-200">
                      {item.title}
                    </span>
                    <span
                      className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${item.badgeColor}`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-bold">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveParentInfoId(item.id);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 text-xs font-black bubbly-button cursor-pointer shrink-0"
                  title={`מידע להורים על ${item.title}`}
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>מידע להורים</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePick(item)}
                  className={`px-4 py-2.5 min-h-[48px] rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1 cursor-pointer bubbly-button ${
                    isChosen
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-[#FF6B4A] hover:bg-orange-600 text-white shadow-xs'
                  }`}
                >
                  <span>{isChosen ? 'נבחר! ✓' : 'בחירה'}</span>
                  {!isChosen && <span>←</span>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Success Toast */}
      {selectedId && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white font-black text-sm shadow-lg shadow-emerald-200/50 animate-in fade-in duration-200 flex items-center justify-center gap-2">
          <span>😋</span>
          <span>בחירה מעולה! חוזרים לדף הבית...</span>
        </div>
      )}

      <ParentFoodDetailModal
        foodId={activeParentInfoId}
        onClose={() => setActiveParentInfoId(null)}
        onSelectForChild={(title) => {
          setActiveParentInfoId(null);
          onSelectSuggestion(title);
        }}
      />
    </div>
  );
};