import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, CheckCircle2, XCircle, RotateCcw, Award, Sparkles, Filter, ChevronRight, Share2, Star } from 'lucide-react';
import { PlayerState, GameMode, RoscoData } from '../types';
import { triggerConfetti } from '../utils/confetti';

interface GameSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayAgain: () => void;
  onChangeRosco: () => void;
  players: PlayerState[];
  mode: GameMode;
  roscoData: RoscoData;
}

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  isOpen,
  onClose,
  onPlayAgain,
  onChangeRosco,
  players,
  mode,
  roscoData,
}) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect' | 'unanswered'>('all');
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);

  const mainPlayer = players[0];
  const totalLetters = mainPlayer?.letters?.length || 27;
  const isPerfect = mainPlayer.score === totalLetters;
  const isDuel = mode === 'duel';

  // Determine winner for duel
  let winner: PlayerState | null = null;
  if (isDuel && players.length >= 2) {
    if (players[0].score > players[1].score) {
      winner = players[0];
    } else if (players[1].score > players[0].score) {
      winner = players[1];
    } else {
      // Tie breaker by fewest errors
      if (players[0].errors < players[1].errors) winner = players[0];
      else if (players[1].errors < players[0].errors) winner = players[1];
    }
  }

  useEffect(() => {
    if (isOpen) {
      // Trigger festive confetti if high score or winner
      const count = isPerfect ? 160 : 80;
      triggerConfetti({
        particleCount: count,
        spread: 80,
      });
    }
  }, [isOpen, isPerfect]);

  if (!isOpen) return null;

  const activeReviewLetters = mainPlayer.letters.filter((l) => {
    if (filter === 'correct') return l.status === 'correct';
    if (filter === 'incorrect') return l.status === 'incorrect';
    if (filter === 'unanswered') return l.status === 'passed' || l.status === 'pending';
    return true;
  });

  const accuracy =
    mainPlayer.totalAnswered > 0
      ? Math.round((mainPlayer.score / (mainPlayer.score + mainPlayer.errors || 1)) * 100)
      : 0;

  return (
    <div id="game-summary-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6"
      >
        {/* Banner Header */}
        <div className={`p-6 md:p-8 text-center text-white relative overflow-hidden ${
          isPerfect
            ? 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600'
            : 'bg-slate-900 border-b border-slate-800'
        }`}>
          <div className="relative z-10 flex flex-col items-center">
            {isPerfect ? (
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mb-3 shadow-lg ring-4 ring-white/40 animate-bounce">
                <Star className="w-10 h-10 text-yellow-200 fill-yellow-200" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-sky-500/20 backdrop-blur-md flex items-center justify-center mb-3 shadow-lg border border-sky-400/30">
                <Trophy className="w-9 h-9 text-amber-400" />
              </div>
            )}

            <h2 className="text-2xl md:text-3xl font-black tracking-tight uppercase italic">
              {isPerfect
                ? `¡¡¡EL BOTE ES TUYO!!! ¡${totalLetters} ACIERTOS!`
                : isDuel
                ? winner
                  ? `¡Victoria para ${winner.name}!`
                  : '¡Empate Técnico!'
                : '¡Fin de la Partida!'}
            </h2>
            <p className="text-sm md:text-base text-slate-400 mt-1 max-w-md">
              {roscoData.title}
            </p>
          </div>
        </div>

        {/* Score cards section */}
        <div className="p-6 md:p-8">
          {isDuel ? (
            /* Duel Comparison */
            <div className="grid grid-cols-2 gap-4 mb-6">
              {players.map((p) => {
                const isWin = winner?.id === p.id;
                const isBlue = p.team === 'blue';
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl p-4 border flex flex-col items-center text-center ${
                      isWin
                        ? 'bg-slate-950 border-sky-500 ring-2 ring-sky-500/30'
                        : 'bg-slate-950/40 border-slate-800'
                    }`}
                  >
                    {isWin && (
                      <span className="px-2.5 py-0.5 mb-2 bg-sky-500 text-slate-950 rounded-full text-xs font-black uppercase flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Ganador
                      </span>
                    )}
                    <span className={`font-black text-lg ${isBlue ? 'text-sky-400' : 'text-orange-400'}`}>
                      {p.name}
                    </span>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-emerald-400 font-bold text-sm">
                        {p.score} aciertos
                      </div>
                      <div className="text-rose-400 font-bold text-sm">
                        {p.errors} fallos
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Solo stats in Professional Polish metrics */
            <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Aciertos</p>
                <p className="text-3xl font-mono font-bold text-emerald-400">{mainPlayer.score}</p>
                <p className="text-[11px] text-slate-500 mt-1">de {totalLetters} letras</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Errores</p>
                <p className="text-3xl font-mono font-bold text-rose-500">{mainPlayer.errors}</p>
                <p className="text-[11px] text-slate-500 mt-1">fallos cometidos</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Precisión</p>
                <p className="text-3xl font-mono font-bold text-white">{accuracy}%</p>
                <p className="text-[11px] text-slate-500 mt-1">Racha max: {mainPlayer.longestStreak}</p>
              </div>
            </div>
          )}

          {/* Letter Breakdown / Review */}
          <div className="border border-slate-800 rounded-2xl bg-slate-950/40 p-4 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
              <span className="text-sm font-bold text-slate-300">Revisión de Letras y Respuestas</span>
              
              {/* Filter tabs */}
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todas ({mainPlayer.letters.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('correct')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    filter === 'correct' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Aciertos ({mainPlayer.score})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('incorrect')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    filter === 'incorrect' ? 'bg-rose-950 text-rose-300 border border-rose-700/50' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Fallos ({mainPlayer.errors})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('unanswered')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    filter === 'unanswered' ? 'bg-sky-950 text-sky-300 border border-sky-700/50' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Sin responder
                </button>
              </div>
            </div>

            {/* List of letters */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {activeReviewLetters.map((l, index) => {
                const isCorrect = l.status === 'correct';
                const isWrong = l.status === 'incorrect';

                return (
                  <div
                    key={`${l.letter}-${index}`}
                    className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-md flex items-center justify-center font-black text-xs text-white ${
                            isCorrect ? 'bg-emerald-600' : isWrong ? 'bg-rose-600' : 'bg-sky-600'
                          }`}
                        >
                          {l.letter}
                        </span>
                        <span className="font-bold text-slate-300">
                          {l.type === 'starts_with' ? 'Empieza por la' : 'Contiene la'} {l.letter}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCorrect && (
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Acertada
                          </span>
                        )}
                        {isWrong && (
                          <span className="text-rose-400 font-bold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Fallada
                          </span>
                        )}
                        {!isCorrect && !isWrong && (
                          <span className="text-sky-400 font-bold">Pasada / Pendiente</span>
                        )}
                      </div>
                    </div>

                    <p className="text-slate-300 text-xs italic">{l.question}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] border-t border-slate-800">
                      <span className="text-slate-400">
                        Respuesta correcta: <strong className="text-emerald-300 uppercase">{l.answer}</strong>
                      </span>
                      {l.userAnswer && isWrong && (
                        <span className="text-slate-400">
                          Tu respuesta: <strong className="text-rose-300 line-through">{l.userAnswer}</strong>
                        </span>
                      )}
                      {l.explanation && (
                        <span className="text-slate-400">
                          💡 {l.explanation}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {activeReviewLetters.length === 0 && (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No hay letras para este filtro.
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full sm:flex-1 py-4 px-6 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow-lg shadow-sky-600/20 uppercase tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Jugar de Nuevo</span>
            </button>

            <button
              type="button"
              onClick={onChangeRosco}
              className="w-full sm:flex-1 py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold rounded-xl uppercase tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Elegir Otro Rosco</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
