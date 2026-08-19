import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Edit3, Save, X, Plus, Trash2, Download, Upload, Check } from 'lucide-react';
import { RoscoData, RoscoLetter } from '../types';

interface RoscoCustomEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRosco: (rosco: RoscoData) => void;
  initialRosco?: RoscoData;
}

const DEFAULT_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
];

export const RoscoCustomEditorModal: React.FC<RoscoCustomEditorModalProps> = ({
  isOpen,
  onClose,
  onSaveRosco,
  initialRosco,
}) => {
  const [title, setTitle] = useState(initialRosco?.title || 'Mi Rosco Personalizado');
  const [description, setDescription] = useState(initialRosco?.description || 'Rosco creado a medida');
  const [category, setCategory] = useState(initialRosco?.category || 'Personalizado');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const [lettersData, setLettersData] = useState<Omit<RoscoLetter, 'status'>[]>(() => {
    if (initialRosco?.letters && initialRosco.letters.length === 27) {
      return initialRosco.letters;
    }
    return DEFAULT_LETTERS.map((letter) => ({
      letter,
      type: ['Ñ', 'X', 'Y'].includes(letter) ? 'contains' : 'starts_with',
      question: '',
      answer: '',
      synonyms: [],
      explanation: '',
    }));
  });

  if (!isOpen) return null;

  const currentLetterData = lettersData[selectedIdx];

  const updateCurrentLetter = (field: keyof Omit<RoscoLetter, 'status'>, value: any) => {
    setLettersData((prev) => {
      const copy = [...prev];
      copy[selectedIdx] = {
        ...copy[selectedIdx],
        [field]: value,
      };
      return copy;
    });
  };

  const handleSave = () => {
    const customRosco: RoscoData = {
      id: initialRosco?.id || `custom-${Date.now()}`,
      title: title.trim() || 'Rosco Personalizado',
      description: description.trim(),
      category: category.trim() || 'Personalizado',
      difficulty: 'medio',
      letters: lettersData,
      isCustom: true,
    };
    onSaveRosco(customRosco);
    onClose();
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({
      title,
      description,
      category,
      letters: lettersData
    }, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `${title.replace(/\s+/g, '_')}_rosco.json`);
    dlAnchor.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.letters && Array.isArray(parsed.letters)) {
          if (parsed.title) setTitle(parsed.title);
          if (parsed.description) setDescription(parsed.description);
          if (parsed.category) setCategory(parsed.category);
          setLettersData(parsed.letters);
        }
      } catch (err) {
        alert('Archivo JSON no válido.');
      }
    };
    reader.readAsText(file);
  };

  const filledCount = lettersData.filter((l) => l.question.trim() && l.answer.trim()).length;

  return (
    <div id="custom-editor-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8 my-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Editor de Rosco Propio</h2>
              <p className="text-xs text-slate-400">
                Completa tus 27 definiciones ({filledCount}/27 listas)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer text-xs flex items-center gap-1">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Importar</span>
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
            <button
              onClick={handleExportJSON}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all text-xs flex items-center gap-1"
              title="Descargar JSON"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rosco Title & Category */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              Título del Rosco
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Cumpleaños de Carlos, Rosco Friki..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
              Categoría
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Ej: Amigos, Escuela..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-400"
            />
          </div>
        </div>

        {/* Letters Navigation Grid */}
        <div className="mb-6">
          <span className="block text-xs font-bold uppercase text-slate-400 mb-2">
            Selecciona una letra para editar:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {lettersData.map((l, index) => {
              const isFilled = l.question.trim() && l.answer.trim();
              const isCurrent = index === selectedIdx;
              return (
                <button
                  key={`${l.letter}-${index}`}
                  type="button"
                  onClick={() => setSelectedIdx(index)}
                  className={`w-8 h-8 rounded-lg font-black text-xs transition-all flex items-center justify-center relative ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300 scale-110 z-10'
                      : isFilled
                      ? 'bg-emerald-800 text-emerald-100 border border-emerald-600'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {l.letter}
                  {isFilled && !isCurrent && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-slate-900" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Letter Form Card */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-xl">
                {currentLetterData.letter}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCurrentLetter('type', 'starts_with')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    currentLetterData.type === 'starts_with'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Empieza por la {currentLetterData.letter}
                </button>
                <button
                  type="button"
                  onClick={() => updateCurrentLetter('type', 'contains')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    currentLetterData.type === 'contains'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Contiene la {currentLetterData.letter}
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Letra {selectedIdx + 1} de {lettersData.length}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                Definición / Pregunta
              </label>
              <textarea
                rows={2}
                value={currentLetterData.question}
                onChange={(e) => updateCurrentLetter('question', e.target.value)}
                placeholder={`Escribe aquí la pista para la letra ${currentLetterData.letter}...`}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                  Respuesta Correcta
                </label>
                <input
                  type="text"
                  value={currentLetterData.answer}
                  onChange={(e) => updateCurrentLetter('answer', e.target.value)}
                  placeholder="Palabra solución exacta"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                  Sinónimos Aceptados <span className="text-slate-500 font-normal">(separados por comas)</span>
                </label>
                <input
                  type="text"
                  value={currentLetterData.synonyms?.join(', ') || ''}
                  onChange={(e) =>
                    updateCurrentLetter(
                      'synonyms',
                      e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                  placeholder="Ej: can, chucho, perro"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Quick prev / next buttons */}
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800 text-xs">
            <button
              type="button"
              disabled={selectedIdx === 0}
              onClick={() => setSelectedIdx(selectedIdx - 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 font-semibold"
            >
              ← Letra Anterior
            </button>
            <button
              type="button"
              disabled={selectedIdx === lettersData.length - 1}
              onClick={() => setSelectedIdx(selectedIdx + 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 font-semibold"
            >
              Siguiente Letra →
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Rosco y Jugar</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
