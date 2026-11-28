import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession, pressChar } from '../src/features/typing/engine.js';
import {
  accuracy,
  buildResult,
  countCorrectChars,
  rawWpm,
  round1,
  wpm,
} from '../src/features/typing/metrics.js';

test('wpm = correctChars / 5 / minutes', () => {
  // 50 karakter benar dalam 60 detik = 10 WPM
  assert.equal(wpm(50, 60000), 10);
  // 25 karakter benar dalam 30 detik = 10 WPM
  assert.equal(wpm(25, 30000), 10);
});

test('wpm guards against zero/negative time', () => {
  assert.equal(wpm(100, 0), 0);
  assert.equal(wpm(100, -5), 0);
});

test('rawWpm uses total keystrokes', () => {
  assert.equal(rawWpm(50, 60000), 10);
  assert.equal(rawWpm(0, 60000), 0);
});

test('accuracy = correctKeystrokes / totalKeystrokes * 100', () => {
  assert.equal(accuracy(9, 10), 90);
  assert.equal(accuracy(10, 10), 100);
  assert.equal(accuracy(0, 10), 0);
  assert.equal(accuracy(0, 0), 0, 'tanpa ketikan, akurasi 0');
});

test('countCorrectChars counts matching typed positions', () => {
  let s = createSession('abcd');
  s = pressChar(s, 'a');
  s = pressChar(s, 'x'); // salah di posisi 1
  s = pressChar(s, 'c');
  assert.equal(countCorrectChars(s), 2);
});

test('round1', () => {
  assert.equal(round1(1.25), 1.3);
  assert.equal(round1(1.24), 1.2);
});

test('buildResult uses selected duration for WPM and tracks errors', () => {
  let s = createSession('a'.repeat(60));
  // 50 ketikan benar, 10 salah, 60 detik
  for (let i = 0; i < 50; i += 1) s = pressChar(s, 'a');
  for (let i = 0; i < 10; i += 1) s = pressChar(s, 'x');
  const r = buildResult(s, 60000, 60000, '2026-01-01T00:00:00.000Z');
  assert.equal(r.wpm, wpm(50, 60000)); // 50/5/1 = 10
  assert.equal(r.rawWpm, rawWpm(60, 60000)); // 60/5/1 = 12
  assert.equal(r.accuracy, round1(accuracy(50, 60)));
  assert.equal(r.errors, 10);
  assert.equal(r.correctChars, 50);
  assert.equal(r.totalKeystrokes, 60);
  assert.equal(r.durationMs, 60000);
  assert.equal(r.at, '2026-01-01T00:00:00.000Z');
});
