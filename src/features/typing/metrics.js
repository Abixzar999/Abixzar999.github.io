// Spasi dihitung sebagai karakter. Kesalahan tetap dihitung meski dikoreksi
// dengan backspace. WPM = karakter benar / 5 / waktu dalam menit.
// Akurasi = karakter benar / total karakter yang diketik x 100.

export function countCorrectChars(session) {
  let n = 0;
  for (let i = 0; i < session.typed.length; i += 1) {
    if (session.typed[i] === session.text[i]) n += 1;
  }
  return n;
}

function perMinute(count, elapsedMs) {
  const minutes = elapsedMs / 60000;
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  return count / minutes;
}

export function wpm(correctChars, elapsedMs) {
  return perMinute(correctChars, elapsedMs) / 5;
}

export function rawWpm(totalKeystrokes, elapsedMs) {
  return perMinute(totalKeystrokes, elapsedMs) / 5;
}

export function accuracy(correctKeystrokes, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 0;
  return (correctKeystrokes / totalKeystrokes) * 100;
}

export function round1(n) {
  return Math.round(n * 10) / 10;
}

export function buildResult(session, elapsedMs, durationMs, atIso = new Date().toISOString()) {
  const correctChars = countCorrectChars(session);
  return {
    at: atIso,
    durationMs,
    elapsedMs,
    wpm: round1(wpm(correctChars, durationMs)),
    rawWpm: round1(rawWpm(session.totalKeystrokes, durationMs)),
    accuracy: round1(accuracy(session.correctKeystrokes, session.totalKeystrokes)),
    correctChars,
    totalKeystrokes: session.totalKeystrokes,
    errors: session.errors,
    typedChars: session.typed.length,
  };
}
