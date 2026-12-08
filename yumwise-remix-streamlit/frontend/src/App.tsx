/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useLayoutEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ParentAreaView } from './components/ParentAreaView';
import { ParentPasscodeModal } from './components/ParentPasscodeModal';
import { PrototypeInfoModal } from './components/PrototypeInfoModal';
import { ChildInputCanvas } from './components/ChildInputCanvas';
import { ChildInputText } from './components/ChildInputText';
import { ChildInputVoice } from './components/ChildInputVoice';
import { RequestConfirmationModal } from './components/RequestConfirmationModal';
import { ResultsView } from './components/ResultsView';
import { DrawingSuggestionsScreen } from './components/DrawingSuggestionsScreen';
import { DEMO_PROFILES } from './data/foodCatalog';
import { ChildProfile, FoodRequestState, SuggestionItem } from './types';
import { fetchAlternativesApi } from './services/apiClient';

/** Cute Smiling Avocado Chef Mascot SVG */
const AvocadoChefMascot: React.FC = () => (
  <svg
    viewBox="0 0 120 130"
    className="w-24 h-26 sm:w-28 sm:h-30 mx-auto drop-shadow-md select-none"
    aria-hidden="true"
  >
    {/* Chef Hat */}
    <path
      d="M42 36 C33 34, 32 20, 44 18 C47 10, 65 10, 68 18 C80 20, 79 34, 70 36 Z"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <rect
      x="43"
      y="32"
      width="26"
      height="7"
      rx="3"
      fill="#F8FAFC"
      stroke="#1E293B"
      strokeWidth="3"
    />

    {/* Left Arm */}
    <path
      d="M32 72 Q20 66 22 56"
      fill="none"
      stroke="#1E293B"
      strokeWidth="4"
      strokeLinecap="round"
    />
    {/* Right Arm holding Whisk */}
    <path
      d="M82 72 Q96 66 96 54"
      fill="none"
      stroke="#1E293B"
      strokeWidth="4"
      strokeLinecap="round"
    />
    {/* Whisk */}
    <line x1="96" y1="54" x2="96" y2="44" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
    <ellipse cx="96" cy="34" rx="6" ry="10" fill="none" stroke="#94A3B8" strokeWidth="2.5" />
    <ellipse cx="96" cy="34" rx="2.5" ry="10" fill="none" stroke="#64748B" strokeWidth="2" />

    {/* Legs */}
    <path d="M48 108 L46 121 M41 121 L51 121" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
    <path d="M66 108 L68 121 M63 121 L73 121" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />

    {/* Avocado Outer Skin */}
    <path
      d="M57 38 C76 38, 88 62, 88 83 C88 102, 74 112, 57 112 C40 112, 26 102, 26 83 C26 62, 38 38, 57 38 Z"
      fill="#4D7C0F"
      stroke="#1E293B"
      strokeWidth="3.5"
    />

    {/* Avocado Inner Flesh */}
    <path
      d="M57 43 C72 43, 82 64, 82 82 C82 98, 70 107, 57 107 C44 107, 32 98, 32 82 C32 64, 42 43, 57 43 Z"
      fill="#BEF264"
    />

    {/* Happy Eyes & Cheeks */}
    <path d="M46 58 Q49 54 52 58" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
    <path d="M62 58 Q65 54 68 58" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
    <circle cx="43" cy="63" r="3.5" fill="#FB7185" opacity="0.75" />
    <circle cx="71" cy="63" r="3.5" fill="#FB7185" opacity="0.75" />

    {/* Big Smile */}
    <path d="M52 63 Q57 69 62 63" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

    {/* Avocado Seed Belly */}
    <circle
      cx="57"
      cy="86"
      r="14"
      fill="#92400E"
      stroke="#1E293B"
      strokeWidth="3"
    />
    <ellipse cx="52" cy="81" rx="3.5" ry="5" fill="#B45309" transform="rotate(-20 52 81)" />
  </svg>
);

