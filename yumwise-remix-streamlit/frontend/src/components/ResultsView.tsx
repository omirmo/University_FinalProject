import React, { useState } from 'react';
import {
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Home,
  X,
  CheckCircle2,
  ThumbsUp,
  Database,
  ChefHat,
} from 'lucide-react';
import { ChildProfile, SuggestionItem } from '../types';

interface ResultsViewProps {
  childRequest: string;
  drawingImageBase64?: string | null;
  parentNote?: string;
  currentProfile: ChildProfile;
  suggestions: SuggestionItem[];
  expectedCount: number;
  isLoading: boolean;
  message?: string;
  error?: string;
  onNewRequest: () => void;
  onSelectSuggestion: (suggestion: SuggestionItem) => void;
  onToggleParentApproval: (suggestionId: string) => void;
  onOpenProfileSettings: () => void;
}

const CARD_GRADIENTS = [
  'from-[#FF7A59] to-[#F05228]',
  'from-[#29A8FF] to-[#0284C7]',
  'from-[#22C55E] to-[#059669]',
  'from-amber-500 to-orange-500',
  'from-teal-500 to-cyan-600',
];

const BADGE_COLORS = [
  'bg-orange-100 text-orange-950 border-orange-300',
  'bg-sky-100 text-sky-950 border-sky-300',
  'bg-emerald-100 text-emerald-950 border-emerald-300',
  'bg-amber-100 text-amber-950 border-amber-300',
  'bg-teal-100 text-teal-950 border-teal-300',
];

