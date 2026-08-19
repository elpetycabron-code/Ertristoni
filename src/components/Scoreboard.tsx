import React from 'react';
import { motion } from 'motion/react';
import { Timer, CheckCircle2, XCircle, Flame, Pause, Play, RotateCcw, Volume2, VolumeX, Sparkles, Trophy, Mic, MicOff } from 'lucide-react';
import { PlayerState, GameMode } from '../types';

interface ScoreboardProps {
  mode: GameMode;
  players: PlayerState[];
  activePlayerIndex: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  speechEnabled?: boolean;
  onToggleSpeech?: () => void;
  isSpeaking?: boolean;
  title?: string;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  mode,
  players,
  activePlayerIndex,
  isPaused,
  onTogglePause,
  onRestart,
  soundEnabled,
  onToggleSound,
  speechEnabled = true,
  onToggleSpeech,
  isSpeaking = false,
  title,
}) => {
  const activePlayer = players[activePlayerIndex] || players[0];

  const formatTime = (seconds: number) => {
    if (seconds === 0 && mode === 'practice') return '∞';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div id="game-scoreboard-bar" className="w-full bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl mb-4">
      {/* Top row: Title and global controls */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/80 mb-3 text-xs md:text-sm">
        <div className="flex items-center gap-2 text-slate-300 font-semibold truncate">
          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{title || 'El Rosco de Pasapalabra'}</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[11px] font-medium uppercase">
            {mode === 'solo' ? 'Individual' : mode === 'duel' ? 'Duelo 2P' : 'Práctica'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Commentator Voice Toggle */}
          {onToggleSpeech && (
            <button
              id="btn-toggle-speech-scoreboard"
              type="button"
              onClick={onToggleSpeech}
              className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
                speechEnabled
                  ? isSpeaking
                    ? 'bg-sky-500 text-slate-950 border-sky-400 animate-pulse'
                    : 'bg-slate-800 text-sky-400 border-slate-700 hover:bg-slate-700 hover:text-sky-300'
                  : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-400'
              }`}
              title={speechEnabled ? 'Comentarista activado (Click para desactivar)' : 'Activar comentarista de voz'}
            >
              {speechEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{speechEnabled ? 'Voz ON' : 'Voz OFF'}</span>
            </button>
          )}

          <button
            id="btn-toggle-sound"
            type="button"
            onClick={onToggleSound}
            className={`p-2 rounded-xl border transition-all ${
              soundEnabled
                ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                : 'bg-rose-950/40 text-rose-300 border-rose-800/60'
            }`}
            title={soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {mode !== 'practice' && (
            <button
              id="btn-toggle-pause"
              type="button"
              onClick={onTogglePause}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-bold text-xs transition-all ${
                isPaused
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? 'Reanudar' : 'Pausa'}</span>
            </button>
          )}

          <button
            id="btn-restart-game"
            type="button"
            onClick={onRestart}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all"
            title="Reiniciar partida"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Players Scoreboard Display */}
      {mode === 'duel' ? (
        /* 2 Players Duel layout */
        <div className="grid grid-cols-2 gap-3 md:gap-6">
          {players.map((player, idx) => {
            const isTurn = idx === activePlayerIndex;
            const isBlue = player.team === 'blue';
            const isLowTime = player.timeRemaining <= 15 && player.timeRemaining > 0;

            return (
              <motion.div
                key={player.id}
                animate={isTurn ? { scale: [1, 1.01, 1] } : {}}
                className={`relative rounded-xl p-3 md:p-4 border transition-all ${
                  isTurn
                    ? isBlue
                      ? 'bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/20'
                      : 'bg-orange-950/60 border-orange-500 ring-2 ring-orange-500/30 shadow-lg shadow-orange-500/20'
                    : 'bg-slate-950/40 border-slate-800 opacity-70'
                }`}
              >
                {/* Active turn badge indicator */}
                {isTurn && (
                  <span
                    className={`absolute -top-2.5 left-3 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow-md ${
                      isBlue ? 'bg-blue-600' : 'bg-orange-600'
                    }`}
                  >
                    Turno actual
                  </span>
                )}

                <div className="flex items-center justify-between mb-2">
                  <span className={`font-black text-sm md:text-base ${isBlue ? 'text-blue-300' : 'text-orange-300'}`}>
                    {player.name}
                  </span>
                  <div
                    className={`flex items-center gap-1 font-mono font-black text-base md:text-lg ${
                      isLowTime ? 'text-rose-400 animate-bounce' : 'text-slate-100'
                    }`}
                  >
                    <Timer className="w-4 h-4 text-slate-400" />
                    <span>{formatTime(player.timeRemaining)}</span>
                  </div>
                </div>

                {/* Score Pills */}
                <div className="flex items-center gap-2 text-xs md:text-sm">
                  <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-950/60 border border-emerald-800/80 rounded-lg text-emerald-300 font-black">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{player.score}</span>
                  </div>
                  <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-rose-950/60 border border-rose-800/80 rounded-lg text-rose-300 font-black">
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>{player.errors}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* Single Player / Practice layout */
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Player info & streak */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-sky-500 flex items-center justify-center font-black text-sky-400 text-lg shadow-md shadow-sky-500/20">
              {activePlayer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>{activePlayer.name}</span>
                {activePlayer.currentStreak >= 3 && (
                  <span className="flex items-center gap-0.5 px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-[10px] font-extrabold animate-pulse">
                    <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {activePlayer.currentStreak} racha!
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400">
                Racha máx: <strong className="text-slate-200">{activePlayer.longestStreak}</strong>
              </div>
            </div>
          </div>

          {/* Stats: Hits, Time, and Misses in Professional Polish layout */}
          <div className="flex items-center justify-around sm:justify-end gap-6 md:gap-10 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
            {/* Aciertos */}
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Aciertos</p>
              <p className="text-2xl md:text-3xl font-mono text-emerald-400 font-bold">{String(activePlayer.score).padStart(2, '0')}</p>
            </div>

            {/* Tiempo */}
            {mode !== 'practice' && (
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Tiempo</p>
                <p className={`text-2xl md:text-3xl font-mono font-bold ${activePlayer.timeRemaining <= 15 ? 'text-rose-400 animate-pulse' : 'text-white'}`}>
                  {formatTime(activePlayer.timeRemaining)}
                </p>
              </div>
            )}

            {/* Errores */}
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Errores</p>
              <p className="text-2xl md:text-3xl font-mono text-rose-500 font-bold">{String(activePlayer.errors).padStart(2, '0')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
