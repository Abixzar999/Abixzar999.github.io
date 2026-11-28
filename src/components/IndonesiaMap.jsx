import { useEffect, useRef } from 'react';
import { MAP_DATA, MAP_H, MAP_W } from '../features/indonesia/mapData.js';

const CELL = 10;
const WIDTH = MAP_W * CELL;
const HEIGHT = MAP_H * CELL;
const RAMP = ' .:-=+*#%@';
const DENSITY = Array.from(MAP_DATA, (ch) => Number(ch) / 9);

function parseHex(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function mix(from, to, t) {
  const a = parseHex(from);
  const b = parseHex(to);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

function drawFrame(ctx, time, pointer, colors) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "11px 'JetBrains Mono', ui-monospace, monospace";

  for (let j = 0; j < MAP_H; j += 1) {
    for (let i = 0; i < MAP_W; i += 1) {
      const d = DENSITY[j * MAP_W + i];
      if (d < 0.08) continue;

      // Gelombang halus: peta "bernapas" pelan, bukan animasi dekoratif.
      const wave =
        0.5 +
        0.5 *
          Math.sin(i * 0.16 + j * 0.55 + Math.sin(i * 0.05 + time * 0.0004) * 3);
      const fade = 0.45 + 0.55 * (j / MAP_H);
      let v = d * (0.3 + 0.7 * wave) * (0.6 + 0.4 * fade);

      const dx = i * CELL + 5 - pointer.x;
      const dy = j * CELL + 5 - pointer.y;
      const r = Math.hypot(dx, dy);
      if (r < 90) v = Math.min(1, v + (1 - r / 90) * 0.6);

      v = Math.round(v * 5) / 5;
      if (v <= 0) continue;

      ctx.fillStyle = mix(colors.pale, colors.ink, Math.min(1, v * 1.2));
      ctx.fillText(RAMP[Math.min(9, Math.round(v * 9))], i * CELL + 5, j * CELL + 5);
    }
  }
}

export default function IndonesiaMap() {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999 });
  const drawRef = useRef(() => {});
  const reduceRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const root = getComputedStyle(document.documentElement);
    const colors = {
      pale: root.getPropertyValue('--muted').trim() || '#888888',
      ink: root.getPropertyValue('--text').trim() || '#F5F5F0',
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reduceRef.current = reduce;
    drawRef.current = () => drawFrame(ctx, 0, pointerRef.current, colors);

    let raf = 0;
    let last = 0;

    const frame = (time) => {
      // Batasi ~30fps supaya 8100 sel tidak membebani main thread.
      if (time - last >= 33) {
        last = time;
        drawFrame(ctx, time, pointerRef.current, colors);
      }
      raf = requestAnimationFrame(frame);
    };

    if (reduce) drawFrame(ctx, 0, pointerRef.current, colors);
    else raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, []);

  const movePointer = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
    };
    if (reduceRef.current) drawRef.current();
  };

  const clearPointer = () => {
    pointerRef.current = { x: -999, y: -999 };
    if (reduceRef.current) drawRef.current();
  };

  return (
    <figure className="map-figure">
      <canvas
        ref={canvasRef}
        className="map-canvas"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="Peta kepulauan Indonesia bergaya halftone ASCII"
        onPointerMove={movePointer}
        onPointerLeave={clearPointer}
      >
        Peta kepulauan Indonesia bergaya halftone.
      </canvas>
    </figure>
  );
}
