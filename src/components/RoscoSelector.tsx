import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Play, Plus, BookOpen, Film, Trophy, Compass, Star, Trash2 } from 'lucide-react';
import { RoscoData } from '../types';

interface RoscoSelectorProps {
  roscos: RoscoData[];
  currentRoscoId: string;
  onSelectRosco: (rosco: RoscoData) => void;
  onOpenAIGenerator: () => void;
  onOpenCustomEditor: () => void;
  onDeleteCustomRosco?: (id: string) => void;
}

export const RoscoSelector: React.FC<RoscoSelectorProps> = ({
  roscos,
  currentRoscoId,
  onSelectRosco,
  onOpenAIGenerator,
  onOpenCustomEditor,
  onDeleteCustomRosco,
}) => {
  const getCategoryIcon = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('cine') || c.includes('tv')) return Film;
    if (c.includes('deporte') || c.includes('futbol')) return Trophy;
    if (c.includes('geo') || c.includes('mundo')) return Compass;
    if (c.includes('ia') || c.includes('personalizado')) return Sparkles;
    return BookOpen;
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'facil':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/80">Fácil</span>;
      case 'medio':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800/80">Medio</span>;
      case 'dificil':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800/80">Difícil</span>;
      case 'experto':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800/80">Experto</span>;
      default:
        return null;
    }
  };

  return (
    <div id="rosco-catalog-section" className="w-full">
      {/* Action shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <button
          id="btn-open-ai-generator"
          type="button"
          onClick={onOpenAIGenerator}
          className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-600/20 border border-amber-500/40 hover:border-amber-400 text-left transition-all group cursor-pointer shadow-lg shadow-amber-500/5 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-white font-black text-sm md:text-base flex items-center gap-1.5">
                <span>Generar con IA (Gemini)</span>
                <span className="px-1.5 py-0.5 bg-amber-400 text-slate-950 rounded text-[9px] font-extrabold uppercase">Nuevo</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Crea un rosco instantáneo sobre cualquier tema
              </p>
            </div>
          </div>
        </button>

        <button
          id="btn-open-custom-editor"
          type="button"
          onClick={onOpenCustomEditor}
          className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-left transition-all group cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-md shadow-sky-600/30 group-hover:scale-105 transition-transform">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <div className="text-white font-black text-sm md:text-base">
                Crear Rosco Propio
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Escribe o importa tus propias 27 preguntas
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Roscos Grid */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Catálogo de Roscos ({roscos.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {roscos.map((r) => {
          const isSelected = r.id === currentRoscoId;
          const Icon = getCategoryIcon(r.category);

          return (
            <motion.div
              key={r.id}
              whileHover={{ y: -2 }}
              className={`relative rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 border-sky-500 ring-2 ring-sky-500/30 shadow-lg shadow-sky-500/10'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                    <Icon className="w-3.5 h-3.5 text-sky-400" />
                    {r.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {getDifficultyBadge(r.difficulty)}
                    {r.isCustom && onDeleteCustomRosco && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomRosco(r.id);
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Eliminar este rosco"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h4 className="text-sm md:text-base font-bold text-white mb-1.5 leading-snug line-clamp-1">
                  {r.title}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {r.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <span className="text-[11px] text-slate-500 font-mono">
                  {r.letters.length} letras
                </span>
                <button
                  type="button"
                  onClick={() => onSelectRosco(r)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isSelected ? 'Jugando' : 'Jugar'}</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
