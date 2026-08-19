export type LetterStatus = 'pending' | 'active' | 'correct' | 'incorrect' | 'passed';

export type LetterPrefixType = 'starts_with' | 'contains';

export interface RoscoLetter {
  letter: string;
  type: LetterPrefixType;
  question: string;
  answer: string;
  synonyms?: string[];
  explanation?: string;
  status: LetterStatus;
  userAnswer?: string;
  timestamp?: number;
}

export interface RoscoData {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'facil' | 'medio' | 'dificil' | 'experto';
  letters: Omit<RoscoLetter, 'status'>[];
  isCustom?: boolean;
}

export type GameMode = 'solo' | 'duel' | 'practice';

export interface PlayerState {
  id: string;
  name: string;
  team: 'blue' | 'orange';
  score: number;
  errors: number;
  timeRemaining: number;
  letters: RoscoLetter[];
  currentIndex: number;
  isFinished: boolean;
  longestStreak: number;
  currentStreak: number;
  totalAnswered: number;
}

export interface GameSettings {
  initialTime: number; // in seconds, e.g. 100, 120, 150, 180, or 0 for unlimited
  soundEnabled: boolean;
  speechEnabled: boolean;
  speechRate: number; // 0.8 to 1.5
  speechVoice?: string;
  autoRead: boolean;
  commentatorReactions?: boolean;
  smartValidation: boolean;
  accentSensitive: boolean;
}

export interface HighScoreEntry {
  id: string;
  playerName: string;
  roscoTitle: string;
  score: number;
  errors: number;
  timeRemaining: number;
  date: string;
  mode: GameMode;
}
