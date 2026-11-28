import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clearHistory, loadHistory } from '../lib/storage.js';

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatNum(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '0';
  return String(n);
}

export default function HistoryPage() {
  const [history, setHistory] = useState(() => loadHistory());

  useEffect(() => {
    document.title = 'Riwayat Tes | KETIKNUSA';
  }, []);

  const refresh = useCallback(() => setHistory(loadHistory()), []);

  const onClear = useCallback(() => {
    if (!window.confirm('Hapus semua riwayat tes di browser ini?')) return;
    clearHistory();
    refresh();
  }, [refresh]);

  const bestWpm = history.reduce(
    (best, r) => (r.wpm > best ? r.wpm : best),
    0,
  );

  return (
    <div className="stack">
      <section className="section" aria-labelledby="riwayat-title">
        <h1 id="riwayat-title" className="hero__title">
          Riwayat Tes
        </h1>
        <p className="meta">
          Hasil tes yang disimpan di browser ini. Maksimal 100 entri terbaru.
        </p>

        {history.length === 0 ? (
          <div className="panel" style={{ marginTop: 'var(--space-4)' }}>
            <p>Belum ada riwayat. Mulai tes mengetik untuk menyimpan hasil.</p>
            <div className="btn-row" style={{ marginTop: 'var(--space-3)' }}>
              <Link className="btn btn--primary" to="/tes">
                Mulai Tes Mengetik
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="result-grid" style={{ marginTop: 'var(--space-4)' }}>
              <div className="stat">
                <span className="stat__label">Jumlah tes</span>
                <span className="stat__value">{history.length}</span>
              </div>
              <div className="stat">
                <span className="stat__label">WPM terbaik</span>
                <span className="stat__value">{formatNum(bestWpm)}</span>
              </div>
              <div className="stat">
                <span className="stat__label">Tes terakhir</span>
                <span className="stat__value">
                  {formatNum(history[0]?.wpm)} WPM
                </span>
              </div>
            </div>

            <div style={{ overflowX: 'auto', marginTop: 'var(--space-4)' }}>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th className="num">Durasi</th>
                    <th className="num">WPM</th>
                    <th className="num">Raw</th>
                    <th className="num">Akurasi</th>
                    <th className="num">Salah</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((r, i) => (
                    <tr key={`${r.at}-${i}`}>
                      <td>{formatDate(r.at)}</td>
                      <td className="num">
                        {Math.round((r.durationMs ?? 0) / 1000)} dtk
                      </td>
                      <td className="num">{formatNum(r.wpm)}</td>
                      <td className="num">{formatNum(r.rawWpm)}</td>
                      <td className="num">{formatNum(r.accuracy)}%</td>
                      <td className="num">{r.errors ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="btn-row" style={{ marginTop: 'var(--space-4)' }}>
              <button type="button" className="btn" onClick={onClear}>
                Hapus Riwayat
              </button>
              <Link className="btn btn--primary" to="/tes">
                Tes Lagi
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}