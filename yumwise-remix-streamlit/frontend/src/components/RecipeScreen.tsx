import React from 'react';
import {
  X,
  Clock,
  ChefHat,
  CheckCircle2,
  ThumbsUp,
  Utensils,
} from 'lucide-react';
import { SuggestionItem } from '../types';
import { RedAppleCharacter } from './FruitCharacters';

interface RecipeScreenProps {
  suggestion: SuggestionItem;
  childRequest: string;
  isApproved: boolean;
  onToggleApproval: (suggestionId: string) => void;
  onBackToSuggestions: () => void;
  onGoHome: () => void;
}

interface ShortRecipeData {
  prepTime: string;
  ingredients: string[];
  steps: string[];
}

function buildShortRecipe(item: SuggestionItem['foodItem']): ShortRecipeData {
  const title = item.nameHe || '';
  const prepHint = item.prepIdeaHe?.trim();

  if (title.includes('חמאת בוטנים')) {
    return {
      prepTime: '3 דקות',
      ingredients: [
        'פרוסת לחם מחיטה מלאה או כוסמין',
        '1 כף חמאת בוטנים טבעית (100% בוטנים)',
        'חצי בננה פרוסה או פרוסות תפוח',
        'קורט קינמון (לא חובה)',
      ],
      steps: [
        'מורחים שכבה אחידה של חמאת בוטנים על פרוסת הלחם.',
        'מסדרים מעל את פרוסות הבננה או התפוח בצורת סמיילי.',
        'מפזרים מעט קינמון ונהנים!',
      ],
    };
  }

  if (title.includes('ריבה')) {
    return {
      prepTime: '3 דקות',
      ingredients: [
        'פרוסת לחם מלא רך או קלוי',
        '1 כפית ממרח 100% פרי (תות או פירות יער)',
        '2–3 תותים טריים חתוכים',
      ],
      steps: [
        'קולים קלות את הפרוסה אם אוהבים קריספי.',
        'מורחים את ממרח הפרי על כל הפרוסה.',
        'מקשטים בפרוסות תות טרי ונהנים!',
      ],
    };
  }

  if (title.includes('סילאן')) {
    return {
      prepTime: '3 דקות',
      ingredients: [
        'פרוסת לחם מלא טרי',
        '1 כפית סילאן תמרים טבעי',
        '1 כפית טחינה גולמית מלאה',
      ],
      steps: [
        'מערבבים בקערית את הסילאן והטחינה לממרח חלק.',
        'מורחים על פרוסת הלחם.',
        'חותכים למשולשים ומגישים!',
      ],
    };
  }

  return {
    prepTime: '5 דקות',
    ingredients: [
      item.nameHe,
      'תוספת טרייה לבחירה (פירות חתוכים, ירקות או יוגורט טבעי)',
    ],
    steps: [
      `מכינים את המצרכים עבור ${item.nameHe} על השיש.`,
      prepHint
        ? prepHint
        : `מסדרים את ${item.nameHe} בצלחת בצורה כיפית.`,
      'נהנים מנשנוש בריא וטעים!',
    ],
  };
}

export const RecipeScreen: React.FC<RecipeScreenProps> = ({
  suggestion,
  isApproved,
  onToggleApproval,
  onBackToSuggestions,
  onGoHome,
}) => {
  const item = suggestion.foodItem;
  const recipe = buildShortRecipe(item);

  return (
    <div className="space-y-5 text-right animate-in fade-in duration-200" dir="rtl">
      {/* Main Short Recipe Card */}
      <div className="bg-white rounded-[32px] border-3 border-emerald-400 shadow-2xl overflow-hidden relative">
        {/* Recipe Hero Banner */}
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 p-5 sm:p-6 text-white relative">
          {/* Little Circular X Button to Return to Suggestions */}
          <button
            type="button"
            onClick={onBackToSuggestions}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 shadow-md flex items-center justify-center bubbly-button cursor-pointer z-10"
            title="חזרה להצעות"
            aria-label="חזרה להצעות"
          >
            <X className="w-5 h-5 stroke-[2.75]" />
          </button>

          <div className="flex items-center gap-4 pl-12">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl sm:text-5xl shadow-inner shrink-0">
              {item.emoji}
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black leading-tight">
                  {item.nameHe}
                </h1>
                <RedAppleCharacter className="w-9 h-9 shrink-0 drop-shadow-xs hidden sm:block" />
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-emerald-50">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {recipe.prepTime}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5" />
                  קל להכנה
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Ingredients Box */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2.5">
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-600" />
              <span>מצרכים</span>
            </h2>
            <ul className="space-y-1.5 text-xs sm:text-sm font-bold text-slate-800">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Step-by-Step Short Instructions */}
          <div className="space-y-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-teal-600" />
              <span>איך מכינים?</span>
            </h2>
            <ol className="space-y-2.5">
              {recipe.steps.map((step, idx) => (
                <li
                  key={idx}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="animate-stagger-in flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border-2 border-slate-200"
                >
                  <span className="w-7 h-7 rounded-xl bg-teal-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleApproval(suggestion.id)}
              className={`flex-1 py-3.5 px-4 min-h-[54px] rounded-2xl font-black text-sm flex items-center justify-center gap-2 bubbly-button cursor-pointer ${
                isApproved
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-2 border-slate-300'
              }`}
            >
              {isApproved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>אושר ע״י הורה! ✓</span>
                </>
              ) : (
                <>
                  <ThumbsUp className="w-4 h-4" />
                  <span>אישור הורה</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="py-3.5 px-5 min-h-[54px] rounded-2xl bg-gradient-to-r from-[#FF6B4A] to-orange-500 hover:from-orange-600 hover:to-[#FF6B4A] text-white font-black text-sm shadow-md shadow-orange-200 flex items-center justify-center gap-2 bubbly-button cursor-pointer"
            >
              <span>סיימתי 😋</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};