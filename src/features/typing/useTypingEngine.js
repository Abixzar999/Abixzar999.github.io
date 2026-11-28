import { useCallback, useEffect, useRef, useState } from 'react';
import { backspace, createSession, pressChar } from './engine.js';
import { buildResult } from './metrics.js';

const TICK_MS = 50;

export const STATUS_IDLE = 'idle';
export const STATUS_RUNNING = 'running';
export const STATUS_FINISHED = 'finished';

export function useTypingEngine(text, durationMs, onFinish) {
  const [session, setSession] = useState(() => createSession(text));
  const [status, setStatus] = useState(STATUS_IDLE);
  const [remainingMs, setRemainingMs] = useState(durationMs);

  const startedAtRef = useRef(null);
  const finishFiredRef = useRef(false);
  const sessionRef = useRef(session);
  const onFinishRef = useRef(onFinish);

  // Reset when text or duration changes, adjusted during render.
  const [prevText, setPrevText] = useState(text);
  const [prevDuration, setPrevDuration] = useState(durationMs);
  if (prevText !== text || prevDuration !== durationMs) {
    setPrevText(text);
    setPrevDuration(durationMs);
    setSession(createSession(text));
    setStatus(STATUS_IDLE);
    setRemainingMs(durationMs);
  }

  useEffect(() => {
    startedAtRef.current = null;
    finishFiredRef.current = false;
  }, [text, durationMs]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const finish = useCallback(
    (elapsedMs) => {
      if (finishFiredRef.current) return;
      finishFiredRef.current = true;
      setStatus(STATUS_FINISHED);
      setRemainingMs(0);
      const result = buildResult(sessionRef.current, Math.min(elapsedMs, durationMs), durationMs);
      onFinishRef.current?.(result);
    },
    [durationMs],
  );

  // Countdown while running; finish exactly when time is up.
  useEffect(() => {
    if (status !== STATUS_RUNNING) return undefined;
    const interval = setInterval(() => {
      const elapsed = performance.now() - startedAtRef.current;
      const remaining = Math.max(0, durationMs - elapsed);
      setRemainingMs(remaining);
      if (remaining <= 0) finish(durationMs);
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [status, durationMs, finish]);

  const startIfNeeded = useCallback(() => {
    if (status === STATUS_RUNNING || finishFiredRef.current) return;
    startedAtRef.current = performance.now();
    finishFiredRef.current = false;
    setRemainingMs(durationMs);
    setStatus(STATUS_RUNNING);
  }, [status, durationMs]);

  const handleKey = useCallback(
    (key) => {
      if (status === STATUS_FINISHED) return;

      if (key === 'Backspace') {
        setSession((s) => backspace(s));
        return;
      }

      // Satu karakter per keypress; spasi dihitung; modifier diabaikan di pemanggil.
      if (key.length !== 1) return;

      startIfNeeded();
      setSession((s) => pressChar(s, key));
    },
    [status, startIfNeeded],
  );

  // Status change re-runs the countdown effect, which clears the old interval.
  const restart = useCallback(
    (nextText) => {
      setSession(createSession(nextText ?? text));
      setStatus(STATUS_IDLE);
      setRemainingMs(durationMs);
      startedAtRef.current = null;
      finishFiredRef.current = false;
    },
    [text, durationMs],
  );

  return { session, status, remainingMs, handleKey, restart };
}
