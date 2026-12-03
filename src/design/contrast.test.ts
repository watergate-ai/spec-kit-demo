import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { tokens, type ColorName } from './tokens';

const NORMAL_TEXT = 4.5;
const NON_TEXT_OR_DISABLED = 3;

// [foreground, background, minimum ratio]
const pairs: [ColorName, ColorName, number][] = [
  ['text', 'surface', NORMAL_TEXT],
  ['text', 'bg', NORMAL_TEXT],
  ['text-muted', 'surface', NORMAL_TEXT],
  ['text-muted', 'bg', NORMAL_TEXT],
  ['accent-on', 'accent', NORMAL_TEXT],
  ['accent-on', 'accent-hover', NORMAL_TEXT],
  ['accent', 'surface', NORMAL_TEXT],
  ['accent', 'bg', NORMAL_TEXT], // secondary-button and nav-link hover backgrounds
  ['error-on', 'error', NORMAL_TEXT],
  ['error', 'surface', NORMAL_TEXT],
  ['error', 'error-bg', NORMAL_TEXT],
  ['positive', 'positive-bg', NORMAL_TEXT],
  ['warning', 'warning-bg', NORMAL_TEXT],
  ['neutral', 'neutral-bg', NORMAL_TEXT],
  ['border-strong', 'surface', NON_TEXT_OR_DISABLED],
  ['border-strong', 'bg', NON_TEXT_OR_DISABLED],
  ['focus', 'surface', NON_TEXT_OR_DISABLED],
  ['focus', 'bg', NON_TEXT_OR_DISABLED],
  ['disabled-text', 'disabled-bg', NON_TEXT_OR_DISABLED],
];

describe('token contrast', () => {
  it.each(pairs)('%s on %s is at least %s:1', (fg, bg, minimum) => {
    const ratio = contrastRatio(tokens.color[fg], tokens.color[bg]);
    expect(ratio).toBeGreaterThanOrEqual(minimum);
  });

  it('computes known WCAG extremes', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });
});
