export const BREAKPOINTS = {
  xs: 361,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1440,
} as const;

export const mediaUp = (key: keyof typeof BREAKPOINTS) => `(min-width: ${BREAKPOINTS[key]}px)`;
