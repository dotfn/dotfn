import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface OgFontOption {
  name: string;
  data: Buffer;
  style: 'normal';
  weight: 400 | 600 | 700 | 800;
}

let cachedFonts: OgFontOption[] | null = null;

/**
 * Loads bundled static TTF files for Bricolage Grotesque (700/800) and Inter (400/600)
 * so next/og (Satori) renders offline with crisp kerning during static builds.
 */
export function getOgFonts(): OgFontOption[] {
  if (cachedFonts) return cachedFonts;

  const fontsDir = join(process.cwd(), 'lib', 'fonts');
  cachedFonts = [
    {
      name: 'Bricolage Grotesque',
      data: readFileSync(join(fontsDir, 'BricolageGrotesque-Bold.ttf')),
      style: 'normal',
      weight: 700,
    },
    {
      name: 'Bricolage Grotesque',
      data: readFileSync(join(fontsDir, 'BricolageGrotesque-ExtraBold.ttf')),
      style: 'normal',
      weight: 800,
    },
    {
      name: 'Inter',
      data: readFileSync(join(fontsDir, 'Inter-Regular.ttf')),
      style: 'normal',
      weight: 400,
    },
    {
      name: 'Inter',
      data: readFileSync(join(fontsDir, 'Inter-SemiBold.ttf')),
      style: 'normal',
      weight: 600,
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
