import { ImageResponse } from 'next/og';
import { getOgFonts } from '@/lib/og-fonts';
import { LOCALES, isLocale } from '@/lib/i18n/config';
import { OG_IMAGE_ALT } from '@/lib/site';

export const alt = OG_IMAGE_ALT.es;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const COPY = {
  es: {
    title: 'Full Stack con mentalidad Forward Deployed',
    subtitle: 'Diseño, código e IA de punta a punta',
    stat: '22,9k',
    statLabel: 'usuarios en BondiMDP (90 días)',
    footer: 'Producto digital · Web, macOS y escritorio',
    domain: 'dotfn.dev',
  },
  en: {
    title: 'Full Stack with a Forward Deployed mindset',
    subtitle: 'Design, code and AI, end to end',
    stat: '22.9k',
    statLabel: 'BondiMDP users (90 days)',
    footer: 'Digital product · Web, macOS and desktop',
    domain: 'dotfn.dev/en',
  },
};

export default async function HomeOpenGraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = COPY[isLocale(lang) ? lang : 'es'];
  const fonts = getOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#14120f',
          color: '#f3f1ec',
          padding: '52px 64px',
          fontFamily: 'Urbanist',
          position: 'relative',
        }}
      >
        {/* Subtle studio emerald rim glow */}
        <div
          style={{
            position: 'absolute',
            top: '-140px',
            right: '-120px',
            width: '560px',
            height: '560px',
            borderRadius: '999px',
            background:
              'radial-gradient(circle, rgba(54, 201, 132, 0.16) 0%, rgba(54, 201, 132, 0) 70%)',
          }}
        />

        {/* Top bar: Brand wordmark + location */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8.5px',
            }}
          >
            <div
              style={{
                width: '17px',
                height: '17px',
                borderRadius: '999px',
                backgroundColor: '#f3f1ec',
              }}
            />
            <span
              style={{
                fontFamily: 'Urbanist',
                fontSize: '32px',
                fontWeight: 600,
                color: '#f3f1ec',
              }}
            >
              fn
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: '#1e1b17',
              border: '1px solid #35312c',
              fontSize: '19px',
              fontWeight: 600,
              color: '#c9c3b8',
            }}
          >
            <span>Nicolás Jiménez</span>
            <span style={{ color: '#6f6960' }}>·</span>
            <span>Mar del Plata</span>
          </div>
        </div>

        {/* Center editorial positioning */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            maxWidth: '980px',
          }}
        >
          <div style={{ display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '9px 20px',
                borderRadius: '999px',
                backgroundColor: '#163024',
                border: '1px solid #2c7a57',
                color: '#5ae0a0',
                fontSize: '21px',
                fontWeight: 600,
              }}
            >
              {t.title}
            </div>
          </div>

          <div
            style={{
              fontFamily: 'Urbanist',
              fontSize: '74px',
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: '-0.035em',
              color: '#f3f1ec',
            }}
          >
            {t.subtitle}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              marginTop: '4px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '10px',
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#1e1b17',
                border: '1px solid #35312c',
              }}
            >
              <span
                style={{
                  fontFamily: 'Urbanist',
                  fontSize: '30px',
                  fontWeight: 700,
                  color: '#5ae0a0',
                }}
              >
                {t.stat}
              </span>
              <span
                style={{
                  fontSize: '21px',
                  fontWeight: 600,
                  color: '#e5e0d7',
                }}
              >
                {t.statLabel}
              </span>
            </div>

            <span
              style={{
                fontSize: '20px',
                color: '#9c968c',
              }}
            >
              dotphin · macroblank · lumus-control · brewmenu
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #2b2722',
            paddingTop: '22px',
            fontSize: '20px',
            color: '#9c968c',
          }}
        >
          <span>{t.footer}</span>
          <span
            style={{
              color: '#5ae0a0',
              fontWeight: 600,
            }}
          >
            {t.domain}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    },
  );
}
