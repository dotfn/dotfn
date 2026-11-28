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
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <Link
        href="/"
        aria-label="dotfn.dev"
        className="mb-6 inline-flex min-h-11 items-center gap-2 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-[-0.02em] text-[var(--ink-primary)] no-underline transition-opacity duration-[var(--dur-micro)] hover:opacity-80"
      >
        <span className="inline-block h-3 w-3 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
        <span>fn</span>
      </Link>

      <main className="relative w-full max-w-[460px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 grid h-1 grid-cols-3"
        >
          <span className="bg-[oklch(0.67_0.13_180)]" />
          <span className="bg-[oklch(0.84_0.16_88)]" />
          <span className="bg-[oklch(0.64_0.21_352)]" />
        </div>

        <div className="mb-5 flex items-center gap-3 border-b border-[var(--hairline)] pb-5 pt-2">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]"
          >
            <span className="h-1 w-6 rounded-full bg-[oklch(0.67_0.13_180)]" />
            <span className="h-1 w-6 rounded-full bg-[oklch(0.84_0.16_88)]" />
            <span className="h-1 w-6 rounded-full bg-[oklch(0.64_0.21_352)]" />
          </div>
          <div className="flex flex-col">
            <strong className="text-sm font-semibold text-[var(--ink-primary)]">
              Municipalidad de Mar del Plata
            </strong>
            <span className="text-xs text-[var(--ink-muted)]">
              Programa Educativo Barrial (PEBa)
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          <Video size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Curso virtual · PEBa</span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
          IA para Emprendedores
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Ocho clases para perder el miedo a la IA y ponerla a laburar en tu emprendimiento.
          Herramientas gratuitas, casos reales y práctica todas las semanas.
        </p>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3">
            <dt className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Día y horario
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              Martes 18:30–20:30 hs
            </dd>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3">
            <dt className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Duración
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">8 clases</dd>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3">
            <dt className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Inicio
            </dt>
            <dd className="tabular-nums mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              01/09/2026
            </dd>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3">
            <dt className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Finalización
            </dt>
            <dd className="tabular-nums mt-1 text-sm font-semibold text-[var(--ink-primary)]">
              20/10/2026
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <PebaStatus />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <a
            href="https://meet.google.com/tpq-wpih-ptr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent-fill)] px-4 py-3 font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--accent-on-fill)] no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-[var(--accent-fill-hov)] active:scale-[0.98]"
          >
            <span>1ra hora</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a
            href="https://meet.google.com/gmh-enom-fes"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent-fill)] px-4 py-3 font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--accent-on-fill)] no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-[var(--accent-fill-hov)] active:scale-[0.98]"
          >
            <span>2da hora</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        <a
          href="https://chat.whatsapp.com/KvNbNNaMWJj6xX0AypuhQY?s=cl&p=i&mlu=4"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--surface-subtle)] px-4 py-3 font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)] no-underline transition-[border-color,color,transform] duration-[var(--dur-micro)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
        >
          <span>Grupo de WhatsApp</span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </a>

        <p className="mt-4 text-center text-xs text-[var(--ink-muted)]">
          Los links de Meet se activan 10 minutos antes de cada clase.
        </p>

        <footer className="mt-6 flex items-center justify-between border-t border-[var(--hairline)] pt-4 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
          <span>Docente: Nicolás Jiménez</span>
          <Link
            href="/"
            className="text-[var(--accent-ink)] no-underline hover:underline underline-offset-4"
          >
            dotfn.dev
          </Link>
        </footer>
      </main>
    </div>
  );
}
