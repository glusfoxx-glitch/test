/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const dark = {
  text: "#f5f5f5",
  tint: "#e10600",

  background: "#0d0d0f",
  foreground: "#f5f5f5",

  card: "#17171a",
  cardForeground: "#f5f5f5",

  primary: "#e10600",
  primaryForeground: "#ffffff",

  secondary: "#1f1f23",
  secondaryForeground: "#f5f5f5",

  muted: "#1f1f23",
  mutedForeground: "#a1a1aa",

  accent: "#27272a",
  accentForeground: "#f5f5f5",

  destructive: "#ef4444",
  destructiveForeground: "#ffffff",

  border: "#27272a",
  input: "#27272a",
};

const colors = {
  light: dark,
  dark,
  radius: 8,
};

export default colors;
