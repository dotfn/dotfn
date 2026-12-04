import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

/**
 * Brand marks removed from lucide-react v1.x — rendered from Simple Icons
 * official monochrome paths at identical optical scale (24x24 viewBox, currentColor).
 */
export function GithubIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function LinkedInIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export function XIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

export function FdaLogo({
  accent,
  accentDot,
  ...props
}: SVGProps<SVGSVGElement> & { accent: string; accentDot: string }) {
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
