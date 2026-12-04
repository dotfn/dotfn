'use client';

import { useEffect, useState } from 'react';

export function LocalArgentinaClock() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());

    const initId = window.setTimeout(() => setTime(format()), 0);
    const id = window.setInterval(() => setTime(format()), 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, []);

  if (!time) return null;

  return <span className="tabular-nums">· {time} ART</span>;
}