export default function App() {
  // Profiles and Settings State
  const [currentProfile, setCurrentProfile] = useState<ChildProfile>(DEMO_PROFILES[0]);
  const [suggestionCount, setSuggestionCount] = useState<number>(3);
  const [parentNote, setParentNote] = useState<string>('מחפשים משהו מתוק וטעים לאחה״צ');
  const [activeMode, setActiveMode] = useState<'child' | 'parent'>('child');

  // Child Screen: 'home' | 'draw' | 'text' | 'voice' | 'draw_suggestions'
  const [childScreen, setChildScreen] = useState<'home' | 'draw' | 'text' | 'voice' | 'draw_suggestions'>('home');
  const [lastDrawingImage, setLastDrawingImage] = useState<string | null>(null);

  // Input Processing State
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [requestState, setRequestState] = useState<FoodRequestState | null>(null);

  // Results State
  const [isGeneratingResults, setIsGeneratingResults] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionItem[] | null>(null);
  const [resultMessage, setResultMessage] = useState<string>();
  const [resultError, setResultError] = useState<string>();
  const requestVersion = useRef(0);
  const [lastConfirmedRequest, setLastConfirmedRequest] = useState<string>('');
  const [approvedSuggestions, setApprovedSuggestions] = useState<SuggestionItem[]>([]);

  // Modals
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

  const visibleScreen = activeMode === 'parent'
    ? 'parent'
    : suggestions !== null || isGeneratingResults ? 'results' : childScreen;

  useLayoutEffect(() => {
    document.getElementById('root')?.scrollTo(0, 0);
  }, [visibleScreen]);

  // Redirect to Home
  const handleGoHome = () => {
    requestVersion.current += 1;
    setIsGeneratingResults(false);
    setSuggestions(null);
    setRequestState(null);
    setIsConfirmationOpen(false);
    setActiveMode('child');
    setChildScreen('home');
    setLastDrawingImage(null);
  };

  // Handle Parent Area access via 4-digit Passcode
  const handleOpenParentArea = () => {
    setIsPasscodeModalOpen(true);
  };

  const handlePasscodeSuccess = () => {
    setActiveMode('parent');
  };

  const handleExitParentArea = () => {
    setActiveMode('child');
    setChildScreen('home');
    setLastDrawingImage(null);
  };

  // Handle Drawing Submission -> open Simulated Suggestions Screen
  const handleSubmitDrawing = (base64Png: string) => {
    setLastDrawingImage(base64Png);
    setChildScreen('draw_suggestions');
  };

  // Handle Text Submission
  const handleSubmitText = (text: string) => {
    setRequestState({
      inputType: 'text',
      rawInput: text,
      parentNote: parentNote,
      confirmedText: text,
    });
    setIsConfirmationOpen(true);
  };

  // Confirmed writing requests trigger Gemini
  const handleConfirmAndGenerate = async (
    confirmedText: string,
    updatedParentNote?: string
  ) => {
    if (requestState?.inputType !== 'text') return;
    const version = ++requestVersion.current;
    setIsConfirmationOpen(false);
    setIsGeneratingResults(true);
    setResultMessage(undefined);
    setResultError(undefined);
    setLastConfirmedRequest(confirmedText);
    if (updatedParentNote !== undefined) {
      setParentNote(updatedParentNote);
    }

    try {
      const res = await fetchAlternativesApi(
        currentProfile,
        confirmedText,
        suggestionCount
      );
      if (version === requestVersion.current) {
        setSuggestions(res.suggestions);
        setResultMessage(res.message);
      }
    } catch (error) {
      if (version === requestVersion.current) {
        setSuggestions([]);
        setResultError(error instanceof Error ? error.message : 'לא הצלחנו לקבל חלופות כרגע.');
      }
    } finally {
      if (version === requestVersion.current) setIsGeneratingResults(false);
    }
  };

  // Toggle Parent Approval on a Suggestion Card
  const handleToggleParentApproval = (suggestionId: string) => {
    const suggestion = suggestions?.find((item) => item.id === suggestionId);
    setApprovedSuggestions((current) => {
      if (current.some((item) => item.id === suggestionId)) {
        return current.filter((item) => item.id !== suggestionId);
      }
      return suggestion ? [...current, { ...suggestion, parentApproved: true }] : current;
    });
  };

  return (
<div className="min-h-full flex flex-col yumwise-bg-pattern text-slate-900 font-sans" dir="rtl">
        {/* Top Header */}
      <Header
        activeMode={activeMode}
        onOpenParentArea={handleOpenParentArea}
        onExitParentArea={handleExitParentArea}
        onGoHome={handleGoHome}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-5 sm:py-7">
        {/* VIEW 1: PARENT AREA MODE */}
        {activeMode === 'parent' ? (
          <ParentAreaView
            currentProfile={currentProfile}
            onUpdateProfile={setCurrentProfile}
            suggestionCount={suggestionCount}
            onUpdateSuggestionCount={setSuggestionCount}
            parentNote={parentNote}
            onUpdateParentNote={setParentNote}
            approvedSuggestions={approvedSuggestions}
            onToggleApproval={handleToggleParentApproval}
            onBackToChild={handleExitParentArea}
            onOpenInfoModal={() => setIsInfoModalOpen(true)}
          />
        ) : suggestions !== null || isGeneratingResults ? (
          /* VIEW 2: RESULTS VIEW */
          <ResultsView
            childRequest={lastConfirmedRequest}
            parentNote={parentNote}
            currentProfile={currentProfile}
            suggestions={suggestions?.map((item) => ({
              ...item,
              parentApproved: approvedSuggestions.some((approved) => approved.id === item.id),
            })) ?? []}
            expectedCount={suggestionCount}
            isLoading={isGeneratingResults}
            message={resultMessage}
            error={resultError}
            onNewRequest={handleGoHome}
            onToggleParentApproval={handleToggleParentApproval}
            onOpenProfileSettings={handleOpenParentArea}
          />
        ) : childScreen === 'draw' ? (
          /* VIEW 3A: DEDICATED DRAW SCREEN */
          <ChildInputCanvas
            onSubmitDrawing={handleSubmitDrawing}
            isLoading={false}
            onBack={() => setChildScreen('home')}
          />
        ) : childScreen === 'draw_suggestions' ? (
          /* VIEW 3A-2: SIMULATED DRAWING SUGGESTIONS SCREEN */
          <DrawingSuggestionsScreen
            drawingImageBase64={lastDrawingImage}
            onSelectSuggestion={(_chosenItem) => {
              handleGoHome();
            }}
            onBackToDraw={() => setChildScreen('draw')}
            onGoHome={handleGoHome}
          />
        ) : childScreen === 'text' ? (
          /* VIEW 3B: DEDICATED WRITE SCREEN */
          <ChildInputText
            onSubmitText={handleSubmitText}
            isLoading={false}
            onBack={() => setChildScreen('home')}
          />
        ) : childScreen === 'voice' ? (
          /* VIEW 3C: DEDICATED SPEAK SCREEN */
          <ChildInputVoice
            onBack={() => setChildScreen('home')}
            onSwitchToText={() => setChildScreen('text')}
          />
        ) : (
          /* VIEW 4: FRONT PAGE - AVOCADO CHEF + VIBRANT YELLOW GREETING + 3 TACTILE BUTTONS */
          <div className="space-y-5 text-center animate-in fade-in duration-200">
            {/* Vibrant Yellow Greeting Card with Perched Avocado Chef Mascot */}
            <div className="relative pt-12">
              {/* Perched Avocado Mascot overlapping top edge */}
              <div className="absolute top-0 inset-x-0 z-20 pointer-events-none">
                <AvocadoChefMascot />
              </div>

              <div className="bg-gradient-to-b from-[#FFE047] to-[#FFC815] rounded-[32px] pt-14 pb-6 px-6 text-slate-950 shadow-[0_6px_0_#d97706,0_14px_28px_rgba(0,0,0,0.35)] border-3 border-amber-200 relative overflow-hidden">
                <div className="relative z-10 flex flex-col items-center justify-center space-y-1.5">
                  <span className="text-sm sm:text-base font-black text-slate-900/90">
                    היי {currentProfile.name}!
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                    מה מתחשק לך לנשנש? 😋
                  </h1>
                  <p className="text-xs sm:text-sm font-bold text-slate-900/80">
                    בחרו איך לספר לנו!
                  </p>
                </div>
              </div>
            </div>

            {/* THREE CHUNKY 3D BUTTONS: DRAW, SPEAK, WRITE */}
            <div className="grid grid-cols-1 gap-4 pt-1">
              {/* BUTTON 1: DRAW (לצייר) - Vibrant Coral-Orange */}
              <button
                type="button"
                onClick={() => setChildScreen('draw')}
                className="group relative w-full min-h-[88px] p-5 sm:p-6 rounded-[28px] bg-gradient-to-b from-[#FF7A59] to-[#F05228] hover:from-[#FF8566] hover:to-[#E0451B] text-white shadow-[0_6px_0_#9a3412,0_12px_20px_rgba(0,0,0,0.3)] flex items-center justify-between border-2 border-orange-300/70 bubbly-button cursor-pointer overflow-hidden"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl shadow-inner group-hover:scale-105 transition-transform duration-200">
                    🎨
                  </div>
                  <div>
                    <span className="block text-2xl sm:text-3xl font-black drop-shadow-xs">
                      לצייר
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-orange-100">
                      ציור באצבע או בעכבר
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-black">
                  ←
                </div>
              </button>

              {/* BUTTON 2: SPEAK (לדבר) - Electric Sky Blue */}
              <button
                type="button"
                onClick={() => setChildScreen('voice')}
                className="group relative w-full min-h-[88px] p-5 sm:p-6 rounded-[28px] bg-gradient-to-b from-[#29A8FF] to-[#0284C7] hover:from-[#38B2FF] hover:to-[#0369A1] text-white shadow-[0_6px_0_#075985,0_12px_20px_rgba(0,0,0,0.3)] flex items-center justify-between border-2 border-sky-300/70 bubbly-button cursor-pointer overflow-hidden"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl shadow-inner group-hover:scale-105 transition-transform duration-200">
                    🎙️
                  </div>
                  <div>
                    <span className="block text-2xl sm:text-3xl font-black drop-shadow-xs">
                      לדבר
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-sky-100">
                      הקלטה קולית חופשית
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-black">
                  ←
                </div>
              </button>

              {/* BUTTON 3: WRITE (לכתוב) - Fresh Emerald Green */}
              <button
                type="button"
                onClick={() => setChildScreen('text')}
                className="group relative w-full min-h-[88px] p-5 sm:p-6 rounded-[28px] bg-gradient-to-b from-[#22C55E] to-[#059669] hover:from-[#34D399] hover:to-[#047857] text-white shadow-[0_6px_0_#065F46,0_12px_20px_rgba(0,0,0,0.3)] flex items-center justify-between border-2 border-emerald-300/70 bubbly-button cursor-pointer overflow-hidden"
              >
                <div className="flex items-center gap-4 text-right">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl shadow-inner group-hover:scale-105 transition-transform duration-200">
                    ✍️
                  </div>
                  <div>
                    <span className="block text-2xl sm:text-3xl font-black drop-shadow-xs">
                      לכתוב
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-emerald-100">
                      הקלדה או בחירת תמונה
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-black">
                  ←
                </div>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Confirmation & Edit Modal */}
      {requestState && (
        <RequestConfirmationModal
          isOpen={isConfirmationOpen}
          onClose={() => setIsConfirmationOpen(false)}
          requestState={requestState}
          currentProfile={currentProfile}
          onConfirmAndGenerate={handleConfirmAndGenerate}
          isLoading={isGeneratingResults}
        />
      )}

      {/* Simulated 4-digit Passcode Modal for Parents Section */}
      <ParentPasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={handlePasscodeSuccess}
        correctPin="1234"
      />

      {/* Prototype & Nutrition Dataset Info Modal */}
      <PrototypeInfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </div>
  );
}