import type { PaletteOptions } from '@mui/material/styles';

/*
 * Six-tone palette, mapped onto MUI's built-in color keys so that
 * `color="primary"`, `color="success"`, etc. work on any MUI component.
 * Every `main` has at least 4.5:1 contrast against white (WCAG AA).
 */
export const colors = {
  // Page canvas: pale tint of the brand blue. Cards stay white on top.
  background: {
    default: '#F4F6FC',
    paper: '#FFFFFF',
  },
  // Brand blue, taken from the logo. Main actions and active states.
  primary: {
    light: '#4A72EE',
    main: '#1749E8',
    dark: '#0F33A8',
    contrastText: '#FFFFFF',
  },
  // Teal accent. Secondary actions and highlights.
  secondary: {
    light: '#14958A',
    main: '#0F766E',
    dark: '#0A524D',
    contrastText: '#FFFFFF',
  },
  // Money in, completed transfers.
  success: {
    light: '#22A04F',
    main: '#15803D',
    dark: '#0E5A2B',
    contrastText: '#FFFFFF',
  },
  // Pending states, things that need attention.
  warning: {
    light: '#D97706',
    main: '#B45309',
    dark: '#7C3A06',
    contrastText: '#FFFFFF',
  },
  // Failed transfers, validation errors.
  error: {
    light: '#DC4C4C',
    main: '#C62828',
    dark: '#8E1C1C',
    contrastText: '#FFFFFF',
  },
  // Neutral informational messages.
  info: {
    light: '#0284C7',
    main: '#0369A1',
    dark: '#024A71',
    contrastText: '#FFFFFF',
  },
} satisfies PaletteOptions;

export type ColorTone = Exclude<keyof typeof colors, 'background'>;
