import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="home-site-footer no-print">
      <div className="footer-inner">
        <span>Nicolás Jiménez © {new Date().getFullYear()}</span>
        <nav className="footer-links" aria-label="Enlaces legales y de contacto">
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>dotfn.dev</span>
      </div>
    </footer>
  );
}
