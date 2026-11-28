'use client';

import { useSyncExternalStore } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '@/lib/sound';
import { Button } from '@/components/ui/button';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function SoundToggle({ id, className }: { id?: string; className?: string }) {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const label = enabled ? 'Silenciar sonido de interfaz' : 'Activar sonido de interfaz';

  return (
    <Button
      id={id}
      variant="secondary"
      size="sm"
      iconOnly
      active={enabled}
      onClick={() => setSoundEnabled(!enabled)}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={className}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={enabled ? 'on' : 'off'}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.76 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.76 }}
          transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
          className="inline-flex items-center justify-center"
        >
          {enabled ? (
            <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </m.span>
      </AnimatePresence>
    </Button>
  );
}
