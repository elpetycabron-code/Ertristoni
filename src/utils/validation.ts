// Validation utility for Spanish Pasapalabra answers

/**
 * Normalizes a Spanish word:
 * - Lowercase
 * - Removes accents/tildes on vowels (á, é, í, ó, ú, ü) EXCEPT Ñ which is distinct!
 * - Trims extra spaces and punctuation
 * - Strips leading Spanish articles (el, la, los, las, un, una, unos, unas) if matched
 */
export function normalizeSpanishWord(str: string): string {
  if (!str) return '';

  let normalized = str
    .trim()
    .toLowerCase()
    // preserve ñ by replacing with special marker temporarily
    .replace(/ñ/g, '__ENIE__')
    // decompose diacritics
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // restore ñ
    .replace(/__ENIE__/g, 'ñ')
    .replace(/[^a-z0-9ñ\s]/g, '')
    .trim();

  // Strip leading articles for common answering style (e.g., "el átomo" -> "átomo")
  const articleRegex = /^(el|la|los|las|un|una|unos|unas)\s+/;
  normalized = normalized.replace(articleRegex, '');

  return normalized;
}

/**
 * Checks if user answer matches the canonical answer or any accepted synonyms.
 */
export function checkAnswerLocally(
  userAnswer: string,
  canonicalAnswer: string,
  synonyms: string[] = []
): boolean {
  const normUser = normalizeSpanishWord(userAnswer);
  const normCanonical = normalizeSpanishWord(canonicalAnswer);

  if (!normUser || !normCanonical) return false;

  // Direct match
  if (normUser === normCanonical) return true;

  // Check synonyms
  for (const syn of synonyms) {
    if (normalizeSpanishWord(syn) === normUser) {
      return true;
    }
  }

  // Handle plural/singular common edge cases if length >= 4
  if (normCanonical.length >= 4) {
    if (normCanonical.endsWith('s') && normCanonical.slice(0, -1) === normUser) {
      return true;
    }
    if (normUser.endsWith('s') && normUser.slice(0, -1) === normCanonical) {
      return true;
    }
    if (normCanonical.endsWith('es') && normCanonical.slice(0, -2) === normUser) {
      return true;
    }
    if (normUser.endsWith('es') && normUser.slice(0, -2) === normCanonical) {
      return true;
    }
  }

  return false;
}

/**
 * Smart AI verification fallback
 */
export async function validateAnswerWithAI(
  question: string,
  correctAnswer: string,
  userAnswer: string,
  letter: string,
  type: string
): Promise<{ isCorrect: boolean; feedback?: string }> {
  try {
    const res = await fetch('/api/rosco/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        correctAnswer,
        userAnswer,
        letter,
        type
      })
    });
    if (!res.ok) throw new Error('Validation failed');
    return await res.json();
  } catch (err) {
    console.warn('AI validation fallback error:', err);
    // fallback to local check
    return { isCorrect: checkAnswerLocally(userAnswer, correctAnswer) };
  }
}
