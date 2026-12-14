'use client';

import { createTheme } from '@mui/material/styles';
import { colors } from './colors';
import { typography } from './typography';

/*
 * `cssVariables: true` makes ThemeProvider write the theme to `:root` as
 * `--mui-*` CSS variables (e.g. `--mui-palette-primary-main`, `--mui-spacing`),
 * so CSS Modules used by Server Components read the same tokens as `sx`.
 */
export const theme = createTheme({
  cssVariables: true,
  palette: colors,
  typography,
});