export const ResultsView: React.FC<ResultsViewProps> = ({
  childRequest,
  drawingImageBase64,
  currentProfile,
  suggestions,
  expectedCount,
  isLoading,
  message,
  error,
  onNewRequest,
  onSelectSuggestion,
  onToggleParentApproval,
  onOpenProfileSettings,
}) => {
  const [activeParentSuggestion, setActiveParentSuggestion] =
    useState<SuggestionItem | null>(null);

  return (
    <div className="space-y-5 text-center animate-in fade-in duration-200" dir="rtl">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onNewRequest}
          className="flex items-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs sm:text-sm font-black border-2 border-indigo-400/40 shadow-sm bubbly-button cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-amber-300" />
          <span>בקשה חדשה</span>
        </button>

        <button
          type="button"
          onClick={onNewRequest}
          className="flex items-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs sm:text-sm font-black border-2 border-indigo-400/40 shadow-sm bubbly-button cursor-pointer"
        >
          <Home className="w-4 h-4 text-teal-300" />
          <span>דף הבית</span>
        </button>
      </div>

      {/* Compact Cheerful Header & Optional Drawing Preview */}
      <div className="bg-gradient-to-br from-teal-500 via-cyan-600 to-sky-600 rounded-[32px] p-5 text-white shadow-xl relative overflow-hidden border-2 border-cyan-300/60">
        <div className="relative z-10 flex flex-col items-center justify-center space-y-2.5">
          {drawingImageBase64 && (
            <div className="p-1.5 bg-white rounded-2xl shadow-md border-2 border-cyan-200 inline-block">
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
              <span>
                הצעות בריאות עבור: "{childRequest || 'הציור שלך'}"
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              מה תרצו לנשנש עכשיו? 😋
            </h1>
            <p className="text-xs text-cyan-100 font-bold mt-0.5">
              לחצו על ״בחירה״ למתכון קצר, או על ״מידע להורים״ לפרטים
            </p>
          </div>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isLoading && (
        <div className="space-y-3.5">
          {Array.from({ length: expectedCount }, (_, index) => (
            <div
              key={index}
              className="bg-white rounded-[28px] border-3 border-slate-200 p-5 animate-pulse flex items-center gap-4"
            >
              <div className="w-15 h-15 rounded-2xl bg-teal-100 shrink-0" />
              <div className="flex-1 space-y-2 text-right">
                <div className="h-5 w-1/2 bg-slate-200 rounded-lg" />
                <div className="h-3.5 w-3/4 bg-slate-100 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Safe Alternatives State */}
      {!isLoading && suggestions.length === 0 && (
        <div className="bg-white rounded-[32px] border-3 border-dashed border-rose-300 p-7 text-center space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-2xl">
            🛡️
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {error ? 'החיפוש לא הצליח' : 'לא נמצאו חלופות מתאימות'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed font-medium">
              {error || message || 'אפשר לנסח את הבקשה מחדש או לבחור מאכל אחר.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenProfileSettings}
              className="px-4 py-2.5 min-h-[48px] rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-xs bubbly-button cursor-pointer"
            >
              ערוך הגדרות פרופיל ואלרגיות
            </button>
            <button
              type="button"
              onClick={onNewRequest}
              className="px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs bubbly-button cursor-pointer"
            >
              נסה לבקש מאכל אחר
            </button>
          </div>
        </div>
      )}

      {/* COMPACT SUGGESTION CARDS (Same design across Draw, Text, and Voice) */}
      {!isLoading && suggestions.length > 0 && (
        <div className="space-y-3.5 pt-1">
          {suggestions.map((sug, idx) => {
            const item = sug.foodItem;
            const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];
            const badgeColor = BADGE_COLORS[idx % BADGE_COLORS.length];

            return (
              <div
                key={sug.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className={`animate-stagger-in group relative w-full p-4 sm:p-5 rounded-[28px] border-3 text-right flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg bubbly-button overflow-hidden ${
                  sug.parentApproved
                    ? 'bg-emerald-50 border-emerald-500 ring-3 ring-emerald-200'
                    : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-teal-400'
                }`}
              >
                {/* Clickable Food Summary */}
                <div
                  onClick={() => onSelectSuggestion(sug)}
                  className="flex items-center gap-3.5 sm:gap-4 flex-1 cursor-pointer"
                  title={`בחירה ב${item.nameHe}`}
                >
                  <div
                    className={`w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr ${gradient} text-white flex items-center justify-center text-2xl sm:text-3xl shadow-md shrink-0`}
                  >
                    {item.emoji}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-teal-700 transition-colors duration-200">
                        {item.nameHe}
                      </span>
                      <span
                        className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${badgeColor}`}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-bold line-clamp-2">
                      {item.descriptionHe}
                    </p>
                  </div>
                </div>

                {/* Action Controls: Parent Info + Choose (Recipe) */}
                <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveParentSuggestion(sug);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 text-xs font-black bubbly-button cursor-pointer shrink-0"
                    title={`מידע להורים על ${item.nameHe}`}
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>מידע להורים</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectSuggestion(sug)}
                    className="px-4 py-2.5 min-h-[48px] rounded-2xl bg-[#FF6B4A] hover:bg-orange-600 text-white font-black text-xs sm:text-sm flex items-center gap-1 shadow-xs cursor-pointer bubbly-button shrink-0"
                  >
                    <span>בחירה</span>
                    <span>←</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dynamic Parent Info Modal for Any Suggestion */}
      {activeParentSuggestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl border-4 border-teal-400 overflow-hidden flex flex-col max-h-[90dvh] text-right"
            dir="rtl"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b-2 border-slate-100 flex items-center justify-between bg-teal-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-teal-200 text-teal-950">
                    מידע להורים • בטיחות וערכים
                  </span>
                  <h2 className="text-lg font-black text-slate-900 mt-0.5">
                    {activeParentSuggestion.foodItem.nameHe}{' '}
                    {activeParentSuggestion.foodItem.emoji}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveParentSuggestion(null)}
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="סגירה"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="min-h-0 p-5 overflow-y-auto overscroll-contain space-y-4 text-xs">
              {/* Allergen Check */}
              {activeParentSuggestion.allergenReport.needsParentVerification ? (
                <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-black block">
                      בדיקת אלרגנים: דורש אימות הורה על גבי האריזה
                    </span>
                    <p className="text-[11px] text-amber-900 leading-relaxed">
                      {activeParentSuggestion.allergenReport.verificationReason ||
                        'יש לבדוק את רשימת הרכיבים ואזהרות האלרגנים על המוצר בפועל.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-black block">
                      עומד בהגדרות האלרגנים של {currentProfile.name}
                    </span>
                    <p className="text-[11px] text-emerald-800">
                      לא זוהו רכיבים מוחרגים בפריט זה.
                    </p>
                  </div>
                </div>
              )}

              {/* Sensory Resemblance */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2">
                <span className="font-black text-slate-900 block">
                  למה זה מחליף טוב את "{childRequest}"?
                </span>
                <p className="text-slate-600 font-medium">
                  {activeParentSuggestion.resemblance.summary}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="p-2 rounded-xl bg-white border border-slate-200 font-bold text-teal-900">
                    👅 {activeParentSuggestion.resemblance.taste}
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200 font-bold text-orange-900">
                    ✨ {activeParentSuggestion.resemblance.texture}
                  </div>
                </div>
              </div>

              {/* Verified Nutrition Facts */}
              {activeParentSuggestion.foodItem.isVerifiedData &&
              activeParentSuggestion.foodItem.nutritionFacts ? (
                <div className="p-3.5 rounded-2xl bg-teal-50/70 border-2 border-teal-200 space-y-2">
                  <span className="font-black text-teal-950 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-teal-700" />
                    ערכים תזונתיים ({activeParentSuggestion.foodItem.nutritionDataSource})
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white p-2 rounded-xl border border-teal-200">
                      <span className="text-[10px] text-slate-500 block">קלוריות</span>
                      <span className="font-black text-slate-900">
                        {activeParentSuggestion.foodItem.nutritionFacts.calories} קק"ל
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-teal-200">
                      <span className="text-[10px] text-slate-500 block">סיבים</span>
                      <span className="font-black text-slate-900">
                        {activeParentSuggestion.foodItem.nutritionFacts.fiberGrams} גר׳
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-teal-200">
                      <span className="text-[10px] text-slate-500 block">סוכר מוסף</span>
                      <span className="font-black text-emerald-700">
                        {activeParentSuggestion.foodItem.nutritionFacts.addedSugarGrams || 0} גר׳
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>הערך התזונתי של מנה זו טרם אומת מול מאגר רשמי.</span>
                </div>
              )}

              {/* Prep Tip */}
              {activeParentSuggestion.foodItem.prepIdeaHe && (
                <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 text-slate-800 flex items-start gap-2">
                  <ChefHat className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>{activeParentSuggestion.foodItem.prepIdeaHe}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t-2 border-slate-100 bg-slate-50 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleParentApproval(activeParentSuggestion.id)}
                className="px-4 py-3 min-h-[48px] rounded-2xl bg-white hover:bg-emerald-50 text-slate-800 border-2 border-slate-300 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ThumbsUp className="w-4 h-4 text-emerald-600" />
                <span>אשר כהורה</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const chosen = activeParentSuggestion;
                  setActiveParentSuggestion(null);
                  onSelectSuggestion(chosen);
                }}
                className="flex-1 py-3 px-4 min-h-[48px] rounded-2xl bg-gradient-to-r from-[#FF6B4A] to-orange-500 text-white font-black text-sm shadow-md flex items-center justify-center gap-2 bubbly-button cursor-pointer"
              >
                <span>בחירה 😋</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};