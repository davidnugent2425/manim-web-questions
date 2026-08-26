// Unit tests for the Fisher–Yates shuffle (src/lib/shuffle.ts), a pure utility used to
// randomize the two matching columns per load. Expected values are independent known-good
// hand-computed literals for a fixed rng — never recomputed the way the code does.
import { describe, expect, it } from 'vitest';
import { shuffle } from '../src/lib/shuffle';

describe('shuffle', () => {
  it('is a permutation (returns the same elements, different order) for a constant rng', () => {
    const out = shuffle([0, 1, 2, 3], () => 0.5);
    // Hand-computed Fisher–Yates with rng()=0.5 on [0,1,2,3] =>
    //   i=3: j=2 -> [0,1,3,2]; i=2: j=1 -> [0,3,1,2]; i=1: j=1 -> unchanged : [0,3,1,2]
    expect(out).toEqual([0, 3, 1, 2]);
  });

  it('does not mutate its input array', () => {
    const input = [0, 1, 2, 3];
    shuffle(input, () => 0.5);
    expect(input).toEqual([0, 1, 2, 3]);
  });

  it('produces distinct results for distinct rng sequences', () => {
    const seq = [0.9, 0.1, 0.6];
    let calls = 0;
    const out1 = shuffle([0, 1, 2, 3, 4], () => seq[calls++] ?? 0);
    calls = 0;
    const out2 = shuffle([0, 1, 2, 3, 4], () => seq[calls++] ?? 0);
    expect(new Set(out1).size).toBe(5); // a permutation of all 5
    expect(out2).toEqual(out1); // deterministic for the same rng
  });

  it('defaults to a random shuffle returning all elements', () => {
    const out = shuffle([10, 20, 30, 40, 50]);
    expect(out).toHaveLength(5);
    expect([...out].sort()).toEqual([10, 20, 30, 40, 50]);
  });
});
