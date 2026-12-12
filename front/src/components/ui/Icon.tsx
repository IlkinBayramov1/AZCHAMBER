// Minimal line icons (24px grid, 1.5 stroke) — consistent style across the site.
const P = {
  network: "M12 5v4M6.5 16l3.5-3M17.5 16l-3.5-3M12 3a2 2 0 1 0 0 .01M5 19a2 2 0 1 0 0 .01M19 19a2 2 0 1 0 0 .01M12 11a2 2 0 1 0 0 .01",
  globe: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9",
  chart: "M4 20h16M7 16v-4M12 16V8M17 16v-7",
  handshake: "M3 11l4-4 4 2 3-2 7 5-3 3M7 7l-4 4 6 6 2-1 2 2 2-1 2 1 3-3M11 9l-2 3",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  ship: "M3 17l2 3h14l2-3H3zM6 17V11h12v6M9 11V7h6v4M12 7V4",
  factory: "M3 20V10l5 3V10l5 3V6h3l1 4h4v10H3zM7 17h2M12 17h2M17 17h1",
  leaf: "M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6l1-7z",
  cpu: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  building: "M5 21V4h10v17M15 9h4v12M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1M3 21h18",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 19a2 2 0 0 1 2-2h13",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  users: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c1.8.8 3 2.6 3 6",
  shield: "M12 3l8 3v6c0 4.4-3.4 8-8 9-4.6-1-8-4.6-8-9V6l8-3zM9 12l2 2 4-4",
  map: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15",
  doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4",
  truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01",
  scale: "M12 4v16M5 20h14M6 8h12M6 8l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3L6 8zM18 8l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3l-3-6z",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12l5 5L20 7",
  plus: "M12 5v14M5 12h14",
} as const;

export type IconName = keyof typeof P;

export default function Icon({ name, size = 24, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
