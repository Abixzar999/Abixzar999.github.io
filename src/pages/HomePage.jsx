import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MAP_DATA, MAP_H, MAP_W } from '../features/indonesia/mapData.js';

const Z = 1;

export default function HomePage() {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const modeRef = useRef(1);
  const reduceRef = useRef(false);
  const pointerRef = useRef({ x: -999, y: -999 });
  const ripplesRef = useRef([]);
  const layoutRef = useRef({});

  useEffect(() => {
    document.title = 'KETIKNUSA: Asah Jari. Ukur Kecepatan. Kuasai Ketikan.';
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reduceRef.current = reduce;

    let raf = 0;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = hero.clientWidth;
      const ch = hero.clientHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = cw < 600 ? 10 : 15;
      const cols = Math.ceil(cw / cell);
      const rows = Math.ceil(ch / cell);
      const mc = Math.round(cols * (cw < 600 ? Z * 1.5 : Z));
      const mr = Math.round((mc * MAP_H) / MAP_W);
      const ox = Math.round((cols - mc) / 2);
      const oy = Math.round((rows - mr) / 2 + rows * 0.06);
      layoutRef.current = { cw, ch, cell, cols, rows, mc, mr, ox, oy, dpr };
      if (reduce) draw(0);
    }

    function draw(t) {
      const { cw, ch, cell, cols, rows, mc, mr, ox, oy } = layoutRef.current;
      if (!cw) return;
      const ink = getComputedStyle(document.documentElement)
        .getPropertyValue('--text')
        .trim() || '#f5f5f0';
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = ink;
      const ripples = ripplesRef.current.filter((r) => t - r.t < 1600);
      ripplesRef.current = ripples;
      const mx = pointerRef.current.x;
      const my = pointerRef.current.y;

      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const px = i * cell + cell / 2;
          const py = j * cell + cell / 2;
          let v = 0;
          const mi = i - ox;
          const mj = j - oy;
          if (mi >= 0 && mj >= 0 && mi < mc && mj < mr) {
            const d =
              +MAP_DATA[
                Math.floor((mj / mr) * MAP_H) * MAP_W +
                  Math.floor((mi / mc) * MAP_W)
              ] / 9;
            const w =
              0.5 +
              0.5 *
                Math.sin(mi * 0.16 + mj * 0.5 + Math.sin(mi * 0.05 + t * 0.0004) * 3);
            v = d * (0.45 + 0.55 * w);
          }
          const dist = Math.hypot(px - mx, py - my);
          let near = dist < 130 ? 1 - dist / 130 : 0;
          for (const r of ripples) {
            const k = (t - r.t) / 1600;
            const rd = Math.hypot(i - r.i, j - r.j);
            const ring = Math.abs(rd - k * 70);
            if (ring < 4) near = Math.max(near, (1 - ring / 4) * (1 - k));
          }

          if (modeRef.current === 0) {
            const r = Math.min(cell * 0.48, 0.7 + v * cell * 0.34 + near * cell * 0.3);
            ctx.globalAlpha = Math.min(1, 0.16 + v * 0.8 + near * 0.6);
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const on = v > 0.42 || near > 0.6;
            if (on) {
              ctx.globalAlpha = Math.min(1, 0.14 + v * 0.2 + near * 0.7);
              ctx.fillRect(i * cell + 1, j * cell + 1, cell - 2, cell - 2);
            } else {
              ctx.globalAlpha = 0.1 + near * 0.5;
              ctx.fillRect(px - 1, py - 1, 2, 2);
            }
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    const loop = (t) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => size();
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      pointerRef.current = {
        x: p.clientX - r.left,
        y: p.clientY - r.top,
      };
      if (reduce) draw(0);
    };
    const onDown = (e) => {
      const r = canvas.getBoundingClientRect();
      const { cell } = layoutRef.current;
      ripplesRef.current.push({
        t: performance.now(),
        i: Math.floor((e.clientX - r.left) / cell),
        j: Math.floor((e.clientY - r.top) / cell),
      });
      if (reduce) draw(0);
    };
    const onKeyDown = (e) => {
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        const { cols, oy, mr } = layoutRef.current;
        ripplesRef.current.push({
          t: performance.now(),
          i: Math.floor(Math.random() * cols),
          j: oy + Math.floor(Math.random() * mr),
        });
        if (reduce) draw(0);
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    hero.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKeyDown);

    size();
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      hero.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      style={{
        position: 'relative',
        minHeight: '100svh',
        overflow: 'hidden',
        background: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Peta kepulauan Indonesia dari titik-titik"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px clamp(16px, 4vw, 48px)',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: '15px',
            letterSpacing: '0.2em',
          }}
        >
          KETIKNUSA
        </span>
        <nav style={{ display: 'flex', gap: '6px' }}>
          <a
            href="#"
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              color: 'var(--text)',
              textDecoration: 'none',
              padding: '9px 14px',
              background: 'var(--bg)',
              border: '1px solid var(--text)',
            }}
          >
            Beranda
          </a>
          <Link
            to="/tes"
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              color: 'var(--text)',
              textDecoration: 'none',
              padding: '9px 14px',
              background: 'var(--bg)',
              border: '1px solid transparent',
            }}
          >
            Tes Mengetik
          </Link>
        </nav>
      </div>
      <div
        style={{
          position: 'relative',
          padding: 'clamp(16px, 6vh, 64px) clamp(16px, 4vw, 48px) 0',
          maxWidth: 'min(920px, 100%)',
          pointerEvents: 'none',
        }}
      >
        <h1
          style={{
            fontWeight: 500,
            fontSize: 'clamp(38px, 7.4vw, 108px)',
            lineHeight: 0.95,
            letterSpacing: '-0.045em',
            margin: '0 0 20px',
            textShadow: '0 0 28px var(--bg), 0 0 10px var(--bg)',
          }}
        >
          Asah Jari. Ukur Kecepatan. Kuasai Ketikan.
        </h1>
        <p
          style={{
            color: 'var(--muted)',
            fontSize: 'clamp(15px, 1.6vw, 19px)',
            lineHeight: 1.5,
            maxWidth: '52ch',
            margin: '0 0 24px',
            background: 'color-mix(in srgb, var(--bg) 70%, transparent)',
            padding: '2px 0',
          }}
        >
          Platform mengetik berbahasa Indonesia. Ukur kecepatan (WPM), akurasi, dan
          kesalahan, atau belajar dari pemula sampai mahir. Gratis, tanpa akun.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <Link
            to="/tes"
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              color: 'var(--bg)',
              textDecoration: 'none',
              padding: '12px 18px',
              background: 'var(--text)',
              border: '1px solid var(--text)',
            }}
          >
            Mulai Tes Mengetik
          </Link>
          <a
            href="#cara"
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              color: 'var(--text)',
              textDecoration: 'none',
              padding: '12px 18px',
              background: 'var(--bg)',
              border: '1px solid var(--text)',
            }}
          >
            Lihat Cara Kerjanya
          </a>
        </div>
      </div>
    </section>
  );
}