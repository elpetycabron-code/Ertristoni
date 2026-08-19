import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  Sparkles,
  Settings as SettingsIcon,
  Play,
  RotateCcw,
  BookOpen,
  Volume2,
  VolumeX,
  Users,
  Flame,
  HelpCircle,
  PlusCircle,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

import {
  RoscoData,
  RoscoLetter,
  GameMode,
  PlayerState,
  GameSettings,
} from './types';
import { PREBUILT_ROSCOS } from './data/prebuiltRoscos';
import { soundManager } from './utils/audio';
import { speechManager } from './utils/speech';
import { checkAnswerLocally } from './utils/validation';

import { RoscoCircle } from './components/RoscoCircle';
import { RoscoQuestionPanel } from './components/RoscoQuestionPanel';
import { Scoreboard } from './components/Scoreboard';
import { GameSummaryModal } from './components/GameSummaryModal';
import { RoscoGeneratorModal } from './components/RoscoGeneratorModal';
import { RoscoCustomEditorModal } from './components/RoscoCustomEditorModal';
import { RoscoSelector } from './components/RoscoSelector';
import { SettingsDrawer } from './components/SettingsDrawer';

const LOCAL_STORAGE_KEY_CUSTOM_ROSCOS = 'el_rosco_custom_data_v1';
const LOCAL_STORAGE_KEY_SETTINGS = 'el_rosco_settings_v1';

