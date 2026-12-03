/**
 * The single source of design values. This is the ONLY file in src/ allowed to contain
 * colour, font, spacing, radius or size literals. Everything else uses var(--group-name).
 * See specs/001-design-system-gallery/contracts/tokens.md.
 */
export const tokens = {
  color: {
    bg: '#f6f8f8',
    surface: '#ffffff',
    text: '#1f2937',
    'text-muted': '#4b5563',
    accent: '#0f766e',
    'accent-hover': '#115e59',
    'accent-on': '#ffffff',
    border: '#d5dbe0',
    'border-strong': '#76808c',
    focus: '#0b5f58',
    error: '#b42318',
    'error-on': '#ffffff',
    'error-bg': '#fef3f2',
    positive: '#166534',
    'positive-bg': '#dcfce7',
    warning: '#92400e',
    'warning-bg': '#fef3c7',
    neutral: '#374151',
    'neutral-bg': '#e5e7eb',
    'disabled-bg': '#e5e7eb',
    'disabled-text': '#6b7280',
    'disabled-border': '#9ca3af',
  },
  font: {
    // System font stack only: no external or web fonts (FR-015).
    family:
      'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    'size-sm': '0.875rem',
    'size-md': '1rem',
    'size-lg': '1.25rem',
    'size-xl': '1.75rem',
    'weight-regular': '400',
    'weight-strong': '600',
    'line-height': '1.5',
  },
  space: {
    '1': '0.25rem',
    '2': '0.5rem',
    '3': '0.75rem',
    '4': '1rem',
    '5': '1.5rem',
    '6': '2rem',
    '7': '3rem',
  },
  radius: {
    sm: '0.25rem',
    md: '0.5rem',
    pill: '999px',
  },
  size: {
    'content-max': '64rem',
    'card-min': '16rem',
    'focus-ring-width': '3px',
    'focus-ring-offset': '2px',
    'control-height': '2.75rem',
  },
} as const;

export type TokenGroup = keyof typeof tokens;
export type ColorName = keyof typeof tokens.color;
export type FontName = keyof typeof tokens.font;

/** Human-readable role of each colour, shown in the gallery. */
export const colorRoles = {
  bg: 'Page background',
  surface: 'Cards and inputs',
  text: 'Primary text',
  'text-muted': 'Secondary text, hints',
  accent: 'Primary actions, links',
  'accent-hover': 'Accent on hover',
  'accent-on': 'Text on accent',
  border: 'Decorative dividers and card edges',
  'border-strong': 'Control boundaries (inputs, secondary buttons)',
  focus: 'Keyboard focus ring',
  error: 'Error text and destructive actions',
  'error-on': 'Text on error',
  'error-bg': 'Error message background',
  positive: 'Positive status text',
  'positive-bg': 'Positive status background',
  warning: 'Warning status text',
  'warning-bg': 'Warning status background',
  neutral: 'Neutral status text',
  'neutral-bg': 'Neutral status background',
  'disabled-bg': 'Disabled control fill',
  'disabled-text': 'Disabled control text',
  'disabled-border': 'Disabled control edge',
} as const satisfies Record<ColorName, string>;

/** Named combinations of font tokens (contracts/tokens.md, "Text styles"). */
export const textStyles = {
  title: { size: 'size-xl', weight: 'weight-strong', use: 'Page title' },
  heading: { size: 'size-lg', weight: 'weight-strong', use: 'Section and card headings' },
  body: { size: 'size-md', weight: 'weight-regular', use: 'Default text' },
  small: { size: 'size-sm', weight: 'weight-regular', use: 'Hints, captions' },
  label: { size: 'size-sm', weight: 'weight-strong', use: 'Field labels, badges' },
} as const satisfies Record<
  string,
  { size: FontName; weight: FontName; use: string }
>;

const varName = (group: string, name: string) => `--${group}-${name}`;

/** CSS custom property name for a token: --{group}-{name}. */
export function cssVar<G extends TokenGroup>(
  group: G,
  name: keyof (typeof tokens)[G] & string,
): string {
  return varName(group, name);
}

/** Every token as a [CSS variable name, value] pair. */
export function tokenEntries(): [string, string][] {
  // Object.keys returns string[]; the names come from `tokens` itself, so narrowing is safe.
  return (Object.keys(tokens) as TokenGroup[]).flatMap((group) =>
    Object.entries<string>(tokens[group]).map(([name, value]): [string, string] => [
      varName(group, name),
      value,
    ]),
  );
}
