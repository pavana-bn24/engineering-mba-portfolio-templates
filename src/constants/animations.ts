export const durations = {
  fast: 0.2,
  normal: 0.3,
  medium: 0.5,
  slow: 0.8,
  reveal: 0.6,
  stagger: 0.1,
} as const;

export const easings = {
  easeOut: [0.16, 1, 0.3, 1],
  easeInOut: [0.65, 0, 0.35, 1],
  spring: { type: "spring" as const, stiffness: 300, damping: 30 },
  springBouncy: { type: "spring" as const, stiffness: 400, damping: 25 },
  springGentle: { type: "spring" as const, stiffness: 200, damping: 20 },
};
