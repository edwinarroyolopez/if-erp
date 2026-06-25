import type { SVGProps } from "react";

export type InflightIconName =
  | "grid"
  | "test"
  | "project"
  | "flight"
  | "image"
  | "users"
  | "money"
  | "arch"
  | "road"
  | "data"
  | "event"
  | "ai"
  | "settings"
  | "sun"
  | "moon"
  | "menu"
  | "bell"
  | "play"
  | "copy"
  | "eye"
  | "search"
  | "close"
  | "lock"
  | "check"
  | "building"
  | "shield"
  | "plus"
  | "key"
  | "chevron-down"
  | "chevron-left"
  | "info"
  | "warning";

type InflightIconProps = SVGProps<SVGSVGElement> & {
  name: InflightIconName;
  size?: number;
};

export function InflightIcon({ name, size = 18, ...props }: InflightIconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      {...props}
    >
      {renderIcon(name)}
    </svg>
  );
}

function renderIcon(name: InflightIconName) {
  switch (name) {
    case "grid":
      return <><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" /><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" /><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" /><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" /></>;
    case "test":
      return <><path d="M9 3h6l1 3h3v15H5V6h3l1-3Z" stroke="currentColor" strokeWidth="1.8" /><path d="m8 14 2.3 2.3L16.5 10" stroke="currentColor" strokeWidth="1.8" /></>;
    case "project":
      return <><path d="M4 7h6l2 2h8v10H4V7Z" stroke="currentColor" strokeWidth="1.8" /><path d="M4 7V5h6l2 2" stroke="currentColor" strokeWidth="1.8" /></>;
    case "flight":
      return <><path d="m3 12 18-7-7 18-2.5-8.5L3 12Z" stroke="currentColor" strokeWidth="1.8" /><path d="m11.5 14.5 4-4" stroke="currentColor" strokeWidth="1.8" /></>;
    case "image":
      return <><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" /><circle cx="9" cy="9" r="2" stroke="currentColor" strokeWidth="1.8" /><path d="m4 18 5-5 3 3 3-4 5 6" stroke="currentColor" strokeWidth="1.8" /></>;
    case "users":
      return <><circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" /><path d="M3 20c0-4 2-7 6-7s6 3 6 7" stroke="currentColor" strokeWidth="1.8" /><circle cx="17" cy="9" r="2" stroke="currentColor" strokeWidth="1.8" /><path d="M16 14c3 0 5 2 5 6" stroke="currentColor" strokeWidth="1.8" /></>;
    case "money":
      return <><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" /><path d="M7 8H5v2M17 16h2v-2" stroke="currentColor" strokeWidth="1.8" /></>;
    case "arch":
      return <><circle cx="5" cy="12" r="2" stroke="currentColor" strokeWidth="1.8" /><circle cx="19" cy="6" r="2" stroke="currentColor" strokeWidth="1.8" /><circle cx="19" cy="18" r="2" stroke="currentColor" strokeWidth="1.8" /><path d="M7 12h5m2-1 3.5-3.5M14 13l3.5 3.5" stroke="currentColor" strokeWidth="1.8" /></>;
    case "road":
      return <path d="M6 21 10 3m4 0 4 18M12 5v3m0 3v3m0 3v3" stroke="currentColor" strokeWidth="1.8" />;
    case "data":
      return <><ellipse cx="12" cy="5" rx="8" ry="3" stroke="currentColor" strokeWidth="1.8" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" stroke="currentColor" strokeWidth="1.8" /></>;
    case "event":
      return <><path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.8" /><path d="m4 8 8 5 8-5" stroke="currentColor" strokeWidth="1.8" /></>;
    case "ai":
      return <><rect x="5" y="6" width="14" height="12" rx="3" stroke="currentColor" strokeWidth="1.8" /><path d="M9 11h.01M15 11h.01M9 15h6M12 3v3M3 12h2m14 0h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>;
    case "settings":
      return <><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 0 0-1.8-1L14.4 3h-4.8l-.4 3.1a8 8 0 0 0-1.8 1l-2.4-1-2 3.4L5.1 11a7 7 0 0 0 0 2L3 14.5l2 3.4 2.4-1a8 8 0 0 0 1.8 1l.4 3.1h4.8l.4-3.1a8 8 0 0 0 1.8-1l2.4 1 2-3.4-2.1-1.5c.1-.3.1-.7.1-1Z" stroke="currentColor" strokeWidth="1.3" /></>;
    case "sun":
      return <><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" strokeWidth="1.8" /></>;
    case "moon":
      return <path d="M20 15.5A8 8 0 0 1 8.5 4 8 8 0 1 0 20 15.5Z" stroke="currentColor" strokeWidth="1.8" />;
    case "menu":
      return <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />;
    case "bell":
      return <><path d="M6 10a6 6 0 0 1 12 0c0 7 3 6 3 8H3c0-2 3-1 3-8Z" stroke="currentColor" strokeWidth="1.8" /><path d="M10 21h4" stroke="currentColor" strokeWidth="1.8" /></>;
    case "play":
      return <path d="m8 5 11 7-11 7V5Z" fill="currentColor" />;
    case "copy":
      return <><rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" /><path d="M16 8V4H4v12h4" stroke="currentColor" strokeWidth="1.8" /></>;
    case "eye":
      return <><path d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" /></>;
    case "search":
      return <><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.8" /></>;
    case "close":
      return <path d="M6 6 18 18M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />;
    case "lock":
      return <><rect x="5" y="10" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" /><path d="M8 10V7.5A4 4 0 0 1 12 3.5a4 4 0 0 1 4 4V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>;
    case "check":
      return <path d="m5 12 4.2 4.2L19 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
    case "building":
      return <><path d="M5 21V6.5L12 3l7 3.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01M11 21v-4h2v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>;
    case "shield":
      return <><path d="M12 3 5 6v5c0 4.6 2.7 8.8 7 10 4.3-1.2 7-5.4 7-10V6l-7-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="m9.5 12 1.8 1.8 3.7-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>;
    case "plus":
      return <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />;
    case "key":
      return <><circle cx="8.5" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.8" /><path d="M12 12h7m-2 0v3m-3-3v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>;
    case "chevron-down":
      return <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
    case "chevron-left":
      return <path d="m15 6-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;
    case "info":
      return <><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" /><path d="M12 10v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="7.2" r="0.8" fill="currentColor" /></>;
    case "warning":
      return <><path d="M12 4.5 20 19H4l8-14.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M12 9.5v4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="16.4" r="0.8" fill="currentColor" /></>;
  }
}