export default function App() {
  // --- Roscos Catalog State ---
  const [allRoscos, setAllRoscos] = useState<RoscoData[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_CUSTOM_ROSCOS);
      if (saved) {
        const custom = JSON.parse(saved);
        return [...PREBUILT_ROSCOS, ...custom];
      }
    } catch {
      // fallback
    }
    return PREBUILT_ROSCOS;
  });

  const [selectedRosco, setSelectedRosco] = useState<RoscoData>(PREBUILT_ROSCOS[0]);
  const [viewTab, setViewTab] = useState<'game' | 'catalog'>('game');

  // --- Settings State ---
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          initialTime: 360,
        };
      }
    } catch {
      // fallback
    }
    return {
      initialTime: 360,
      soundEnabled: true,
      speechEnabled: true,
      speechRate: 1.05,
      autoRead: true,
      commentatorReactions: true,
      smartValidation: true,
      accentSensitive: false,
    };
  });

  const [gameMode, setGameMode] = useState<GameMode>('solo');
  const [player1Name, setPlayer1Name] = useState('Concursante Azul');
  const [player2Name, setPlayer2Name] = useState('Concursante Naranja');

  // --- UI Modals State ---
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [isCustomEditorOpen, setIsCustomEditorOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  // --- Live Game State ---
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [lastFeedback, setLastFeedback] = useState<{
    type: 'correct' | 'incorrect' | 'passed';
    letter: string;
    correctAnswer?: string;
    message?: string;
  } | null>(null);

  // Initialize player letter objects
  const initPlayerLetters = useCallback(
    (rosco: RoscoData): RoscoLetter[] => {
      return rosco.letters.map((l) => ({
        ...l,
        status: 'pending',
      }));
    },
    []
  );

  const [players, setPlayers] = useState<PlayerState[]>(() => [
    {
      id: 'p1',
      name: 'Concursante Azul',
      team: 'blue',
      score: 0,
      errors: 0,
      timeRemaining: 360,
      letters: initPlayerLetters(PREBUILT_ROSCOS[0]),
      currentIndex: 0,
      isFinished: false,
      longestStreak: 0,
      currentStreak: 0,
      totalAnswered: 0,
    },
    {
      id: 'p2',
      name: 'Concursante Naranja',
      team: 'orange',
      score: 0,
      errors: 0,
      timeRemaining: 360,
      letters: initPlayerLetters(PREBUILT_ROSCOS[0]),
      currentIndex: 0,
      isFinished: false,
      longestStreak: 0,
      currentStreak: 0,
      totalAnswered: 0,
    },
  ]);

  // Persist settings
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Helper to start/reset game
  const resetGame = useCallback(
    (rosco: RoscoData = selectedRosco, mode: GameMode = gameMode) => {
      speechManager.stop();
      setIsSpeaking(false);
      setIsGameOver(false);
      setIsPaused(false);
      setIsSummaryOpen(false);
      setActivePlayerIndex(0);
      setLastFeedback(null);

      const time = mode === 'practice' ? 0 : settings.initialTime;

      setPlayers([
        {
          id: 'p1',
          name: player1Name || 'Concursante Azul',
          team: 'blue',
          score: 0,
          errors: 0,
          timeRemaining: time,
          letters: initPlayerLetters(rosco),
          currentIndex: 0,
          isFinished: false,
          longestStreak: 0,
          currentStreak: 0,
          totalAnswered: 0,
        },
        {
          id: 'p2',
          name: player2Name || 'Concursante Naranja',
          team: 'orange',
          score: 0,
          errors: 0,
          timeRemaining: time,
          letters: initPlayerLetters(rosco),
          currentIndex: 0,
          isFinished: false,
          longestStreak: 0,
          currentStreak: 0,
          totalAnswered: 0,
        },
      ]);
    },
    [selectedRosco, gameMode, settings.initialTime, player1Name, player2Name, initPlayerLetters]
  );

  // Switch Rosco and start game
  const handleSelectRosco = (rosco: RoscoData) => {
    setSelectedRosco(rosco);
    resetGame(rosco, gameMode);
    setViewTab('game');
  };

  // Find next unanswered letter
  const findNextIndex = (letters: RoscoLetter[], startIndex: number): number => {
    const total = letters.length;
    for (let i = 1; i <= total; i++) {
      const idx = (startIndex + i) % total;
      if (letters[idx].status === 'pending' || letters[idx].status === 'passed') {
        return idx;
      }
    }
    return startIndex; // If none left
  };

  // Check if player has finished all 25 letters
  const isPlayerComplete = (letters: RoscoLetter[]): boolean => {
    return letters.every((l) => l.status === 'correct' || l.status === 'incorrect');
  };

  // Get active player reference
  const activePlayer = players[activePlayerIndex] || players[0];
  const activeLetter = activePlayer.letters[activePlayer.currentIndex];
  const totalRemainingLetters = activePlayer.letters.filter(
    (l) => l.status === 'pending' || l.status === 'passed'
  ).length;

  // Read question via Speech Synthesis (Spanish Commentator)
  const handleSpeakCurrent = useCallback(() => {
    if (!activeLetter || !settings.speechEnabled) return;
    speechManager.speakDefinition(
      activeLetter.type,
      activeLetter.letter,
      activeLetter.question,
      settings.speechRate,
      settings.speechVoice,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  }, [activeLetter, settings.speechEnabled, settings.speechRate, settings.speechVoice]);

  // Auto-read on letter transition if enabled
  useEffect(() => {
    if (
      settings.speechEnabled &&
      settings.autoRead &&
      !isPaused &&
      !isGameOver &&
      activeLetter &&
      viewTab === 'game'
    ) {
      const timer = setTimeout(() => {
        handleSpeakCurrent();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [activePlayer.currentIndex, activePlayerIndex, settings.autoRead, settings.speechEnabled, isPaused, isGameOver, viewTab, handleSpeakCurrent]);

  // Main Answer handler
  const handleAnswer = (userAnswer: string) => {
    if (isGameOver || isPaused || !activeLetter) return;

    speechManager.stop();
    setIsSpeaking(false);

    const isCorrect = checkAnswerLocally(
      userAnswer,
      activeLetter.answer,
      activeLetter.synonyms || []
    );

    const letterChar = activeLetter.letter;
    const correctSolution = activeLetter.answer;

    setPlayers((prev) => {
      const nextPlayers = [...prev];
      const currentPlayer = { ...nextPlayers[activePlayerIndex] };
      const nextLetters = [...currentPlayer.letters];

      const newStatus = isCorrect ? 'correct' : 'incorrect';
      nextLetters[currentPlayer.currentIndex] = {
        ...nextLetters[currentPlayer.currentIndex],
        status: newStatus,
        userAnswer,
      };

      const newScore = isCorrect ? currentPlayer.score + 1 : currentPlayer.score;
      const newErrors = isCorrect ? currentPlayer.errors : currentPlayer.errors + 1;
      const newCurrentStreak = isCorrect ? currentPlayer.currentStreak + 1 : 0;
      const newLongestStreak = Math.max(currentPlayer.longestStreak, newCurrentStreak);
      const newTotalAnswered = currentPlayer.totalAnswered + 1;

      const playerFinished = isPlayerComplete(nextLetters);

      currentPlayer.letters = nextLetters;
      currentPlayer.score = newScore;
      currentPlayer.errors = newErrors;
      currentPlayer.currentStreak = newCurrentStreak;
      currentPlayer.longestStreak = newLongestStreak;
      currentPlayer.totalAnswered = newTotalAnswered;
      currentPlayer.isFinished = playerFinished;

      // Calculate next index
      const nextIndex = findNextIndex(nextLetters, currentPlayer.currentIndex);
      currentPlayer.currentIndex = nextIndex;

      nextPlayers[activePlayerIndex] = currentPlayer;
      return nextPlayers;
    });

    // Sound and feedback
    if (isCorrect) {
      if (settings.soundEnabled) soundManager.playCorrect();
      setLastFeedback({
        type: 'correct',
        letter: letterChar,
        correctAnswer: correctSolution,
      });
    } else {
      if (settings.soundEnabled) soundManager.playIncorrect();
      setLastFeedback({
        type: 'incorrect',
        letter: letterChar,
        correctAnswer: correctSolution,
      });
    }

    // Turn transition in Duel mode:
    // In TV show: a hit keeps the turn! A miss gives the turn to the other player!
    setTimeout(() => {
      if (gameMode === 'duel') {
        if (!isCorrect) {
          // Switch to other player if other player is not finished/time > 0
          const otherIndex = activePlayerIndex === 0 ? 1 : 0;
          const otherPlayer = players[otherIndex];
          if (!otherPlayer.isFinished && otherPlayer.timeRemaining > 0) {
            setActivePlayerIndex(otherIndex);
          }
        }
      }

      // Check if game over (solo complete or both duel complete)
      setPlayers((current) => {
        const p1 = current[0];
        const p2 = current[1];

        if (gameMode === 'solo' || gameMode === 'practice') {
          if (p1.isFinished) {
            finishGame(current);
          }
        } else if (gameMode === 'duel') {
          if (
            (p1.isFinished || p1.timeRemaining <= 0) &&
            (p2.isFinished || p2.timeRemaining <= 0)
          ) {
            finishGame(current);
          }
        }
        return current;
      });
    }, 100);
  };

  // Pasapalabra / Pass handler
  const handlePass = () => {
    if (isGameOver || isPaused || !activeLetter) return;

    speechManager.stop();
    setIsSpeaking(false);

    if (settings.soundEnabled) soundManager.playPass();

    const letterChar = activeLetter.letter;
    setLastFeedback({
      type: 'passed',
      letter: letterChar,
    });

    setPlayers((prev) => {
      const nextPlayers = [...prev];
      const currentPlayer = { ...nextPlayers[activePlayerIndex] };
      const nextLetters = [...currentPlayer.letters];

      if (nextLetters[currentPlayer.currentIndex].status === 'pending') {
        nextLetters[currentPlayer.currentIndex] = {
          ...nextLetters[currentPlayer.currentIndex],
          status: 'passed',
        };
      }

      const nextIndex = findNextIndex(nextLetters, currentPlayer.currentIndex);
      currentPlayer.currentIndex = nextIndex;
      currentPlayer.letters = nextLetters;
      nextPlayers[activePlayerIndex] = currentPlayer;
      return nextPlayers;
    });

    // In duel mode, saying Pasapalabra shifts turn immediately to player 2!
    if (gameMode === 'duel') {
      const otherIndex = activePlayerIndex === 0 ? 1 : 0;
      const otherPlayer = players[otherIndex];
      if (!otherPlayer.isFinished && otherPlayer.timeRemaining > 0) {
        setActivePlayerIndex(otherIndex);
      }
    }
  };

  // Finish Game & trigger victory sounds / modal
  const finishGame = useCallback(
    (currentPlayers: PlayerState[]) => {
      setIsGameOver(true);
      speechManager.stop();
      setIsSpeaking(false);

      const p1 = currentPlayers[0];
      const totalLetters = p1.letters.length;
      if (p1.score >= Math.floor(totalLetters * 0.8) || (gameMode === 'solo' && p1.score === totalLetters)) {
        if (settings.soundEnabled) soundManager.playVictory();
      } else {
        if (settings.soundEnabled) soundManager.playTimeUp();
      }

      setIsSummaryOpen(true);
    },
    [gameMode, settings.soundEnabled]
  );

  // Timer Tick Hook
  useEffect(() => {
    if (isPaused || isGameOver || gameMode === 'practice' || viewTab !== 'game') {
      return;
    }

    const interval = setInterval(() => {
      setPlayers((prev) => {
        const next = [...prev];
        const currentPlayer = { ...next[activePlayerIndex] };

        if (currentPlayer.timeRemaining <= 0) {
          return next;
        }

        const newTime = currentPlayer.timeRemaining - 1;
        currentPlayer.timeRemaining = newTime;

        // Subtle tick sound under 10 seconds
        if (newTime <= 10 && newTime > 0 && settings.soundEnabled) {
          soundManager.playTick();
        }

        // Time up for this player
        if (newTime <= 0) {
          if (settings.soundEnabled) soundManager.playTimeUp();

          if (gameMode === 'solo') {
            clearInterval(interval);
            finishGame(next);
          } else if (gameMode === 'duel') {
            const otherIdx = activePlayerIndex === 0 ? 1 : 0;
            const otherP = next[otherIdx];
            if (otherP.timeRemaining > 0 && !otherP.isFinished) {
              setActivePlayerIndex(otherIdx);
            } else {
              clearInterval(interval);
              finishGame(next);
            }
          }
        }

        next[activePlayerIndex] = currentPlayer;
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    isPaused,
    isGameOver,
    gameMode,
    activePlayerIndex,
    settings.soundEnabled,
    finishGame,
    viewTab,
  ]);

  // Handle saving new Custom / AI generated Rosco
  const handleSaveNewRosco = (newRosco: RoscoData) => {
    setAllRoscos((prev) => {
      const updated = [newRosco, ...prev];
      const customOnly = updated.filter((r) => r.isCustom);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_CUSTOM_ROSCOS, JSON.stringify(customOnly));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    handleSelectRosco(newRosco);
  };

  const handleDeleteCustomRosco = (id: string) => {
    setAllRoscos((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      const customOnly = updated.filter((r) => r.isCustom);
      localStorage.setItem(LOCAL_STORAGE_KEY_CUSTOM_ROSCOS, JSON.stringify(customOnly));
      return updated;
    });
    if (selectedRosco.id === id) {
      handleSelectRosco(PREBUILT_ROSCOS[0]);
    }
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (isSettingsOpen || isAIGeneratorOpen || isCustomEditorOpen || isSummaryOpen) return;
      if (e.key === 'p' && e.ctrlKey) {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isSettingsOpen, isAIGeneratorOpen, isCustomEditorOpen, isSummaryOpen]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white font-sans">
      {/* Top Navbar */}
      <header id="main-header" className="w-full h-20 px-6 md:px-10 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 sticky top-0 z-40">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-sky-600/30">
              R
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white uppercase italic">
                Er Tristorosco
              </h1>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest hidden sm:block">
                Pasapalabra • Edición Pro
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2.5">
            <button
              id="nav-btn-game-view"
              type="button"
              onClick={() => setViewTab('game')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewTab === 'game'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/25'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Juego</span>
            </button>

            <button
              id="nav-btn-catalog-view"
              type="button"
              onClick={() => setViewTab('catalog')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewTab === 'catalog'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/25'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Catálogo ({allRoscos.length})</span>
            </button>

            <button
              id="nav-btn-ai-gen"
              type="button"
              onClick={() => setIsAIGeneratorOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Generar IA</span>
            </button>

            <button
              id="nav-btn-settings"
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all"
              title="Ajustes de partida"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        {viewTab === 'catalog' ? (
          /* Catalog View */
          <div className="py-4">
            <RoscoSelector
              roscos={allRoscos}
              currentRoscoId={selectedRosco.id}
              onSelectRosco={handleSelectRosco}
              onOpenAIGenerator={() => setIsAIGeneratorOpen(true)}
              onOpenCustomEditor={() => setIsCustomEditorOpen(true)}
              onDeleteCustomRosco={handleDeleteCustomRosco}
            />
          </div>
        ) : (
          /* Live Game View */
          <div className="flex flex-col items-center">
            {/* Top Scoreboard Bar */}
            <Scoreboard
              mode={gameMode}
              players={players}
              activePlayerIndex={activePlayerIndex}
              isPaused={isPaused}
              onTogglePause={() => setIsPaused(!isPaused)}
              onRestart={() => resetGame()}
              soundEnabled={settings.soundEnabled}
              onToggleSound={() =>
                setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
              }
              speechEnabled={settings.speechEnabled}
              onToggleSpeech={() =>
                setSettings((s) => ({ ...s, speechEnabled: !s.speechEnabled }))
              }
              isSpeaking={isSpeaking}
              title={selectedRosco.title}
            />

            {/* Game Arena Layout: Circular Wheel & Question Panel */}
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center justify-items-center my-2">
              {/* Rosco Circular Board */}
              <div className="lg:col-span-6 flex items-center justify-center p-2">
                <RoscoCircle
                  letters={activePlayer.letters}
                  currentIndex={activePlayer.currentIndex}
                  teamColor={activePlayer.team}
                  size={420}
                  onLetterClick={(idx) => {
                    if (gameMode === 'practice' || isPaused) {
                      setPlayers((prev) => {
                        const copy = [...prev];
                        copy[activePlayerIndex].currentIndex = idx;
                        return copy;
                      });
                    }
                  }}
                  centerContent={
                    <div className="w-[280px] md:w-[300px] h-[280px] md:h-[300px] bg-slate-900 rounded-full border border-slate-800 flex flex-col items-center justify-center p-6 text-center shadow-inner select-none">
                      <span className="text-sky-500 text-5xl md:text-6xl font-black mb-2 drop-shadow-md">
                        {activeLetter?.letter || 'A'}
                      </span>
                      <div className="h-px w-14 bg-slate-700 mb-3" />
                      <p className="text-xs md:text-sm uppercase tracking-wider text-slate-400 font-bold mb-1">
                        {activeLetter?.type === 'starts_with' ? 'Empieza por' : 'Contiene la'} {activeLetter?.letter || 'A'}:
                      </p>
                      <p className="text-xs font-mono font-bold text-emerald-400 bg-slate-950/90 px-3 py-1 rounded-full border border-slate-800 mt-1">
                        {activePlayer.score}/{activePlayer.letters.length} Aciertos
                      </p>
                    </div>
                  }
                />
              </div>

              {/* Rosco Question and Interaction Panel */}
              <div className="lg:col-span-6 w-full max-w-xl">
                <RoscoQuestionPanel
                  currentLetter={activeLetter}
                  currentIndex={activePlayer.currentIndex}
                  totalRemaining={totalRemainingLetters}
                  onAnswer={handleAnswer}
                  onPass={handlePass}
                  onSpeak={handleSpeakCurrent}
                  isSpeaking={isSpeaking}
                  teamColor={activePlayer.team}
                  disabled={isPaused || isGameOver}
                  lastFeedback={lastFeedback}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 px-4 py-3 text-center text-xs text-slate-500">
        <p>
          Er Tristorosco • Inspirado en el mítico formato televisivo de Pasapalabra • Con inteligencia artificial de Google Gemini 3.7
        </p>
      </footer>

      {/* Modals & Drawers */}
      <GameSummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        onPlayAgain={() => resetGame()}
        onChangeRosco={() => {
          setIsSummaryOpen(false);
          setViewTab('catalog');
        }}
        players={players}
        mode={gameMode}
        roscoData={selectedRosco}
      />

      <RoscoGeneratorModal
        isOpen={isAIGeneratorOpen}
        onClose={() => setIsAIGeneratorOpen(false)}
        onRoscoGenerated={handleSaveNewRosco}
      />

      <RoscoCustomEditorModal
        isOpen={isCustomEditorOpen}
        onClose={() => setIsCustomEditorOpen(false)}
        onSaveRosco={handleSaveNewRosco}
      />

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        mode={gameMode}
        onChangeMode={(m) => {
          setGameMode(m);
          resetGame(selectedRosco, m);
        }}
        settings={settings}
        onUpdateSettings={(newVals) => setSettings((s) => ({ ...s, ...newVals }))}
        player1Name={player1Name}
        player2Name={player2Name}
        onChangePlayer1Name={setPlayer1Name}
        onChangePlayer2Name={setPlayer2Name}
      />
    </div>
  );
}
