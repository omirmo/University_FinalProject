import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Home,
  X,
  CheckCircle2,
  ThumbsUp,
  ChefHat,
  Flame,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { ChildProfile, NutritionFacts, SuggestionItem } from '../types';
import { WatermelonCharacter } from './FruitCharacters';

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

function resolveNutritionFacts(item: SuggestionItem['foodItem']): {
  facts: Required<
    Pick<
      NutritionFacts,
      | 'calories'
      | 'proteinGrams'
      | 'fiberGrams'
      | 'addedSugarGrams'
      | 'carbsGrams'
      | 'fatGrams'
    >
  > & {
    servingSizeHe: string;
    highlightsHe: string[];
  };
  isOfficial: boolean;
  sourceLabel: string;
} {
  const existing = item.nutritionFacts;
  const title = item.nameHe || '';

  let defaults = {
    calories: 145,
    proteinGrams: 5.5,
    fiberGrams: 3.8,
    addedSugarGrams: 2,
    carbsGrams: 18,
    fatGrams: 4.5,
    servingSizeHe: 'מנת ביניים מומלצת לילדים (כ-100 גר׳)',
    highlightsHe: [
      'מכיל סיבים תזונתיים התורמים לתחושת שובע ממושכת',
      'דל בסוכר מוסף בהשוואה לחטיפים מעובדים',
    ],
  };

  if (title.includes('חמאת בוטנים')) {
    defaults = {
      calories: 195,
      proteinGrams: 8.2,
      fiberGrams: 4.1,
      addedSugarGrams: 1.5,
      carbsGrams: 21,
      fatGrams: 8.5,
      servingSizeHe: 'פרוסת לחם מלא + כף חמאת בוטנים טבעית',
      highlightsHe: [
        'עשיר בחלבון איכותי ושומנים בריאים מהצומח',
        'מספק אנרגיה יציבה ללא קפיצת סוכר חדה',
      ],
    };
  } else if (title.includes('ריבה')) {
    defaults = {
      calories: 138,
      proteinGrams: 3.4,
      fiberGrams: 3.2,
      addedSugarGrams: 4,
      carbsGrams: 27,
      fatGrams: 1.2,
      servingSizeHe: 'פרוסת לחם מלא + כפית ממרח 100% פרי',
      highlightsHe: [
        'מבוסס על פרי טבעי ללא צבעי מאכל מלאכותיים',
        'דל בשומן ומספק מתיקות מעודנת',
      ],
    };
  } else if (title.includes('סילאן')) {
    defaults = {
      calories: 152,
      proteinGrams: 3.8,
      fiberGrams: 3.6,
      addedSugarGrams: 0,
      carbsGrams: 29,
      fatGrams: 1.8,
      servingSizeHe: 'פרוסת לחם מלא + כפית סילאן טבעי',
      highlightsHe: [
        'מתיקות טבעית מתמרים (0 גר׳ סוכר לבן מוסף)',
        'מכיל אשלגן, מגנזיום וסיבים תזונתיים',
      ],
    };
  } else if (title.includes('יוגורט') || title.includes('גבינה')) {
    defaults = {
      calories: 130,
      proteinGrams: 9.5,
      fiberGrams: 2.4,
      addedSugarGrams: 2,
      carbsGrams: 14,
      fatGrams: 3.5,
      servingSizeHe: 'גביע אישי (150 גר׳)',
      highlightsHe: [
        'מקור מצוין לחלבון וסידן לחיזוק העצמות',
        'מרקם קרמי ועשיר ללא תוספת סוכר מיותרת',
      ],
    };
  } else if (
    title.includes('פרי') ||
    title.includes('תפוח') ||
    title.includes('בננה') ||
    title.includes('תות')
  ) {
    defaults = {
      calories: 95,
      proteinGrams: 1.2,
      fiberGrams: 3.5,
      addedSugarGrams: 0,
      carbsGrams: 22,
      fatGrams: 0.4,
      servingSizeHe: 'מנת פרי בינונית (כ-120 גר׳)',
      highlightsHe: [
        '100% סוכר פירות טבעי וויטמינים חיוניים',
        'עשיר בסיבים תזונתיים ונוגדי חמצון',
      ],
    };
  }

  return {
    facts: {
      calories: existing?.calories ?? defaults.calories,
      proteinGrams: existing?.proteinGrams ?? defaults.proteinGrams,
      fiberGrams: existing?.fiberGrams ?? defaults.fiberGrams,
      addedSugarGrams: existing?.addedSugarGrams ?? defaults.addedSugarGrams,
      carbsGrams: existing?.carbsGrams ?? defaults.carbsGrams,
      fatGrams: existing?.fatGrams ?? defaults.fatGrams,
      servingSizeHe: existing?.servingSizeHe || defaults.servingSizeHe,
      highlightsHe:
        existing?.highlightsHe && existing.highlightsHe.length > 0
          ? existing.highlightsHe
          : defaults.highlightsHe,
    },
    isOfficial: Boolean(item.isVerifiedData && existing),
    sourceLabel:
      item.nutritionDataSource ||
      (item.isVerifiedData ? 'מאגר ערכים תזונתיים רשמי' : 'הערכת ערכים תזונתיים למנה'),
  };
}

