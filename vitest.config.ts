import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // By default Vitest blanks CSS files, even when imported with ?raw. tokens.test.ts needs
    // the real CSS text to enforce the single-token-source rules.
    css: { include: [/.+/] },
  },
});
