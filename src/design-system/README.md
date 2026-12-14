# Styling conventions

The theme (`theme.ts`, built from `colors.ts` and `typography.ts`) is the single
source of truth. It is exposed two ways:

- **`sx` prop**, for MUI components. Works in Server Components too, since MUI
  components are Client Components and `sx` is a plain object.
- **CSS Modules + `--mui-*` CSS variables**, for plain elements (e.g. `next/image`)
  in Server Components. `cssVariables: true` in `theme.ts` writes the theme to
  `:root`.

Do **not** use `styled` (from `@emotion/styled` or `@mui/material/styles`) in
Server Components: Emotion relies on React context, which Server Components
don't have. If you need `styled`, put it in a separate `'use client'` file.

## Variables in CSS Modules

```css
.example {
  color: var(--mui-palette-text-secondary);
  background: var(--mui-palette-background-paper);
  gap: calc(var(--mui-spacing) * 2); /* same scale as sx={{ gap: 2 }} */
  border-radius: var(--mui-shape-borderRadius);
}
```

No raw hex values in modules: add the color to `colors.ts` instead.

## Breakpoints

CSS does not allow `var()` inside `@media`, so use the literal MUI breakpoint
values: `sm` 600px, `md` 900px, `lg` 1200px, `xl` 1536px.

## Specificity

`AppRouterCacheProvider` in the root layout uses `enableCssLayer`, which puts
MUI's styles in `@layer mui`. Unlayered CSS Module rules always win over them,
so a `className` on an MUI component overrides it reliably.
