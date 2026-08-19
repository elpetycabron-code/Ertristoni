import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, CornerDownLeft, FastForward, HelpCircle, Check, X, Sparkles, RefreshCw } from 'lucide-react';
import { RoscoLetter } from '../types';

interface RoscoQuestionPanelProps {
  currentLetter: RoscoLetter | undefined;
  currentIndex: number;
  totalRemaining: number;
  onAnswer: (answer: string) => void;
  onPass: () => void;
  onSpeak: () => void;
  isSpeaking: boolean;
  teamColor?: 'blue' | 'orange';
  disabled?: boolean;
  lastFeedback?: {
    type: 'correct' | 'incorrect' | 'passed';
    letter: string;
    correctAnswer?: string;
    message?: string;
  } | null;
}

export const RoscoQuestionPanel: React.FC<RoscoQuestionPanelProps> = ({
  currentLetter,
  currentIndex,
  totalRemaining,
  onAnswer,
  onPass,
  onSpeak,
  isSpeaking,
  teamColor = 'blue',
  disabled = false,
  lastFeedback,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [showClue, setShowClue] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on letter change
  useEffect(() => {
    setInputVal('');
    setShowClue(false);
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentIndex, disabled]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !inputVal.trim()) return;
    onAnswer(inputVal.trim());
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ' && !inputVal.trim()) {
      // Space on empty input triggers Pasapalabra
      e.preventDefault();
      onPass();
    }
  };

  if (!currentLetter) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
        <p>No hay letras pendientes en este Rosco.</p>
      </div>
    );
  }

  const prefixText =
    currentLetter.type === 'starts_with'
      ? `EMPIEZA POR LA ${currentLetter.letter}`
      : `CONTIENE LA ${currentLetter.letter}`;

  const themeClasses =
    teamColor === 'orange'
      ? {
          badge: 'bg-orange-600 text-white shadow-orange-500/20 border-2 border-white',
          buttonPrimary: 'bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-600/25 uppercase tracking-wide',
          borderAccent: 'border-orange-500/30',
          focusRing: 'focus:border-orange-500',
        }
      : {
          badge: 'bg-sky-600 text-white shadow-sky-500/20 border-2 border-white',
          buttonPrimary: 'bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-600/25 uppercase tracking-wide',
          borderAccent: 'border-sky-500/30',
          focusRing: 'focus:border-sky-500',
        };

  return (
    <div
      id="rosco-question-panel"
      className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 flex flex-col justify-between transition-all"
    >
      {/* Header with Letter badge & Voice trigger */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3.5">
          <motion.div
            key={currentLetter.letter}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex items-center justify-center w-12 h-12 rounded-xl text-2xl font-black shadow-lg ${themeClasses.badge}`}
          >
            {currentLetter.letter}
          </motion.div>
          <div>
            <span className="text-xs md:text-sm font-bold tracking-wider text-slate-400 uppercase">
              {prefixText}:
            </span>
            <div className="text-xs text-slate-500 font-mono mt-0.5">
              {totalRemaining} pendientes
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Read aloud / TTS Commentator button with visual animation */}
          <button
            id="btn-speak-definition"
            type="button"
            onClick={onSpeak}
            className={`px-3 py-2 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold ${
              isSpeaking
                ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-md shadow-sky-500/30'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white'
            }`}
            title={isSpeaking ? 'Detener voz del comentarista' : 'Escuchar pregunta (Comentarista)'}
          >
            {isSpeaking ? (
              <>
                <div className="flex items-end gap-0.5 h-3.5">
                  <span className="w-1 bg-slate-950 rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                  <span className="w-1 bg-slate-950 rounded-full animate-bounce [animation-delay:-0.15s] h-3.5" />
                  <span className="w-1 bg-slate-950 rounded-full animate-bounce h-2" />
                </div>
                <span>Leyendo...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">Comentarista</span>
              </>
            )}
          </button>

          {/* Letter length / Hint helper */}
          <button
            id="btn-toggle-clue"
            type="button"
            onClick={() => setShowClue(!showClue)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all text-xs flex items-center gap-1.5 font-semibold"
            title="Ver pista de longitud"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Pista</span>
          </button>
        </div>
      </div>

      {/* Clue popup if requested */}
      <AnimatePresence>
        {showClue && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-amber-300 flex items-center justify-between"
          >
            <span>
              💡 Longitud: <strong>{currentLetter.answer.length} letras</strong> (Empieza por:{' '}
              {currentLetter.answer.charAt(0).toUpperCase()}...)
            </span>
            <button
              onClick={() => setShowClue(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Definition Text */}
      <div className="my-2 min-h-[95px] flex items-center">
        <motion.p
          key={currentLetter.question}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="text-lg md:text-xl font-medium leading-relaxed text-slate-100"
        >
          {currentLetter.question}
        </motion.p>
      </div>

      {/* Recent Feedback Banner if just answered */}
      <AnimatePresence>
        {lastFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`my-3 p-3 rounded-xl text-sm flex items-center gap-2 border font-medium ${
              lastFeedback.type === 'correct'
                ? 'bg-emerald-950/60 border-emerald-600 text-emerald-300'
                : lastFeedback.type === 'incorrect'
                ? 'bg-rose-950/60 border-rose-600 text-rose-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {lastFeedback.type === 'correct' && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
            {lastFeedback.type === 'incorrect' && <X className="w-4 h-4 text-rose-400 shrink-0" />}
            {lastFeedback.type === 'passed' && <RefreshCw className="w-4 h-4 text-sky-400 shrink-0" />}
            <span className="truncate">
              {lastFeedback.type === 'correct' && `¡Correcto! Letra ${lastFeedback.letter}`}
              {lastFeedback.type === 'incorrect' &&
                `¡Fallo en la ${lastFeedback.letter}! Solución: ${lastFeedback.correctAnswer}`}
              {lastFeedback.type === 'passed' && `Pasapalabra en la ${lastFeedback.letter}`}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answer Input Form & Actions */}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5">
        <div className="relative flex items-center">
          <input
            id="rosco-answer-input"
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Escribe tu respuesta aquí..."
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            className={`w-full bg-slate-950 border-2 border-slate-700 rounded-xl py-4 px-6 pr-32 text-xl md:text-2xl font-semibold uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-600 text-white transition-colors outline-none ${themeClasses.focusRing}`}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-800 text-slate-400 text-[11px] rounded font-mono hidden sm:block border border-slate-700">
            ENTER para enviar
          </div>
        </div>

        {/* Buttons Row */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* Pasapalabra Button */}
          <button
            id="btn-pasapalabra"
            type="button"
            onClick={onPass}
            disabled={disabled}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 text-white font-bold rounded-xl transition-all uppercase tracking-wide cursor-pointer text-sm md:text-base"
          >
            <FastForward className="w-5 h-5 text-sky-400" />
            <span>Pasapalabra</span>
          </button>

          {/* Submit Answer Button */}
          <button
            id="btn-submit-answer"
            type="submit"
            disabled={disabled || !inputVal.trim()}
            className={`flex items-center justify-center gap-2 px-8 py-4 font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base ${themeClasses.buttonPrimary}`}
          >
            <span>Enviar</span>
            <CornerDownLeft className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};
