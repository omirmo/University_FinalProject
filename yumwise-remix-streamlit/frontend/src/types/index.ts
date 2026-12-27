export interface NutritionFacts {
  calories: number;
  proteinGrams?: number;
  fiberGrams: number;
  addedSugarGrams?: number;
  carbsGrams?: number;
  fatGrams?: number;
  servingSizeHe?: string;
  highlightsHe: string[];
}

export interface FoodItem {
  id: string;
  nameHe: string;
  emoji: string;
  category: string;
  descriptionHe: string;
  prepIdeaHe?: string;
  isVerifiedData?: boolean;
  nutritionDataSource?: string;
  nutritionFacts?: NutritionFacts;
}

export interface AllergenReport {
  needsParentVerification: boolean;
  verificationReason?: string;
}

export interface ResemblanceBreakdown {
  summary: string;
  taste: string;
  texture: string;
  color?: string;
  consistency?: string;
}

export interface SuggestionItem {
  id: string;
  foodItem: FoodItem;
  allergenReport: AllergenReport;
  resemblance: ResemblanceBreakdown;
  parentApproved?: boolean;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
  allergens: string[];
}

export interface FoodRequestState {
  inputType: 'draw' | 'text' | 'voice';
  rawInput: string;
  parentNote: string;
  confirmedText: string;
  drawingImageBase64?: string | null;
}