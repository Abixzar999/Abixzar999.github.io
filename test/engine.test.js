import test from 'node:test';
import assert from 'node:assert/strict';
import {
  backspace,
  createSession,
  isComplete,
  pressChar,
  charStatus,
  CHAR_CORRECT,
  CHAR_CURRENT,
  CHAR_INCORRECT,
  CHAR_PENDING,
} from '../src/features/typing/engine.js';

test('createSession starts empty', () => {
  const s = createSession('abc');
  assert.equal(s.pos, 0);
  assert.deepEqual(s.typed, []);
  assert.equal(s.errors, 0);
  assert.equal(s.totalKeystrokes, 0);
  assert.equal(s.correctKeystrokes, 0);
  assert.equal(isComplete(s), false);
});

test('correct keypress advances and counts', () => {
  let s = createSession('abc');
  s = pressChar(s, 'a');
  assert.equal(s.pos, 1);
  assert.equal(s.correctKeystrokes, 1);
  assert.equal(s.totalKeystrokes, 1);
  assert.equal(s.errors, 0);
  assert.equal(charStatus(s, 0), CHAR_CORRECT);
});

test('incorrect keypress marks error and everIncorrect', () => {
  let s = createSession('abc');
  s = pressChar(s, 'x');
  assert.equal(s.errors, 1);
  assert.equal(s.correctKeystrokes, 0);
  assert.equal(s.totalKeystrokes, 1);
  assert.equal(s.everIncorrect[0], true);
  assert.equal(charStatus(s, 0), CHAR_INCORRECT);
});

test('space counts as a character', () => {
  let s = createSession('a b');
  s = pressChar(s, 'a');
  s = pressChar(s, ' ');
  assert.equal(s.pos, 2);
  assert.equal(s.totalKeystrokes, 2);
  assert.equal(s.correctKeystrokes, 2);
});

test('backspace removes last char but keeps error tracking', () => {
  let s = createSession('abc');
  s = pressChar(s, 'x');
  s = backspace(s);
  assert.equal(s.pos, 0);
  assert.equal(s.typed.length, 0);
  assert.equal(s.errors, 1, 'error tetap dihitung meski backspace');
  assert.equal(s.totalKeystrokes, 1, 'total ketikan tetap dihitung');
  assert.equal(s.everIncorrect[0], true, 'tanda kesalahan tidak hilang');

  s = pressChar(s, 'a');
  assert.equal(s.pos, 1);
  assert.equal(charStatus(s, 0), CHAR_CORRECT);
  assert.equal(s.everIncorrect[0], true, 'koreksi tidak menghapus riwayat kesalahan');
  assert.equal(s.errors, 1);
  assert.equal(s.correctKeystrokes, 1);
});

test('backspace at start is a no-op', () => {
  const s = createSession('abc');
  assert.deepEqual(backspace(s), s);
});

test('pressChar at completion is a no-op', () => {
  let s = createSession('a');
  s = pressChar(s, 'a');
  assert.equal(isComplete(s), true);
  const after = pressChar(s, 'x');
  assert.deepEqual(after, s);
});

test('charStatus reports pending and current', () => {
  let s = createSession('abc');
  s = pressChar(s, 'a');
  assert.equal(charStatus(s, 1), CHAR_CURRENT);
  assert.equal(charStatus(s, 2), CHAR_PENDING);
});
