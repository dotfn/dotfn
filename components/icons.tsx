import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export function GithubIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedInIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function XIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function FdaLogo({ accent, accentDot, ...props }: SVGProps<SVGSVGElement> & { accent: string; accentDot: string }) {
  const dots = [
    { id: 'row1-1', cx: 60, cy: 60 },
    { id: 'row1-2', cx: 120, cy: 60 },
    { id: 'row1-3', cx: 180, cy: 60 },
    { id: 'row2-1', cx: 60, cy: 120 },
    { id: 'row2-2', cx: 120, cy: 120 },
    { id: 'row2-3', cx: 180, cy: 120 },
    { id: 'row3-1', cx: 60, cy: 180 },
  ];

  return (
    <svg viewBox="0 0 240 240" role="img" aria-label="Facultad de Artes (UNLP)" {...props}>
      {dots.map((dot) => (
        <circle key={dot.id} cx={dot.cx} cy={dot.cy} r="15" fill={dot.id === accentDot ? accent : '#9a9a9a'} />
      ))}
      <text x="95" y="192" fontFamily="Arial, sans-serif" fontSize="46" fontWeight="800" fill="#1a1a1a">
        FDA
      </text>
    </svg>
  );
}

export function UtnLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 595.3 930" role="img" aria-label="Universidad Tecnológica Nacional" {...props}>
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        fill="#1a1a1a"
        d="m246.6 0h102v190.8c80.8-22.4 140.4-96.7 140.4-184.4h106.3c0 146.5-106.8 268.9-246.6 293.2v4.4h233.9v104.2h-214.4c130 31.8 227 149.5 227 289.1h-106.2c0-87.7-59.6-162-140.3-184.4v186.5h-102v-186.5c-80.7 22.4-140.3 96.7-140.3 184.4h-106.4c0-139.6 97-257.3 227-289.1h-214.2v-104.2h233.9v-4.4c-139.9-24.3-246.7-146.7-246.7-293.2h106.3c0 87.7 59.6 162 140.3 184.4z"
      />
      <text x="297.65" y="900" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="190" fontWeight="900" fill="#1a1a1a">
        UTN
      </text>
    </svg>
  );
}
