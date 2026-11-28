import { Link } from 'react-router-dom';
import { useEffect } from 'react';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Halaman tidak ditemukan | KETIKNUSA';
  }, []);

  return (
    <section className="not-found">
      <h1>Halaman tidak ditemukan</h1>
      <p className="meta">Halaman yang kamu cari tidak ada.</p>
      <p className="btn-row not-found__actions">
        <Link className="btn" to="/">
          Kembali ke Beranda
        </Link>
      </p>
    </section>
  );
}
