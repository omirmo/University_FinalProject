import React from 'react';

interface CharacterProps {
  className?: string;
}

/** Cute Red Apple from the reference artwork */
export const RedAppleCharacter: React.FC<CharacterProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Stem */}
    <path
      d="M49 26 Q46 16 42 12"
      fill="none"
      stroke="#6B3A1E"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    {/* Leaf */}
    <path
      d="M50 23 C54 11, 70 10, 72 18 C67 25, 56 26, 50 23 Z"
      fill="#38B000"
    />
    {/* Apple Body */}
    <path
      d="M50 27 C34 18, 12 29, 14 54 C16 78, 32 91, 45 88 C48 87, 52 87, 55 88 C68 91, 84 78, 86 54 C88 29, 66 18, 50 27 Z"
      fill="#E62E3D"
    />
    {/* Glossy Highlight */}
    <path
      d="M27 39 Q23 48 25 56"
      fill="none"
      stroke="#FF6B78"
      strokeWidth="5"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Eyes */}
    <ellipse cx="38" cy="56" rx="4.5" ry="5.5" fill="#1E1B18" />
    <ellipse cx="62" cy="56" rx="4.5" ry="5.5" fill="#1E1B18" />
    {/* Cute Smile */}
    <path
      d="M44 65 Q50 71 56 65"
      fill="none"
      stroke="#1E1B18"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Cute Winking Orange from the reference artwork */
export const WinkingOrangeCharacter: React.FC<CharacterProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Stem */}
    <path
      d="M50 24 Q47 16 44 13"
      fill="none"
      stroke="#6B3A1E"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    {/* Leaf */}
    <path
      d="M51 22 C56 12, 71 13, 73 21 C68 28, 57 27, 51 22 Z"
      fill="#38B000"
    />
    {/* Orange Body */}
    <ellipse cx="50" cy="57" rx="38" ry="34" fill="#FF6D00" />
    {/* Glossy Highlight */}
    <path
      d="M24 44 Q28 34 38 31"
      fill="none"
      stroke="#FF9E40"
      strokeWidth="5"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Left Eye (Open) */}
    <ellipse cx="35" cy="57" rx="4.8" ry="5.4" fill="#1E1B18" />
    {/* Right Eye (Wink) */}
    <path
      d="M56 59 Q62 52 68 59"
      fill="none"
      stroke="#1E1B18"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    {/* Smile */}
    <path
      d="M40 67 Q49 74 58 67"
      fill="none"
      stroke="#1E1B18"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Cute Laughing Watermelon from the reference artwork */
export const WatermelonCharacter: React.FC<CharacterProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Curly Stem */}
    <path
      d="M50 22 Q48 11 38 11"
      fill="none"
      stroke="#238823"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Watermelon Base */}
    <ellipse cx="50" cy="57" rx="36" ry="35" fill="#5CCB26" />
    {/* Dark Green Vertical Stripes */}
    <path
      d="M34 25 C20 42, 20 72, 34 89 C28 74, 28 40, 34 25 Z"
      fill="#238823"
    />
    <path
      d="M66 25 C80 42, 80 72, 66 89 C72 74, 72 40, 66 25 Z"
      fill="#238823"
    />
    <path
      d="M46 22 C43 44, 43 70, 46 92 L54 92 C57 70, 57 44, 54 22 Z"
      fill="#238823"
      opacity="0.35"
    />
    {/* Laughing Eyes (> <) */}
    <path
      d="M27 49 L36 54 L27 59"
      fill="none"
      stroke="#1E1B18"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M73 49 L64 54 L73 59"
      fill="none"
      stroke="#1E1B18"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Big White Grin */}
    <path
      d="M32 61 Q50 56 68 61 C69 78, 59 83, 50 83 C41 83, 31 78, 32 61 Z"
      fill="#FFFFFF"
    />
    {/* Subtle Teeth Dividers */}
    <line x1="43" y1="60" x2="43" y2="82" stroke="#E2E8F0" strokeWidth="2" />
    <line x1="57" y1="60" x2="57" y2="82" stroke="#E2E8F0" strokeWidth="2" />
  </svg>
);

/** Cute Green Apple from the reference artwork */
export const GreenAppleCharacter: React.FC<CharacterProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Stem */}
    <path
      d="M50 26 Q51 16 55 12"
      fill="none"
      stroke="#6B3A1E"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    {/* Leaf */}
    <path
      d="M52 24 C57 14, 71 15, 72 22 C66 28, 57 28, 52 24 Z"
      fill="#76D632"
    />
    {/* Green Apple Body */}
    <path
      d="M50 27 C34 18, 12 29, 14 54 C16 78, 32 91, 45 88 C48 87, 52 87, 55 88 C68 91, 84 78, 86 54 C88 29, 66 18, 50 27 Z"
      fill="#38A832"
    />
    {/* Glossy Highlight */}
    <path
      d="M27 38 Q22 46 25 53"
      fill="none"
      stroke="#7BE057"
      strokeWidth="5"
      strokeLinecap="round"
      opacity="0.75"
    />
    {/* Eyes */}
    <ellipse cx="38" cy="54" rx="4.5" ry="5.5" fill="#1E1B18" />
    <ellipse cx="62" cy="52" rx="4.5" ry="5.5" fill="#1E1B18" />
    {/* Open Happy Mouth with Tongue */}
    <path
      d="M38 64 Q51 62 63 60 C64 74, 55 80, 46 79 C39 78, 36 72, 38 64 Z"
      fill="#1E1B18"
    />
    <path
      d="M42 75 Q52 70 60 72 C57 78, 49 80, 42 75 Z"
      fill="#EF233C"
    />
  </svg>
);

/** Cute Pink Worm from the reference artwork */
export const PinkWormCharacter: React.FC<CharacterProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Worm Curled Body */}
    <path
      d="M22 72 C24 85, 44 90, 62 84 C77 79, 80 65, 68 57 C61 52, 65 46, 72 41 C80 35, 79 20, 65 16 C51 12, 37 22, 38 36 C39 46, 48 53, 46 61 C44 68, 33 68, 28 65 C23 62, 21 67, 22 72 Z"
      fill="#FF6B81"
    />
    {/* Soft Highlight */}
    <path
      d="M48 25 C54 21, 63 21, 67 25"
      fill="none"
      stroke="#FFA3B1"
      strokeWidth="5"
      strokeLinecap="round"
      opacity="0.75"
    />
    {/* Segment Curves */}
    <path
      d="M47 59 Q56 62 64 58"
      fill="none"
      stroke="#E64E68"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M44 70 Q54 74 63 69"
      fill="none"
      stroke="#E64E68"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Eyes */}
    <circle cx="57" cy="36" r="4.5" fill="#1E1B18" />
    <circle cx="71" cy="32" r="4.2" fill="#1E1B18" />
    {/* Cute Curious Open Mouth */}
    <path
      d="M61 44 Q65 39 69 44 Q65 47 61 44 Z"
      fill="#1E1B18"
    />
  </svg>
);