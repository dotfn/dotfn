import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Video } from 'lucide-react';
import { pageMetadata } from '@/lib/site';
import { PebaStatus } from '@/components/peba-status';

export const metadata: Metadata = pageMetadata({
  title: 'IA para Emprendedores · PEBa · dotfn',
  description:
    'Recibidor virtual del curso IA para Emprendedores (PEBa, Municipalidad de Mar del Plata). Dictado por Nicolás Jiménez (dotfn). Entrá a la clase por Google Meet.',
  path: '/cursos/peba',
  ogImage: '/og-cursos-peba.jpg',
  noIndex: true,
});

export default function PebaCoursePage() {
  return (
    <div className="course-shell">
      <Link className="course-wordmark" href="/" aria-label="dotfn.dev">
        <span className="dot" aria-hidden="true" />
        fn
      </Link>

      <main className="course-main">
        <div className="course-muni">
          <div className="course-muni-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="course-muni-text">
            <strong>Municipalidad de Mar del Plata</strong>
            <span>Programa Educativo Barrial (PEBa)</span>
          </div>
        </div>

        <div className="course-eyebrow-row">
          <Video size={16} aria-hidden="true" />
          <span className="course-eyebrow">Curso virtual · PEBa</span>
        </div>

        <h1>IA para Emprendedores</h1>
        <p className="course-desc">
          Ocho clases para perder el miedo a la IA y ponerla a laburar en tu emprendimiento.
          Herramientas gratuitas, casos reales y práctica todas las semanas.
        </p>

        <div className="course-info">
          <div>
            <div className="label">Día y horario</div>
            <div className="value">Martes 18:30–20:30 hs</div>
          </div>
          <div>
            <div className="label">Duración</div>
            <div className="value">8 clases</div>
          </div>
          <div>
            <div className="label">Inicio</div>
            <div className="value">01/09/2026</div>
          </div>
          <div>
            <div className="label">Finalización</div>
            <div className="value">20/10/2026</div>
          </div>
        </div>

        <PebaStatus />

        <div className="course-cta-group">
          <a
            className="course-cta"
            href="https://meet.google.com/tpq-wpih-ptr"
            target="_blank"
            rel="noopener noreferrer"
          >
            1ra hora
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a
            className="course-cta"
            href="https://meet.google.com/gmh-enom-fes"
            target="_blank"
            rel="noopener noreferrer"
          >
            2da hora
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>

        <a
          className="course-cta course-cta-secondary"
          href="https://chat.whatsapp.com/KvNbNNaMWJj6xX0AypuhQY?s=cl&p=i&mlu=4"
          target="_blank"
          rel="noopener noreferrer"
        >
          Grupo de WhatsApp
          <ArrowRight size={16} aria-hidden="true" />
        </a>

        <p className="course-fine-print">
          Los links de Meet se activan 10 minutos antes de cada clase.
        </p>

        <footer className="course-footer">
          <span>Docente: Nicolás Jiménez</span>
          <Link href="/">dotfn.dev</Link>
        </footer>
      </main>
    </div>
  );
}
