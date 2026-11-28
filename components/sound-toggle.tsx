'use client';

import { useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '@/lib/sound';

export function SoundToggle({ id, className }: { id?: string; className?: string }) {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false);
  const label = enabled ? 'Silenciar sonido de interfaz' : 'Activar sonido de interfaz';

  return (
    <Button
      id={id}
      variant="secondary"
      size="sm"
      iconOnly
      active={enabled}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      onClick={() => setSoundEnabled(!enabled)}
      className={className}
    >
      {enabled ? (
        <Volume2 size={16} aria-hidden="true" />
      ) : (
        <VolumeX size={16} aria-hidden="true" />
      )}
    </Button>
  );
}
