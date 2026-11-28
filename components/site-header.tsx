'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './button';
import { ThemeToggle } from './theme-toggle';

const LINKS = [
  { href: '/', num: '01 /', title: 'Inicio', description: 'Página principal' },
  { href: '/about', num: '02 /', title: 'About', description: 'Quién soy' },
  { href: '/links', num: '03 /', title: 'Links Hub', description: 'Redes y contacto rápido' },
  { href: '/contact', num: '04 /', title: 'Contacto', description: 'Trabajemos juntos' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="nav-header no-print">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="dotfn.dev · inicio">
          dotfn<span>.dev</span>
        </Link>

        <div className="nav-right">
          <nav className="nav-links" aria-label="Navegación principal">
            {LINKS.slice(1).map((link) => (
              <Link key={link.href} href={link.href} className="nav-link-item">
                {link.title}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <div className="nav-contact">
              <Button href="/#contacto" variant="secondary" className="btn-nav-contact">
                Contacto
              </Button>
            </div>
            <ThemeToggle id="themeToggleNav" />
            <button
              ref={toggleRef}
              type="button"
              className="nav-toggle"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Navegación móvil">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              <span className="section-num">{link.num}</span> {link.title}
            </Link>
          ))}
          <Button href="/cv" variant="secondary" onClick={() => setOpen(false)}>
            <ArrowLeft size={16} /> Volver al CV
          </Button>
        </nav>
      )}
    </header>
  );
}
