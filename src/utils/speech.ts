// Web Speech API wrapper for Spanish Pasapalabra TV Presenter / Commentator

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  isDefault?: boolean;
}

let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

// Helper to sanitize text for clear speech synthesis
function sanitizeForSpeech(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\.{3,}/g, '.')
    .replace(/["'«»]/g, '')
    .trim();
}

export const speechManager = {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  initVoices(onVoicesLoaded?: (voices: SpeechSynthesisVoice[]) => void) {
    if (!this.isSupported()) return;

    const update = () => {
      const all = window.speechSynthesis.getVoices();
      cachedVoices = all.filter(
        (v) =>
          v.lang.startsWith('es') ||
          v.lang.includes('ES') ||
          v.lang.includes('es-') ||
          v.lang.includes('MX') ||
          v.lang.includes('AR') ||
          v.lang.includes('CO')
      );
      if (onVoicesLoaded) {
        onVoicesLoaded(cachedVoices);
      }
    };

    update();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = update;
    }
  },

  getSpanishVoices(): SpeechSynthesisVoice[] {
    if (!this.isSupported()) return [];
    if (cachedVoices.length === 0) {
      cachedVoices = window.speechSynthesis
        .getVoices()
        .filter(
          (v) =>
            v.lang.startsWith('es') ||
            v.lang.includes('ES') ||
            v.lang.includes('es-') ||
            v.lang.includes('MX') ||
            v.lang.includes('AR')
        );
    }
    return cachedVoices;
  },

  stop() {
    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        console.error('Speech cancel error:', e);
      }
      currentUtterance = null;
    }
  },

  // Main method: Commentator reads the definition in TV format
  speakDefinition(
    prefixType: 'starts_with' | 'contains',
    letter: string,
    question: string,
    rate: number = 1.05,
    voiceURI?: string,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    if (!this.isSupported()) {
      if (onEnd) onEnd();
      return;
    }

    this.stop();

    const letterUpper = letter.toUpperCase();
    const prefix =
      prefixType === 'starts_with'
        ? `Con la ${letterUpper}. Empieza por la ${letterUpper}: `
        : `Con la ${letterUpper}. Contiene la ${letterUpper}: `;

    const cleanQuestion = sanitizeForSpeech(question);
    const script = `${prefix}${cleanQuestion}`;

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = 'es-ES';
    utterance.rate = Math.max(0.75, Math.min(1.4, rate));
    utterance.pitch = 1.02; // Friendly TV host pitch

    const voices = this.getSpanishVoices();
    if (voiceURI) {
      const match = voices.find((v) => v.voiceURI === voiceURI);
      if (match) utterance.voice = match;
    }

    if (!utterance.voice && voices.length > 0) {
      // Prioritize natural or Castilian voices
      const preferred =
        voices.find((v) => v.lang === 'es-ES' && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Jorge') || v.name.includes('Monica') || v.name.includes('Manuel') || v.name.includes('Alvaro'))) ||
        voices.find((v) => v.lang === 'es-ES') ||
        voices.find((v) => v.lang.startsWith('es')) ||
        voices[0];
      utterance.voice = preferred;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };

    currentUtterance = utterance;
    
    // Ensure speech synthesis is active and not paused by browser
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  },

  // Host quick reactions (e.g. ¡Correcto!, ¡Pasapalabra!, ¡Fallo!)
  speakReaction(
    type: 'correct' | 'incorrect' | 'passed' | 'bote',
    rate: number = 1.15,
    voiceURI?: string,
    onEnd?: () => void
  ) {
    if (!this.isSupported()) return;

    this.stop();

    let text = '';
    const correctPhrases = ['¡Correcto!', '¡Sí!', '¡Exacto!', '¡Punto!', '¡Bien jugado!'];
    const incorrectPhrases = ['¡No!', '¡Fallo!', '¡Incorrecto!', '¡Oh, no es correcta!'];
    const passedPhrases = ['¡Pasapalabra!'];
    const botePhrases = ['¡¡¡Boteeee!!! ¡Has completado Er Tristorosco!'];

    if (type === 'correct') {
      text = correctPhrases[Math.floor(Math.random() * correctPhrases.length)];
    } else if (type === 'incorrect') {
      text = incorrectPhrases[Math.floor(Math.random() * incorrectPhrases.length)];
    } else if (type === 'passed') {
      text = passedPhrases[Math.floor(Math.random() * passedPhrases.length)];
    } else if (type === 'bote') {
      text = botePhrases[0];
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = rate;
    utterance.pitch = type === 'correct' || type === 'bote' ? 1.1 : 0.95;

    const voices = this.getSpanishVoices();
    if (voiceURI) {
      const match = voices.find((v) => v.voiceURI === voiceURI);
      if (match) utterance.voice = match;
    } else if (voices.length > 0) {
      const preferred = voices.find((v) => v.lang.startsWith('es-ES')) || voices[0];
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      currentUtterance = null;
      if (onEnd) onEnd();
    };

    currentUtterance = utterance;
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  }
};
