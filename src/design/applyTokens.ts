import { tokenEntries } from './tokens';

/** Writes every token to :root as a CSS custom property. Call once before first render. */
export function applyTokens(): void {
  const style = document.documentElement.style;
  for (const [name, value] of tokenEntries()) {
    style.setProperty(name, value);
  }
}
