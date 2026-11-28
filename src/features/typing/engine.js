export const CHAR_CORRECT = 'correct';
export const CHAR_INCORRECT = 'incorrect';
export const CHAR_CURRENT = 'current';
export const CHAR_PENDING = 'pending';

export function createSession(text) {
  return {
    text,
    pos: 0,
    typed: [],
    everIncorrect: new Array(text.length).fill(false),
    errors: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
  };
}

export function isComplete(session) {
  return session.pos >= session.text.length;
}

export function pressChar(session, char) {
  if (isComplete(session)) return session;
  const pos = session.pos;
  const correct = char === session.text[pos];
  const everIncorrect = session.everIncorrect.slice();
  if (!correct) everIncorrect[pos] = true;
  return {
    ...session,
    typed: session.typed.concat(char),
    pos: pos + 1,
    everIncorrect,
    errors: session.errors + (correct ? 0 : 1),
    totalKeystrokes: session.totalKeystrokes + 1,
    correctKeystrokes: session.correctKeystrokes + (correct ? 1 : 0),
  };
}

// Backspace removes the last typed character; everIncorrect is kept so
// corrected mistakes still count as errors.
export function backspace(session) {
  if (session.pos === 0) return session;
  return {
    ...session,
    typed: session.typed.slice(0, -1),
    pos: session.pos - 1,
  };
}

export function charStatus(session, index) {
  if (index < session.pos) {
    return session.typed[index] === session.text[index] ? CHAR_CORRECT : CHAR_INCORRECT;
  }
  if (index === session.pos) return CHAR_CURRENT;
  return CHAR_PENDING;
}
