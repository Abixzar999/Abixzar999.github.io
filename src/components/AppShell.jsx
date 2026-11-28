import { NavLink, Link } from 'react-router-dom';

export default function AppShell({ children }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Langsung ke konten
      </a>
      <header className="site-header">
        <div className="page site-header__inner">
          <Link className="wordmark" to="/">
            KETIKNUSA
          </Link>
          <nav className="site-nav" aria-label="Navigasi utama">
            <NavLink to="/" end>
              Beranda
            </NavLink>
            <NavLink to="/tes">Tes Mengetik</NavLink>
            <NavLink to="/riwayat">Riwayat</NavLink>
          </nav>
        </div>
      </header>
      <main id="main" className="page">
        {children}
      </main>
      <footer className="site-footer">
        <div className="page">
          <p>
            <span className="wordmark">KETIKNUSA</span>
          </p>
          <p>Asah Jari. Ukur Kecepatan. Kuasai Ketikan.</p>
          <p>Platform mengetik berbahasa Indonesia. Gratis, tanpa akun.</p>
        </div>
      </footer>
    </>
  );
}
