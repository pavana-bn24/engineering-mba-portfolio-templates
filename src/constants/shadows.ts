/* Soft shadows only - no harsh shadows */
export const shadows = {
  sm: "0 1px 2px rgba(0, 0, 0, 0.2)",
  md: "0 2px 8px rgba(0, 0, 0, 0.25)",
  lg: "0 4px 16px rgba(0, 0, 0, 0.3)",
  xl: "0 8px 32px rgba(0, 0, 0, 0.35)",
  glow: "0 0 20px rgba(39, 196, 106, 0.15)",
  "glow-lg": "0 0 48px rgba(39, 196, 106, 0.2)",
} as const;

export const blur = {
  sm: "4px",
  md: "8px",
  lg: "16px",
  xl: "24px",
  "2xl": "40px",
  "3xl": "60px",
} as const;

export const zIndex = {
  dropdown: 100,
  sticky: 200,
  navbar: 300,
  modal: 400,
  toast: 500,
} as const;

export const opacity = {
  hover: 0.8,
  disabled: 0.4,
  muted: 0.5,
  subtle: 0.06,
} as const;
