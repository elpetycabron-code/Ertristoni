import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Volume2, Mic, Clock, Users, User, Zap, Sparkles, Radio, Play } from 'lucide-react';
import { GameMode, GameSettings } from '../types';
import { speechManager } from '../utils/speech';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  player1Name: string;
  player2Name: string;
  onChangePlayer1Name: (name: string) => void;
  onChangePlayer2Name: (name: string) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  mode,
  onChangeMode,
  settings,
  onUpdateSettings,
  player1Name,
  player2Name,
  onChangePlayer1Name,
  onChangePlayer2Name,
}) => {
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isTestingVoice, setIsTestingVoice] = useState(false);

  useEffect(() => {
    speechManager.initVoices((voices) => {
      setAvailableVoices(voices);
    });
    setAvailableVoices(speechManager.getSpanishVoices());
  }, []);

  const handleTestVoice = () => {
    setIsTestingVoice(true);
    speechManager.speakDefinition(
      'starts_with',
      'A',
      'Unidad constituyente más pequeña de la materia ordinaria que tiene las propiedades de un elemento químico.',
      settings.speechRate,
      settings.speechVoice,
      () => setIsTestingVoice(true),
      () => setIsTestingVoice(false)
    );
  };

  if (!isOpen) return null;

  return (
    <div id="settings-drawer-overlay" className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-md h-full bg-slate-900 border-l border-slate-800 p-6 flex flex-col justify-between overflow-y-auto"
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
            <div className="flex items-center gap-2.5">
              <Settings className="w-5 h-5 text-sky-400" />
              <h3 className="text-lg font-black text-white">Ajustes de Partida</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Game Mode */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">
                Modo de Juego
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeMode('solo')}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                    mode === 'solo'
                      ? 'bg-sky-600 border-sky-400 text-white shadow-lg shadow-sky-600/30'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="text-xs font-bold">1 Jugador</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeMode('duel')}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                    mode === 'duel'
                      ? 'bg-gradient-to-r from-sky-600 to-orange-600 border-sky-400 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span className="text-xs font-bold">Duelo 2P</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeMode('practice')}
                  className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                    mode === 'practice'
                      ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/30'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-bold">Práctica</span>
                </button>
              </div>
            </div>

            {/* Player Names */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">
                Nombres de Concursantes
              </label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-500 shrink-0" />
                  <input
                    type="text"
                    value={player1Name}
                    onChange={(e) => onChangePlayer1Name(e.target.value)}
                    placeholder="Jugador Azul"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs outline-none focus:border-sky-400"
                  />
                </div>
                {mode === 'duel' && (
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-orange-500 shrink-0" />
                    <input
                      type="text"
                      value={player2Name}
                      onChange={(e) => onChangePlayer2Name(e.target.value)}
                      placeholder="Jugador Naranja"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs outline-none focus:border-orange-400"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Time limit */}
            {mode !== 'practice' && (
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tiempo Inicial por Jugador</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { sec: 60, label: '1 min' },
                    { sec: 100, label: '100s' },
                    { sec: 180, label: '3 min' },
                    { sec: 240, label: '4 min' },
                    { sec: 300, label: '5 min' },
                    { sec: 360, label: '6 min ⭐' },
                    { sec: 480, label: '8 min' },
                    { sec: 600, label: '10 min' },
                  ].map(({ sec, label }) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ initialTime: sec })}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                        settings.initialTime === sec
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-black shadow-md shadow-sky-500/20'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Audio & Speech */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Comentarista y Audio en Español</span>
              </label>
              <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                {/* Speech Synthesis Toggle */}
                <label className="flex items-center justify-between cursor-pointer text-xs">
                  <div>
                    <span className="text-white font-bold block">Comentarista en Español</span>
                    <span className="text-slate-400 text-[11px]">Lee las definiciones al estilo Pasapalabra</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.speechEnabled}
                    onChange={(e) => onUpdateSettings({ speechEnabled: e.target.checked })}
                    className="w-5 h-5 accent-sky-500 cursor-pointer rounded"
                  />
                </label>

                {/* Auto read on next letter */}
                {settings.speechEnabled && (
                  <>
                    <label className="flex items-center justify-between cursor-pointer text-xs pt-2.5 border-t border-slate-800">
                      <div>
                        <span className="text-slate-300 font-medium block">Lectura Automática</span>
                        <span className="text-slate-500 text-[11px]">Lee al pasar o cambiar de letra</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.autoRead}
                        onChange={(e) => onUpdateSettings({ autoRead: e.target.checked })}
                        className="w-4 h-4 accent-sky-500 cursor-pointer"
                      />
                    </label>

                    {/* Commentator reactions */}
                    <label className="flex items-center justify-between cursor-pointer text-xs pt-2.5 border-t border-slate-800">
                      <div>
                        <span className="text-slate-300 font-medium block">Exclamaciones del Presentador</span>
                        <span className="text-slate-500 text-[11px]">Dice ¡Correcto!, ¡Pasapalabra!, ¡Fallo!</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.commentatorReactions ?? true}
                        onChange={(e) => onUpdateSettings({ commentatorReactions: e.target.checked })}
                        className="w-4 h-4 accent-sky-500 cursor-pointer"
                      />
                    </label>

                    {/* Voice selector */}
                    {availableVoices.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-800">
                        <label className="block text-xs text-slate-400 mb-1 font-medium">
                          Voz del Comentarista
                        </label>
                        <select
                          value={settings.speechVoice || ''}
                          onChange={(e) => onUpdateSettings({ speechVoice: e.target.value || undefined })}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-sky-500 cursor-pointer"
                        >
                          <option value="">Automática / Mejor voz en Español</option>
                          {availableVoices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.lang})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Speed presets */}
                    <div className="pt-2.5 border-t border-slate-800">
                      <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
                        <span>Ritmo del presentador:</span>
                        <span className="text-sky-400 font-mono font-bold">{settings.speechRate}x</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 mb-2">
                        {[
                          { label: 'Tranquilo', rate: 0.9 },
                          { label: 'Televisión', rate: 1.05 },
                          { label: 'Rápido', rate: 1.25 },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => onUpdateSettings({ speechRate: item.rate })}
                            className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                              settings.speechRate === item.rate
                                ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="range"
                        min="0.8"
                        max="1.4"
                        step="0.05"
                        value={settings.speechRate}
                        onChange={(e) => onUpdateSettings({ speechRate: parseFloat(e.target.value) })}
                        className="w-full accent-sky-500 cursor-pointer"
                      />
                    </div>

                    {/* Test Voice Button */}
                    <div className="pt-2.5 border-t border-slate-800 flex justify-end">
                      <button
                        type="button"
                        onClick={handleTestVoice}
                        disabled={isTestingVoice}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isTestingVoice ? 'Comentarista hablando...' : 'Probar voz en directo'}</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Sound FX Toggle */}
                <label className="flex items-center justify-between cursor-pointer text-xs pt-2.5 border-t border-slate-800">
                  <span className="text-slate-300 font-medium">Efectos de sonido (Acierto, Fallo, Reloj)</span>
                  <input
                    type="checkbox"
                    checked={settings.soundEnabled}
                    onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-800 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow-lg uppercase tracking-wider transition-all"
          >
            Aplicar y Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
};
