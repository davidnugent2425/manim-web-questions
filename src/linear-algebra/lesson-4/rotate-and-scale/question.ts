// RotateAndScale — "move î and ĵ to perform [[2,0],[0,2]][[-1,0],[0,-1]]". The user drags
// the two basis vectors to where the composition leaves them. Everything (draggable basis
// vectors, the live grid, grading, the reveal) comes from the shared basis-transform scene;
// what is left here is the two matrices being composed.
import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import { composeMatrix, type Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

/** Rotate by 180 degrees. In $AB$, the right-hand matrix acts first. */
const ROTATE: Matrix2 = [
  [-1, 0],
  [0, -1],
];
/** Scale by 2. */
const SCALE: Matrix2 = [
  [2, 0],
  [0, 2],
];
/** Composed rather than written out, so the target cannot drift from the prompt's product:
 * rotate first, then scale, landing î on (-2,0) and ĵ on (0,-2). */
const TARGET = composeMatrix(SCALE, ROTATE);
const WRONG_FEEDBACK = [
  'Not quite.',
  'Flip each basis vector (a rotation of 180 degrees), then scale each one by 2.',
];

const createRotateAndScale = createBasisTransformScene({
  question: 'rotate-and-scale',
  target: TARGET,
  wrongFeedback: WRONG_FEEDBACK,
});

/** The RotateAndScale question, addressable by the shell/catalog. */
export const rotateAndScale = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-4/rotate-and-scale',
  title: 'Perform a composition with î and ĵ',
  prompt: [
    'The transformation $\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ rotates vectors by 180 degrees. The transformation $\\begin{bmatrix} 2 & 0 \\\\ 0 & 2 \\end{bmatrix}$ scales vectors by $2$.',
    'Move the basis vectors $\\hat{\\imath}$ and $\\hat{\\jmath}$ to perform the transformation $\\begin{bmatrix} 2 & 0 \\\\ 0 & 2 \\end{bmatrix}\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ on the grid.',
  ].join('\n\n'),
  explanation: {
    kind: 'text',
    text: 'The answer is reached by flipping each vector (a rotation of 180 degrees) and then scaling each vector by a factor of 2.',
  },
  mount: createRotateAndScale,
});
