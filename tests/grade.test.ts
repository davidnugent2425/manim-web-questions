import { describe, expect, it } from 'vitest';
import { distance, withinMargin } from '../src/lib/grade';

const TARGET = { x: -3, y: -3 };
const MARGIN = 0.3;

describe('distance', () => {
  it('is zero for identical points', () => {
    expect(distance({ x: 2, y: 5 }, { x: 2, y: 5 })).toBe(0);
  });

  it('matches Euclidean distance', () => {
    expect(distance({ x: 0, y: 3 }, { x: 4, y: 0 })).toBe(5);
  });
});

describe('withinMargin', () => {
  it('accepts a correct answer', () => {
    expect(withinMargin({ x: -3, y: -3 }, TARGET, MARGIN)).toBe(true);
  });

  // The exact-edge `<=` vs `<` boundary is not float-pinable (0.3 isn't binary-exact),
  // so probe with a float-safe offset that is unambiguously inside/outside the margin
  // rather than an exact-edge equality that can never really discriminate.
  const FLOAT_SAFE = 1e-6;
  it('accepts an answer safely within the margin', () => {
    expect(withinMargin({ x: -3 + MARGIN - FLOAT_SAFE, y: -3 }, TARGET, MARGIN)).toBe(true);
  });

  it('rejects an answer clearly past the margin', () => {
    expect(withinMargin({ x: -3 + MARGIN + FLOAT_SAFE, y: -3 }, TARGET, MARGIN)).toBe(false);
  });

  it('rejects a far-away wrong answer', () => {
    expect(withinMargin({ x: 2, y: 3 }, TARGET, MARGIN)).toBe(false);
  });
});
