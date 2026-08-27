// Pure 2x2 linear-transformation math, in the vocabulary the lessons use: a matrix IS
// the pair of places the basis vectors land (its columns). No scene/canvas dependencies.

/** A vector in grid units. */
export type Vec2 = readonly [number, number];

/** A 2x2 matrix in row-major order, `[[a, b], [c, d]]`: column 1 is where î lands,
 * column 2 is where ĵ lands. */
export type Matrix2 = readonly [Vec2, Vec2];

/** The transformation that leaves every vector where it is. */
export const IDENTITY: Matrix2 = [
  [1, 0],
  [0, 1],
];

/** Dot product of two vectors. */
export const dot = (a: Vec2, b: Vec2): number => a[0] * b[0] + a[1] * b[1];

/** The 2D cross product `a x b`: the signed area of the parallelogram they span, positive
 * when `b` is counter-clockwise of `a`. */
export const cross = (a: Vec2, b: Vec2): number => a[0] * b[1] - a[1] * b[0];

/** Determinant of a 2x2 matrix. */
export const determinant = (m: Matrix2): number => m[0][0] * m[1][1] - m[0][1] * m[1][0];

/** Rank of a 2x2 matrix, treating determinant-sized values within `tol` as singular. */
export const rank = (m: Matrix2, tol = 1e-9): 0 | 1 | 2 => {
  const { i, j } = basisOf(m);
  if (Math.hypot(i[0], i[1]) <= tol && Math.hypot(j[0], j[1]) <= tol) return 0;
  return Math.abs(determinant(m)) <= tol ? 1 : 2;
};

/** Where the basis vectors land under `m` (its columns). */
export const basisOf = (m: Matrix2): { i: Vec2; j: Vec2 } => ({
  i: [m[0][0], m[1][0]],
  j: [m[0][1], m[1][1]],
});

/** The transformation that lands î on `i` and ĵ on `j`. */
export const matrixFromBasis = (i: Vec2, j: Vec2): Matrix2 => [
  [i[0], j[0]],
  [i[1], j[1]],
];

/** Transform `v` by `m`. */
export const applyMatrix = (m: Matrix2, v: Vec2): Vec2 => [
  m[0][0] * v[0] + m[0][1] * v[1],
  m[1][0] * v[0] + m[1][1] * v[1],
];

/** The composition `a · b`: the single transformation that applies `b` first, then `a`. */
export const composeMatrix = (a: Matrix2, b: Matrix2): Matrix2 => {
  const { i, j } = basisOf(b);
  return matrixFromBasis(applyMatrix(a, i), applyMatrix(a, j));
};
