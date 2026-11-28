import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface OgFontOption {
  name: string;
  data: Buffer;
  style: 'normal';
  weight: 400 | 600 | 700;
}

let cachedFonts: OgFontOption[] | null = null;

/**
 * Loads bundled static TTF files for Urbanist (400/600/700)
 * so next/og (Satori) renders offline with exact brand typography.
 */
export function getOgFonts(): OgFontOption[] {
  if (cachedFonts) return cachedFonts;

  const fontsDir = join(process.cwd(), 'lib', 'fonts');
  cachedFonts = [
    {
      name: 'Urbanist',
      data: readFileSync(join(fontsDir, 'Urbanist-Regular.ttf')),
      style: 'normal',
      weight: 400,
    },
    {
      name: 'Urbanist',
      data: readFileSync(join(fontsDir, 'Urbanist-SemiBold.ttf')),
      style: 'normal',
      weight: 600,
    },
    {
      name: 'Urbanist',
      data: readFileSync(join(fontsDir, 'Urbanist-Bold.ttf')),
      style: 'normal',
      weight: 700,
    },
  ];

  return cachedFonts;
}

const imageUriCache = new Map<string, string>();

/**
 * Reads a local image from `public/` and encodes it as a base64 data URI for next/og `<img>`.
 */
export function readPublicImageDataUri(relativePath: string): string | null {
  const cached = imageUriCache.get(relativePath);
  if (cached) return cached;

  try {
    const cleanPath = relativePath.replace(/^\/+/, '');
    const fullPath = join(process.cwd(), 'public', cleanPath);
    const ext = cleanPath.split('.').pop()?.toLowerCase();
    const mime =
      ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'webp'
          ? 'image/webp'
          : 'image/png';
    const base64 = readFileSync(fullPath).toString('base64');
    const dataUri = `data:${mime};base64,${base64}`;
    imageUriCache.set(relativePath, dataUri);
    return dataUri;
  } catch {
    return null;
  }
}
