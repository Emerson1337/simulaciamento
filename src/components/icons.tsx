const BASE = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const HouseIcon = () => (
  <svg {...BASE}>
    <path d="M3 10.6 12 3.5l9 7.1V20a1 1 0 0 1-1 1h-4.5v-6h-7v6H4a1 1 0 0 1-1-1v-9.4Z" />
  </svg>
);

export const CarIcon = () => (
  <svg {...BASE}>
    <path d="M3 16v-3.6l1.9-5A1.6 1.6 0 0 1 6.4 6.3h11.2a1.6 1.6 0 0 1 1.5 1.1l1.9 5V16H3Z" />
    <path d="M6.5 16v2M17.5 16v2" />
    <circle cx="7.2" cy="12.8" r=".9" fill="currentColor" stroke="none" />
    <circle cx="16.8" cy="12.8" r=".9" fill="currentColor" stroke="none" />
  </svg>
);

export const UserIcon = () => (
  <svg {...BASE}>
    <circle cx="12" cy="8" r="3.4" />
    <path d="M4.8 20c.6-3.6 3.6-5.6 7.2-5.6s6.6 2 7.2 5.6" />
  </svg>
);

export const SunIcon = () => (
  <svg {...BASE}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
  </svg>
);

export const MoonIcon = () => (
  <svg {...BASE}>
    <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" />
  </svg>
);

export const CloseIcon = () => (
  <svg {...BASE}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const GrowthIcon = () => (
  <svg {...BASE}>
    <path d="M4 19.5V8.5M9.7 19.5v-6M15.3 19.5V11M20.9 19.5V5.5" />
  </svg>
);

export const CoinsIcon = () => (
  <svg {...BASE}>
    <ellipse cx="12" cy="6.4" rx="7" ry="2.9" />
    <path d="M5 6.4v5.2c0 1.6 3.1 2.9 7 2.9s7-1.3 7-2.9V6.4" />
    <path d="M5 11.6v5.2c0 1.6 3.1 2.9 7 2.9s7-1.3 7-2.9v-5.2" />
  </svg>
);

export const BankIcon = () => (
  <svg {...BASE}>
    <path d="M3.5 9.5 12 4.5l8.5 5M5 9.5V19M19 9.5V19M3 19.5h18M9.5 19v-5M14.5 19v-5" />
  </svg>
);

export const TaxIcon = () => (
  <svg {...BASE}>
    <path d="M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v15L12 17.2 6.5 20V5A1.5 1.5 0 0 1 8 3.5Z" />
    <path d="M9.5 8.5h5M9.5 12h3" />
  </svg>
);

export const SparkIcon = () => (
  <svg {...BASE}>
    <path d="M4 18l4.6-6.2 3.4 2.8 3-4.2L20 13" />
    <path d="M4 20.5h16" />
  </svg>
);

export const ShieldIcon = () => (
  <svg {...BASE}>
    <path d="M12 3.5l7 2.4v5.3c0 4.2-2.8 7.4-7 9.3-4.2-1.9-7-5.1-7-9.3V5.9l7-2.4Z" />
    <path d="M9.2 12.2l2 2 3.6-3.8" />
  </svg>
);

export const LockIcon = () => (
  <svg {...BASE}>
    <rect x="4.8" y="10.5" width="14.4" height="9.5" rx="2" />
    <path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5" />
  </svg>
);
