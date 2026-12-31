'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';

interface YouTubeFacadeProps {
  /** YouTube video id. */
  id: string;
  /** Video title: names the iframe once it loads. */
  title: string;
  /** Local poster (public/assets), so nothing loads from YouTube before the click. */
  poster: string;
  posterAlt: string;
  /** Accessible name of the play button, e.g. "Reproducir entrevista: …". */
  playLabel: string;
  /** Language of the video itself, when it differs from the page. */
  videoLang?: string;
}

/**
 * Lightweight YouTube embed: a local thumbnail and a play button reserve the 16:9 box;
 * the youtube-nocookie iframe only loads (with autoplay) after the visitor asks for it.
 */
export function YouTubeFacade({ id, title, poster, posterAlt, playLabel, videoLang }: YouTubeFacadeProps) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  // Keyboard users keep their place: focus moves from the button into the player.
  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[calc(var(--radius-md)-1px)] bg-[var(--surface-canvas)]">
      {playing ? (
        <iframe
          ref={frameRef}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          lang={videoLang}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={playLabel}
          className="group/play absolute inset-0 flex size-full cursor-pointer items-center justify-center focus-visible:outline-offset-[-4px]"
        >
          <Image
            src={poster}
            alt={posterAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 720px"
            className="object-cover transition-[filter] duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover/play:brightness-[0.92]"
          />
          <span
            aria-hidden="true"
            className="btn-tactile-primary relative inline-flex size-16 items-center justify-center rounded-full transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover/play:scale-105 group-active/play:scale-95 motion-reduce:transition-none motion-reduce:group-hover/play:scale-100 sm:size-[72px]"
          >
            <Play size={26} strokeWidth={1.75} fill="currentColor" className="translate-x-[2px]" />
          </span>
        </button>
      )}
    </div>
  );
}
