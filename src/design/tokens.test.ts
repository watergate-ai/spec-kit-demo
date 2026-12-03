import { describe, expect, it } from 'vitest';
import { tokenEntries } from './tokens';

// Sources are loaded with Vite's glob import so no Node types are needed.
const sources = import.meta.glob<string>('/src/**/*.{ts,tsx,css}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const isTest = (path: string) => /\.test\.tsx?$/.test(path);
const isTokenFile = (path: string) => path === '/src/design/tokens.ts';
const cssFiles = Object.entries(sources).filter(([path]) => path.endsWith('.css'));
const scannedCode = Object.entries(sources).filter(
  ([path]) => !isTest(path) && !isTokenFile(path),
);

const stripComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, '');

const definedVars = new Set(tokenEntries().map(([name]) => name));

describe('single token source', () => {
  it('finds the source files it is meant to scan', () => {
    expect(cssFiles.length).toBeGreaterThan(0);
    expect(scannedCode.length).toBeGreaterThan(0);
    // Guards against the loader returning blank files, which would make every check below pass.
    const blank = Object.entries(sources)
      .filter(([, text]) => text.trim().length === 0)
      .map(([path]) => path);
    expect(blank).toEqual([]);
  });

  it('has no colour literals outside tokens.ts', () => {
    const offenders = scannedCode
      .filter(([, text]) => /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/.test(stripComments(text)))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  it('sets font-family in CSS only through var()', () => {
    const offenders = cssFiles
      .filter(([, text]) => /font-family\s*:(?!\s*var\()/.test(stripComments(text)))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  it('uses no length literals in CSS other than 0 and 1px', () => {
    const lengths = /(?<![\w.-])(\d*\.?\d+)(px|rem|em)\b/g;
    const offenders = cssFiles.flatMap(([path, text]) =>
      [...stripComments(text).matchAll(lengths)]
        .filter(([, value, unit]) => !(value === '1' && unit === 'px'))
        .map(([literal]) => `${path}: ${literal}`),
    );
    expect(offenders).toEqual([]);
  });

  it('only references CSS variables that tokens.ts defines', () => {
    const undefinedVars = cssFiles.flatMap(([path, text]) =>
      [...stripComments(text).matchAll(/var\((--[\w-]+)/g)]
        .map(([, name]) => name)
        .filter((name) => !definedVars.has(name))
        .map((name) => `${path}: ${name}`),
    );
    expect(undefinedVars).toEqual([]);
  });
});
