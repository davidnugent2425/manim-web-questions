import { describe, expect, it } from 'vitest';
import {
  applyMatrix,
  basisOf,
  composeMatrix,
  matrixFromBasis,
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
