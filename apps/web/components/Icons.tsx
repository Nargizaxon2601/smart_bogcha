import type { ReactElement, SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

export function LogoMark(props: P) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" {...props}>
      <path d="M6 30L32 8l26 22" fill="none" stroke="#2F6BFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13" y="28" width="38" height="28" rx="6" fill="#FFB020" />
      <circle cx="24" cy="36" r="4.5" fill="#FF5A5F" />
      <circle cx="40" cy="36" r="4.5" fill="#1FB97A" />
      <circle cx="32" cy="34" r="4.5" fill="#7B3FF2" />
      <rect x="20" y="42" width="8" height="10" rx="3" fill="#FF5A5F" />
      <rect x="36" y="42" width="8" height="10" rx="3" fill="#1FB97A" />
      <rect x="28" y="40" width="8" height="12" rx="3" fill="#7B3FF2" />
    </svg>
  );
}

export function Check(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="11" fill="#1FB97A" />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Play(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
    </svg>
  );
}

export function Chevron(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function Home(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" fill="currentColor" />
    </svg>
  );
}

export function Leaf(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M20 4C9 4 4 9 4 17c0 1 .2 2 .5 3C6 13 10 10 15 9c-4 2-7 5-8.5 10.5C15 20 20 14 20 4z" fill="#1FB97A" />
    </svg>
  );
}

export function Star(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" fill="currentColor" />
    </svg>
  );
}

export function Close(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function Burger(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/* Rangli imkoniyat ikonkalari */
export const FeatureIcons: Record<string, (p: P) => ReactElement> = {
  davomat: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="6" y="9" width="36" height="33" rx="7" fill="#2F6BFF" />
      <rect x="6" y="9" width="36" height="10" rx="5" fill="#1D4FD8" />
      <rect x="14" y="5" width="4" height="9" rx="2" fill="#1D4FD8" />
      <rect x="30" y="5" width="4" height="9" rx="2" fill="#1D4FD8" />
      <path d="M16 30l5 5 11-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  hisobot: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="9" y="7" width="30" height="37" rx="6" fill="#FF8A2B" />
      <rect x="17" y="3" width="14" height="8" rx="3" fill="#E5690A" />
      <rect x="15" y="18" width="18" height="3.5" rx="1.7" fill="#fff" />
      <rect x="15" y="26" width="18" height="3.5" rx="1.7" fill="#fff" />
      <rect x="15" y="34" width="11" height="3.5" rx="1.7" fill="#fff" />
    </svg>
  ),
  menyu: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <path d="M6 33a18 18 0 0136 0z" fill="#FFB020" />
      <circle cx="24" cy="13" r="3" fill="#E59400" />
      <rect x="3" y="33" width="42" height="6" rx="3" fill="#E5690A" />
    </svg>
  ),
  rivojlanish: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="6" y="28" width="9" height="15" rx="3" fill="#1FB97A" />
      <rect x="19.5" y="19" width="9" height="24" rx="3" fill="#1FB97A" />
      <rect x="33" y="7" width="9" height="36" rx="3" fill="#14915F" />
    </svg>
  ),
  media: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="4" y="8" width="40" height="32" rx="7" fill="#9B5CFF" />
      <circle cx="16" cy="19" r="4.5" fill="#FFE27A" />
      <path d="M4 34l12-11 9 8 6-5 13 11v1a7 7 0 01-7 2H11a7 7 0 01-7-6z" fill="#E7D8FF" />
    </svg>
  ),
  tolov: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <rect x="4" y="10" width="40" height="28" rx="6" fill="#FFB020" />
      <rect x="4" y="16" width="40" height="6" fill="#E59400" />
      <rect x="10" y="28" width="12" height="4" rx="2" fill="#fff" />
    </svg>
  ),
  xabar: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <path d="M14 8h26a5 5 0 015 5v14a5 5 0 01-5 5h-3v6l-7-6H14a5 5 0 01-5-5V13a5 5 0 015-5z" fill="#2F6BFF" />
      <path d="M6 16h20a4 4 0 014 4v11a4 4 0 01-4 4H14l-6 5v-5H6a4 4 0 01-4-4V20a4 4 0 014-4z" fill="#5BC0FF" />
    </svg>
  ),
  statistika: (p) => (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
      <path d="M22 6a18 18 0 1020 20H22z" fill="#2F9BFF" />
      <path d="M26 2v20h20A20 20 0 0026 2z" fill="#FF8A2B" />
    </svg>
  ),
};