/** Provides recipe attribution and direct external links for parents */
function resolveRecipeSource(item: SuggestionItem['foodItem']): {
  originText: string;
  primarySiteName: string;
  primaryUrl: string;
  secondarySiteName: string;
  secondaryUrl: string;
} {
  const query = encodeURIComponent(item.nameHe || 'מתכון בריא לילדים');
  return {
    originText: item.nutritionDataSource
      ? `המתכון והערכים מבוססים על ${item.nutritionDataSource} ועל עקרונות התזונה הבריאה לילדים.`
      : 'המתכון נוצר והותאם ע״י YumWise בהשראת מתכוני ילדים בריאים מאתרי תזונה ובישול מובילים בישראל.',
    primarySiteName: 'למתכונים דומים באתר Foody',
    primaryUrl: `https://www.foody.co.il/?s=${query}`,
    secondarySiteName: 'מתכונים בריאים באתר אפשריבריא (משרד הבריאות)',
    secondaryUrl: 'https://www.efsharibari.gov.il/eat-healthy/healthy-recipes/',
  };
}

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

  const resolvedNutrition = activeParentSuggestion
    ? resolveNutritionFacts(activeParentSuggestion.foodItem)
    : null;
  const resolvedSource = activeParentSuggestion
    ? resolveRecipeSource(activeParentSuggestion.foodItem)
    : null;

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
          <span>חזרה</span>
        </button>

        <button
          type="button"
          onClick={onNewRequest}
          className="flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white border-2 border-indigo-400/40 shadow-sm bubbly-button cursor-pointer"
          aria-label="דף הבית"
          title="דף הבית"
        >
          <Home className="w-5 h-5 text-teal-300" />
        </button>
      </div>

      {/* Upper Tab: ONLY "מה תבחרו?" in big text + Cute Watermelon character */}
      <div className="bg-gradient-to-br from-teal-500 via-cyan-600 to-sky-600 rounded-[32px] p-5 sm:p-6 text-white shadow-xl relative overflow-hidden border-2 border-cyan-300/60">
        <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
          {drawingImageBase64 && (
            <div className="p-1.5 bg-white rounded-2xl shadow-md border-2 border-cyan-200 inline-block">
              <img
                src={drawingImageBase64}
                alt="הציור שלך"
                className="w-20 h-16 sm:w-24 sm:h-20 object-contain rounded-xl bg-white"
              />
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <WatermelonCharacter className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-md shrink-0" />
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-xs">
              מה תבחרו?
            </h1>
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
              <div className="w-16 h-16 rounded-2xl bg-teal-100 shrink-0" />
              <div className="flex-1 space-y-2 text-right">
                <div className="h-6 w-2/3 bg-slate-200 rounded-lg" />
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
              {error || message || 'אפשר לנסות שוב או לבחור מאכל אחר.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenProfileSettings}
              className="px-4 py-2.5 min-h-[48px] rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-xs bubbly-button cursor-pointer"
            >
              הגדרות פרופיל ואלרגיות
            </button>
            <button
              type="button"
              onClick={onNewRequest}
              className="px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs bubbly-button cursor-pointer"
            >
              נסו שוב
            </button>
          </div>
        </div>
      )}

      {/* MINIMAL SUGGESTION CARDS: WHOLE TAB IS THE BUTTON, ONLY FOOD NAME + PARENT INFO */}
      {!isLoading && suggestions.length > 0 && (
        <div className="space-y-3.5 pt-1">
          {suggestions.map((sug, idx) => {
            const item = sug.foodItem;
            const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];

            return (
              <div
                key={sug.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectSuggestion(sug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSuggestion(sug);
                  }
                }}
                style={{ animationDelay: `${idx * 35}ms` }}
                className={`animate-stagger-in group relative w-full p-4 sm:p-5 rounded-[28px] border-3 text-right flex items-center justify-between gap-3 shadow-lg bubbly-button cursor-pointer overflow-hidden ${
                  sug.parentApproved
                    ? 'bg-emerald-50 border-emerald-500 ring-3 ring-emerald-200'
                    : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-teal-400'
                }`}
              >
                {/* Food Icon + Food Name ONLY */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${gradient} text-white flex items-center justify-center text-3xl shadow-md shrink-0`}
                  >
                    {item.emoji}
                  </div>

                  <span className="text-lg sm:text-xl font-black text-slate-900 group-hover:text-teal-700 transition-colors duration-200 leading-snug">
                    {item.nameHe}
                  </span>
                </div>

                {/* Parent Info Button (stops click from selecting the card) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveParentSuggestion(sug);
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 text-xs font-black bubbly-button cursor-pointer shrink-0"
                  title={`מידע להורים על ${item.nameHe}`}
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>מידע להורים</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Parent Nutritional, Safety & Recipe Source Modal */}
      {activeParentSuggestion && resolvedNutrition && resolvedSource && (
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
                    מידע להורים • ערכים תזונתיים, מקור ובטיחות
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
              {/* NUTRITIONAL VALUES GRID */}
              <div className="p-4 rounded-2xl bg-teal-50/80 border-2 border-teal-300 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-sm text-teal-950 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#FF6B4A]" />
                    ערכים תזונתיים למנה
                  </span>
                  <span
                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                      resolvedNutrition.isOfficial
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    {resolvedNutrition.isOfficial ? 'מאומת במאגר' : 'הערכה למנה'}
                  </span>
                </div>

                <p className="text-[11px] font-bold text-teal-800">
                  גודל מנה: {resolvedNutrition.facts.servingSizeHe} • מקור:{' '}
                  {resolvedNutrition.sourceLabel}
                </p>

                {/* 6 Core Nutritional Metrics */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">קלוריות</span>
                    <span className="text-sm font-black text-slate-900">
                      {resolvedNutrition.facts.calories} קק״ל
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">חלבון</span>
                    <span className="text-sm font-black text-indigo-700">
                      {resolvedNutrition.facts.proteinGrams} גר׳
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">
                      סיבים תזונתיים
                    </span>
                    <span className="text-sm font-black text-emerald-700">
                      {resolvedNutrition.facts.fiberGrams} גר׳
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">פחמימות</span>
                    <span className="text-sm font-black text-slate-900">
                      {resolvedNutrition.facts.carbsGrams} גר׳
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">סוכר מוסף</span>
                    <span className="text-sm font-black text-teal-700">
                      {resolvedNutrition.facts.addedSugarGrams} גר׳
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-teal-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-500 block">שומן</span>
                    <span className="text-sm font-black text-slate-900">
                      {resolvedNutrition.facts.fatGrams} גר׳
                    </span>
                  </div>
                </div>

                {/* Nutritional Highlights */}
                <ul className="space-y-1 text-[11px] font-bold text-teal-950 list-disc list-inside pt-0.5">
                  {resolvedNutrition.facts.highlightsHe.map((highlight, idx) => (
                    <li key={idx}>{highlight}</li>
                  ))}
                </ul>
              </div>

              {/* Recipe Origin & Direct Website Links for Parents */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 space-y-2.5">
                <div className="flex items-center gap-1.5 font-black text-indigo-950">
                  <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>מקור המתכון וקישור לאתר</span>
                </div>
                <p className="text-[11px] font-medium text-indigo-900 leading-relaxed">
                  {resolvedSource.originText}
                </p>
                <div className="flex flex-col gap-2 pt-0.5">
                  <a
                    href={resolvedSource.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white hover:bg-indigo-100/60 border border-indigo-200 text-indigo-800 font-black text-xs transition-colors"
                  >
                    <span>{resolvedSource.primarySiteName}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <a
                    href={resolvedSource.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white hover:bg-indigo-100/60 border border-indigo-200 text-indigo-800 font-black text-xs transition-colors"
                  >
                    <span>{resolvedSource.secondarySiteName}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>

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
                <span>הצג מתכון 😋</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};