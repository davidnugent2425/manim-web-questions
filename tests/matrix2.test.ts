import { describe, expect, it } from 'vitest';
import {
  applyMatrix,
  basisOf,
  composeMatrix,
  cross,
  determinant,
  dot,
  matrixFromBasis,
  rank,
  type Matrix2,
} from '../src/lib/matrix2';

// The lesson-3 target: î lands at (-3,0), ĵ at (3,-2).
const SHEAR: Matrix2 = [
  [-3, 3],
  [0, -2],
];

const IDENTITY: Matrix2 = [
  [1, 0],
  [0, 1],
];

describe('dot', () => {
  it('calculates the scalar product of two vectors', () => {
    expect(dot([2, 3], [-1, 4])).toBe(10);
  });
});

describe('cross', () => {
  it('is the signed area of the parallelogram the two vectors span', () => {
    expect(cross([2, 0], [1, 1])).toBe(2);
  });

  it('flips sign with the order of its arguments', () => {
    expect(cross([1, 1], [2, 0])).toBe(-2);
  });

  it('is zero for parallel vectors', () => {
    expect(cross([2, 1], [-4, -2])).toBe(0);
  });
});

describe('determinant', () => {
  it('calculates the determinant of a 2x2 matrix', () => {
    expect(
      determinant([
        [2, 3],
        [1, 4],
      ]),
    ).toBe(5);
  });
});

describe('rank', () => {
  it('identifies zero, rank-one, and full-rank matrices', () => {
    expect(
      rank([
        [0, 0],
        [0, 0],
      ]),
    ).toBe(0);
    expect(
      rank([
        [1, 2],
        [2, 4],
      ]),
    ).toBe(1);
    expect(rank(IDENTITY)).toBe(2);
  });

  it('uses the tolerance at the determinant boundary', () => {
    const nearlySingular: Matrix2 = [
      [1, 1],
      [1, 1.0000001],
    ];
    expect(rank(nearlySingular, 1e-6)).toBe(1);
    expect(rank(nearlySingular, 1e-8)).toBe(2);
  });
});

describe('basisOf', () => {
  it('reads the columns as the landing spots of î and ĵ', () => {
    expect(basisOf(SHEAR)).toEqual({ i: [-3, 0], j: [3, -2] });
  });

  it('reads the identity as the untransformed basis', () => {
    expect(basisOf(IDENTITY)).toEqual({ i: [1, 0], j: [0, 1] });
  });
});

describe('matrixFromBasis', () => {
  it('builds the matrix whose columns are the two landing spots', () => {
    expect(matrixFromBasis([-3, 0], [3, -2])).toEqual(SHEAR);
  });
});

describe('applyMatrix', () => {
  it('maps the basis vectors onto the columns', () => {
    expect(applyMatrix(SHEAR, [1, 0])).toEqual([-3, 0]);
    expect(applyMatrix(SHEAR, [0, 1])).toEqual([3, -2]);
  });

  it('maps a general vector', () => {
    // [[4,3],[2,2]] * [1,2] = [4*1 + 3*2, 2*1 + 2*2] = [10, 6]
    expect(
      applyMatrix(
        [
          [4, 3],
          [2, 2],
        ],
        [1, 2],
      ),
    ).toEqual([10, 6]);
  });

  it('leaves a vector alone under the identity', () => {
    expect(applyMatrix(IDENTITY, [-2, 5])).toEqual([-2, 5]);
  });
});

describe('composeMatrix', () => {
  it('applies the right-hand matrix first (AB means B, then A)', () => {
    // The lesson-4 target: rotate by 180° ([[-1,0],[0,-1]]), then scale by 2.
    const rotate: Matrix2 = [
      [-1, 0],
      [0, -1],
    ];
    const scale: Matrix2 = [
      [2, 0],
      [0, 2],
    ];
    expect(composeMatrix(scale, rotate)).toEqual([
      [-2, 0],
      [0, -2],
    ]);
  });

  it('is not commutative', () => {
    const a: Matrix2 = [
      [1, -2],
      [1, 0],
    ];
    const b: Matrix2 = [
      [0, 2],
      [1, 0],
    ];
    // AB = [[1*0 + -2*1, 1*2 + -2*0], [1*0 + 0*1, 1*2 + 0*0]]
    expect(composeMatrix(a, b)).toEqual([
      [-2, 2],
      [0, 2],
    ]);
    expect(composeMatrix(b, a)).toEqual([
      [2, 0],
      [1, -2],
    ]);
  });

  it('is a no-op against the identity', () => {
    expect(composeMatrix(SHEAR, IDENTITY)).toEqual(SHEAR);
    expect(composeMatrix(IDENTITY, SHEAR)).toEqual(SHEAR);
  });
});
