import { describe, expect, it } from 'vitest';
import { isAtTarget } from '../src/lib/target';

describe('isAtTarget', () => {
  it('accepts corners within the supplied margin', () => {
    expect(
      isAtTarget(
        [
          [0.1, -0.1],
          [1.1, 0.1],
          [2.1, 1.9],
          [0.9, 2.1],
        ],
        [
          [0, 0],
          [1, 0],
          [2, 2],
          [1, 2],
        ],
        0.2,
      ),
    ).toBe(true);
  });

  it('rejects a corner outside the supplied margin', () => {
    expect(
      isAtTarget(
        [
          [0, 0],
          [1, 0],
          [2.21, 2],
          [1, 2],
        ],
        [
          [0, 0],
          [1, 0],
          [2, 2],
          [1, 2],
        ],
        0.2,
      ),
    ).toBe(false);
  });
});
