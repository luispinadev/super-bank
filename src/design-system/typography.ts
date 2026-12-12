import type { TypographyVariantsOptions } from '@mui/material/styles';

export { default as Typography } from '@mui/material/Typography';
export type { TypographyProps } from '@mui/material/Typography';

// `--font-roboto` is meant to be set by `next/font` in the root layout.
const fontFamily = 'var(--font-roboto, Roboto), Helvetica, Arial, sans-serif';

/*
 * The text styles used throughout the app. Font weights are limited to the
 * ones loaded in the root layout (300, 400, 500, 700).
 */
export const typography = {
  fontFamily,
  // Large figures, e.g. the total balance.
  h1: { fontSize: '3.5rem', fontWeight: 700, lineHeight: 1.15 },
  h2: { fontSize: '2.75rem', fontWeight: 700, lineHeight: 1.2 },
  // Page and section headings.
  h3: { fontSize: '2.25rem', fontWeight: 700, lineHeight: 1.25 },
  h4: { fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.3 },
  h5: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.35 },
  h6: { fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.4 },
  // Body copy.
  subtitle1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.6 },
  body1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5 },
  body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.5 },
  // UI text.
  button: { fontSize: '0.875rem', fontWeight: 500, textTransform: 'none' },
  caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.5 },
  overline: {
    fontSize: '0.75rem',
    fontWeight: 500,
    lineHeight: 2,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
} satisfies TypographyVariantsOptions;

export type TypographyVariant = Exclude<keyof typeof typography, 'fontFamily'>;
