// The pure click-to-pair model behind the two-column matching tile widget.
//
// A matching question's `matchPairs` is the correct pairing (left -> right). This engine
// renders that as two independently-shuffled columns of pair indexes and lets the user
// rebuild the pairing by clicking a left tile then the corresponding right tile. It is
// deliberately framework-agnostic: the host (widget) wraps its own `MatchingEngineState`
// in a reactive layer (Vue `reactive()`) and passes that proxy to each operation, so reads
// are tracked and mutations trigger updates; the columns render from the state's shuffled
// `leftOrder` / `rightOrder`.
//
// Semantics (per the agreed quiz UX):
//   - clickLeft  selects a left tile (highlight); clicking an already-paired left un-pairs
//     it and selects it, so a mismatched pairing can be redone before grading.
//   - clickRight pairs the selected left with the clicked right. A right-first click (no
//     left selected) is a no-op; a right already paired to another left is re-assigned.
//   - Matched tiles lock once the question is graded (the widget disables; the engine is
//     unchanged by grading — grading reads `gradedSelection()`).
//   - Grading is all-or-nothing against the data via the existing `gradeMatching` seam.
import type { Rng } from './shuffle';
import { shuffle } from './shuffle';

export interface MatchingPair {
  readonly left: string;
  readonly right: string;
}

/** Mutable engine state the host wraps in its reactive system. */
export interface MatchingEngineState {
  selectedLeft: number | null;
  /** left pair-index -> matched right pair-index (1:1 as pairs form). */
  selection: Map<number, number>;
  /** Independently-shuffled pair indexes for the left column (display order). */
  leftOrder: number[];
  /** Independently-shuffled pair indexes for the right column (display order). */
  rightOrder: number[];
}

export interface MatchingEngine {
  /** A fresh state with the two columns independently shuffled. */
  state(): MatchingEngineState;
  clickLeft(state: MatchingEngineState, leftPairIndex: number): void;
  clickRight(state: MatchingEngineState, rightPairIndex: number): void;
  unpair(state: MatchingEngineState, leftPairIndex: number): void;
  reset(state: MatchingEngineState): void;
  pairedCount(state: MatchingEngineState): number;
  allMatched(state: MatchingEngineState): boolean;
  /** left pair-index -> matched right TEXT, the shape `gradeMatching` expects. */
  gradedSelection(state: MatchingEngineState): Record<number, string>;
}

export const createMatchingEngine = (
  pairs: readonly MatchingPair[],
  rng: Rng = Math.random,
): MatchingEngine => {
  const indexes = pairs.map((_, i) => i);

  const findLeftForRight = (state: MatchingEngineState, right: number): number | null => {
    for (const [l, r] of state.selection) {
      if (r === right) return l;
    }
    return null;
  };

  const unpair = (state: MatchingEngineState, left: number): void => {
    state.selection.delete(left);
    if (state.selectedLeft === left) state.selectedLeft = null;
  };

  const clickLeft = (state: MatchingEngineState, left: number): void => {
    if (state.selection.has(left)) {
      unpair(state, left); // clicking a matched left un-pairs it, then re-select it
    }
    state.selectedLeft = left;
  };

  const clickRight = (state: MatchingEngineState, right: number): void => {
    const selected = state.selectedLeft;
    if (selected === null) {
      // Right-first click: if it belongs to an existing pairing, un-pair + select its left;
      // otherwise ignore it entirely.
      const owner = findLeftForRight(state, right);
      if (owner !== null) {
        unpair(state, owner);
        state.selectedLeft = owner;
      }
      return;
    }
    // A right already paired to another left is re-assigned to the selected left.
    const other = findLeftForRight(state, right);
    if (other !== null && other !== selected) unpair(state, other);
    state.selection.set(selected, right);
    state.selectedLeft = null; // pairing consumes the selection
  };

  const reset = (state: MatchingEngineState): void => {
    state.selection = new Map();
    state.selectedLeft = null;
    // Keep the same shuffled columns on reset (re-shuffling = rebuild via state()).
  };

  return {
    state: () => ({
      selectedLeft: null,
      selection: new Map(),
      leftOrder: shuffle(indexes, rng),
      rightOrder: shuffle(indexes, rng),
    }),
    clickLeft,
    clickRight,
    unpair,
    reset,
    pairedCount: (state) => state.selection.size,
    allMatched: (state) => state.selection.size === pairs.length,
    gradedSelection: (state) => {
      const out: Record<number, string> = {};
      for (const [l, r] of state.selection) {
        out[l] = pairs[r].right;
      }
      return out;
    },
  };
};
