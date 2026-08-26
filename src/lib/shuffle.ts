// A pure Fisher–Yates shuffle. `rng` is injectable so unit tests are deterministic and
// the caller owns the source of randomness (e.g. to seed the two independent matching
// columns). The input array is never mutated — a fresh shuffled copy is returned.

/** A random-number source yielding values in [0, 1). */
export type Rng = () => number;

export const shuffle = <T>(input: readonly T[], rng: Rng = Math.random): T[] => {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
