import { describe, expect, it } from 'vitest';
import { loadState, saveState, STORAGE_KEY } from './storage';
import type { TrackerState } from './state';
import { g } from './testUtil';

function memory(initial?: string): Storage {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  };
}

const item = { id: 'a1', description: 'Obiad', amount: 2550, date: '2026-12-03', category: 'food' };
const doc = (patch: Record<string, unknown> = {}) =>
  JSON.stringify({ version: 1, budget: 10000, expenses: [item], ...patch });

describe('loadState', () => {
  it('absent key → empty', () => {
    expect(loadState(memory())).toEqual({ status: 'empty' });
  });
  it('round trip → ok', () => {
    const s = memory();
    const state: TrackerState = {
      budget: g(10000),
      expenses: [{ id: 'a1', description: 'Obiad', amount: g(2550), date: '2026-12-03', category: 'food' }],
    };
    expect(saveState(state, s)).toBe(true);
    expect(loadState(s)).toEqual({ status: 'ok', state });
  });
  it('null budget is valid', () => {
    expect(loadState(memory(doc({ budget: null, expenses: [] })))).toEqual({
      status: 'ok',
      state: { budget: null, expenses: [] },
    });
  });
  it('corrupt documents', () => {
    const bad = [
      'not json',
      '[]',
      '"x"',
      'null',
      doc({ version: 9 }),
      doc({ version: undefined }),
      doc({ budget: 0 }),
      doc({ budget: 1.5 }),
      doc({ budget: '100' }),
      doc({ budget: 100_000_001 }),
      doc({ expenses: {} }),
      doc({ expenses: [item, item] }),
      doc({ expenses: [{ ...item, id: '' }] }),
      doc({ expenses: [{ ...item, description: '   ' }] }),
      doc({ expenses: [{ ...item, description: 'x'.repeat(101) }] }),
      doc({ expenses: [{ ...item, amount: 0 }] }),
      doc({ expenses: [{ ...item, amount: 1.5 }] }),
      doc({ expenses: [{ ...item, date: '2026-02-30' }] }),
      doc({ expenses: [{ ...item, category: 'cars' }] }),
      doc({ expenses: [null] }),
    ];
    for (const text of bad) expect(loadState(memory(text)), text).toEqual({ status: 'corrupt' });
  });
  it('accepts previous-month expenses and ignores extra properties', () => {
    const r = loadState(memory(doc({ extra: 1, expenses: [{ ...item, date: '2026-10-05', x: 1 }] })));
    expect(r.status).toBe('ok');
  });
  it('throwing getItem → unavailable', () => {
    const s = memory();
    s.getItem = () => {
      throw new Error('denied');
    };
    expect(loadState(s)).toEqual({ status: 'unavailable' });
  });
});

describe('saveState', () => {
  it('throwing setItem → false', () => {
    const s = memory();
    s.setItem = () => {
      throw new Error('quota');
    };
    expect(saveState({ budget: null, expenses: [] }, s)).toBe(false);
  });
});
