import type { ReactNode } from 'react';

export type IconName =
  | 'clipboard'
  | 'chart'
  | 'history'
  | 'bell'
  | 'check'
  | 'x'
  | 'reset'
  | 'empty'
  | 'sun'
  | 'cloud'
  | 'rain'
  | 'storm'
  | 'warning'
  | 'arrowRight'
  | 'arrowLeft'
  | 'checkCircle';

const paths: Record<IconName, ReactNode> = {
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5h6v3.5H9zM9 12h6M9 16h4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-5M12 16V7M16 16v-3M20 16V5" />
    </>
  ),
  history: (
    <>
      <path d="M5 6h14M5 12h14M5 18h8" />
      <circle cx="18" cy="18" r="2.5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 6-2.5 8.5h17C20.5 15 18 15 18 9Z" />
      <path d="M10 21h4" />
    </>
  ),
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  reset: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path d="M3.5 3.5v5h5" />
    </>
  ),
  empty: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
    </>
  ),
  cloud: <path d="M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 10a4.25 4.25 0 0 0 1 8.5Z" />,
  rain: (
    <>
      <path d="M7 15.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 7a4.25 4.25 0 0 0 1 8.5Z" />
      <path d="M8.5 19l-1 2.5M12.5 19l-1 2.5M16.5 19l-1 2.5" />
    </>
  ),
  storm: (
    <>
      <path d="M7 14.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 6a4.25 4.25 0 0 0 1 8.5Z" />
      <path d="M13 16.5l-2.5 4H14l-2 4" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9.5v4.5M12 17.2v.2" />
    </>
  ),
  arrowRight: <path d="M4 12h16M13 5l7 7-7 7" />,
  arrowLeft: <path d="M20 12H4M11 5l-7 7 7 7" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.5" />
    </>
  ),
};

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
};

export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
