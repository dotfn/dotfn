// Shared-element view transition for a project's media (card ↔ case page hero).
// Every link that opens a case tags the navigation with `project-{id}`; with that type only
// the clicked project's media morphs and every other card stays put (a "none" match wins in
// React's per-type class lookup). Untyped navigations (browser back, breadcrumb) fall back to
// `default`, so returning to a list brings the hero back into its card.

import type { ViewTransitionClassPerType } from 'react';
import { getImageProps } from 'next/image';

export type ProjectMorph = 'morph' | 'none';

export const projectMediaName = (id: string) => `project-media-${id}`;

export const projectOpenType = (id: string) => `project-${id}`;

/** Tag for links whose destination shows the card far from view (e.g. Home): no morph. */
export const PROJECT_MORPH_OFF = 'project-none';

export function projectMorphShare(
  id: string,
  allIds: readonly string[],
  fallback: ProjectMorph = 'morph',
): ViewTransitionClassPerType {
  const share: ViewTransitionClassPerType = {
    default: fallback,
    [PROJECT_MORPH_OFF]: 'none',
    // Same image in both languages: it holds still while the words around it change.
    'lang-switch': 'lang-hold',
  };
  for (const other of allIds) share[projectOpenType(other)] = other === id ? 'morph' : 'none';
  return share;
}

/** `sizes` of the case page hero. The card preloads with the same value, so the browser
 *  fetches the exact candidate the hero will ask for. */
export const PROJECT_HERO_SIZES = '(max-width: 1024px) 100vw, 720px';

/**
 * Optimized `<img>` props for a project's case hero. The hero renders a plain <img> with them
 * (no `onLoad`, unlike next/image), which lets React hold the View Transition until the image
 * is decoded, so the media morph never lands on an empty frame.
 */
export function projectHeroImageProps(src: string, alt: string) {
  return getImageProps({
    src,
    alt,
    fill: true,
    sizes: PROJECT_HERO_SIZES,
    loading: 'eager',
    fetchPriority: 'high',
    className: 'object-cover',
  }).props;
}

const preloaded = new Set<string>();

/** Warms the hero image on intent (hover / focus of a card), decoded and ready for the morph. */
export function preloadProjectHero(src: string): void {
  if (preloaded.has(src) || typeof window === 'undefined') return;
  preloaded.add(src);
  const props = projectHeroImageProps(src, '');
  const img = new window.Image();
  img.fetchPriority = 'high';
  if (props.sizes) img.sizes = props.sizes;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
  void img.decode().catch(() => preloaded.delete(src));
}
