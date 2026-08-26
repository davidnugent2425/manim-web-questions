// Unit tests for the matching engine (src/lib/matching.ts) — the pure click-to-pair model
// behind the two-column tile widget. Expected values are independent known-good literals.
import { describe, expect, it } from 'vitest';
import { createMatchingEngine } from '../src/lib/matching';

const pairs = [
  { left: 'A', right: 'X' },
  { left: 'B', right: 'Y' },
  { left: 'C', right: 'Z' },
] as const;

const fixed = (): number => 0.5;

describe('construction', () => {
  it('shuffles the two columns independently as permutations of the pair indexes', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    expect([...state.leftOrder].sort()).toEqual([0, 1, 2]);
    expect([...state.rightOrder].sort()).toEqual([0, 1, 2]);
    expect(state.leftOrder).toHaveLength(3);
    expect(state.rightOrder).toHaveLength(3);
  });

  it('starts empty: no selection, no pairings', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    expect(state.selectedLeft).toBeNull();
    expect(state.selection).toEqual(new Map());
    expect(e.pairedCount(state)).toBe(0);
    expect(e.allMatched(state)).toBe(false);
  });
});

describe('pairing interaction', () => {
  it('ignores a right-first click (no left selected)', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickRight(state, 1);
    expect(state.selection).toEqual(new Map());
    expect(state.selectedLeft).toBeNull();
  });

  it('clickLeft selects a left; clickRight pairs it and clears the selection', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    expect(state.selectedLeft).toBe(0);
    e.clickRight(state, 1);
    expect(state.selection).toEqual(new Map([[0, 1]]));
    expect(state.selectedLeft).toBeNull();
    expect(e.pairedCount(state)).toBe(1);
  });

  it('clicking an already-matched left un-pairs it and re-selects it', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickRight(state, 1); // pair 0->1
    e.clickLeft(state, 0); // click the matched left again
    expect(state.selection).toEqual(new Map());
    expect(state.selectedLeft).toBe(0);
  });

  it('clicking an already-matched right un-pairs its left and selects that left', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickRight(state, 1); // pair 0->1
    e.clickRight(state, 1); // click the matched right with no left selected
    expect(state.selection).toEqual(new Map());
    expect(state.selectedLeft).toBe(0);
  });

  it('re-pairing an already-used right with a new left replaces the old pairing', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickRight(state, 1); // 0->1
    e.clickLeft(state, 2);
    e.clickRight(state, 1); // re-pair right 1 to left 2
    expect(state.selection).toEqual(new Map([[2, 1]]));
    expect(e.pairedCount(state)).toBe(1);
  });

  it('selecting a different left while one is selected switches the selection', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickLeft(state, 2);
    expect(state.selectedLeft).toBe(2);
  });

  it('allMatched is true once every left has a (1:1) pairing', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    for (const l of [0, 1, 2]) {
      e.clickLeft(state, l);
      e.clickRight(state, l);
    }
    expect(e.allMatched(state)).toBe(true);
    expect(e.pairedCount(state)).toBe(3);
  });
});

describe('grading seam', () => {
  it('maps each left pair-index to the matched right TEXT for the all-or-nothing grader', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickRight(state, 1); // A -> Y (a wrong pairing)
    e.clickLeft(state, 1);
    e.clickRight(state, 0); // B -> X
    expect(e.gradedSelection(state)).toEqual({ 0: 'Y', 1: 'X' });
  });

  it('reset clears pairings and selection', () => {
    const e = createMatchingEngine(pairs, fixed);
    const state = e.state();
    e.clickLeft(state, 0);
    e.clickRight(state, 1);
    e.reset(state);
    expect(state.selection).toEqual(new Map());
    expect(state.selectedLeft).toBeNull();
    expect(e.allMatched(state)).toBe(false);
  });
});
