import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Bot, X, Loader2, BookOpen, Film, Trophy, Compass, Music, Flame, Check } from 'lucide-react';
import { RoscoData } from '../types';

interface RoscoGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoscoGenerated: (rosco: RoscoData) => void;
}

const QUICK_TOPICS = [
  { label: 'Cine de los 80 y 90', icon: Film },
  { label: 'Historia Antigua y Roma', icon: BookOpen },
  { label: 'Música Rock y Pop', icon: Music },
  { label: 'Universo Harry Potter', icon: Sparkles },
  { label: 'Gastronomía y Cocina', icon: Flame },
  { label: 'Geografía de España y Europa', icon: Compass },
  { label: 'Champions League y Fútbol', icon: Trophy },
  { label: 'Ciencia y Universo', icon: Bot },
];

export const RoscoGeneratorModal: React.FC<RoscoGeneratorModalProps> = ({
  isOpen,
  onClose,
  onRoscoGenerated,
}) => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'facil' | 'medio' | 'dificil' | 'experto'>('medio');
  const [customInstructions, setCustomInstructions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async (selectedTopic?: string) => {
    const finalTopic = selectedTopic || topic.trim();
    if (!finalTopic) {
      setError('Por favor indica un tema para el rosco.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/rosco/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: finalTopic,
          difficulty,
          customInstructions,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Error al generar el rosco.');
      }

      const generatedData = await response.json();

      if (!generatedData.letters || generatedData.letters.length === 0) {
        throw new Error('El modelo no devolvió preguntas suficientes. Inténtalo de nuevo.');
      }

      const formattedRosco: RoscoData = {
        id: `ai-${Date.now()}`,
        title: generatedData.title || `Rosco de ${finalTopic}`,
        description: generatedData.description || `Generado con IA sobre ${finalTopic}`,
        category: generatedData.category || 'IA Temático',
        difficulty: (generatedData.difficulty as any) || difficulty,
        letters: generatedData.letters,
        isCustom: true,
      };

      onRoscoGenerated(formattedRosco);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocurrió un fallo al conectar con la IA de Gemini.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-generator-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Generar Rosco con IA</h2>
              <p className="text-xs text-slate-400">Crea un rosco de 27 letras (abecedario completo) sobre cualquier tema</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notice */}
        {error && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5">
              Tema del Rosco
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isLoading}
              placeholder="Ej: Star Wars, Mitología Nórdica, Cocina Española, Anatomía..."
              className="w-full px-4 py-3 bg-slate-950/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all"
            />
          </div>

          {/* Quick topic buttons */}
          <div>
            <span className="block text-xs font-semibold text-slate-400 mb-2">
              Sugerencias populares:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setTopic(item.label);
                      handleGenerate(item.label);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-slate-300 hover:text-white text-xs font-medium transition-all"
                  >
                    <Icon className="w-3.5 h-3.5 text-amber-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty selector */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5">
              Nivel de Dificultad
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['facil', 'medio', 'dificil', 'experto'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setDifficulty(diff)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                    difficulty === diff
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {diff === 'facil' ? 'Fácil' : diff === 'medio' ? 'Medio' : diff === 'dificil' ? 'Difícil' : 'Experto'}
                </button>
              ))}
            </div>
          </div>

          {/* Custom instructions optional */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5">
              Instrucciones Específicas <span className="text-slate-500 font-normal">(Opcional)</span>
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              disabled={isLoading}
              placeholder="Ej: Solo preguntas de la primera trilogía, o nivel escolar para 10 años"
              className="w-full px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white placeholder-slate-600 text-xs focus:border-slate-600 outline-none"
            />
          </div>
        </div>

        {/* Action button */}
        <div className="mt-6">
          <button
            type="button"
            disabled={isLoading || !topic.trim()}
            onClick={() => handleGenerate()}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generando 27 letras con Gemini 3.7...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generar Rosco y Jugar Ahora</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
