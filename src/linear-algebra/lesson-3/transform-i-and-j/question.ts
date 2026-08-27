// TransformIAndJ — "move î and ĵ to perform a [[-3,3],[0,-2]] transformation". The user
// drags the two basis vectors; wherever they leave them is the transformation, and the blue
// grid follows. Everything (draggable basis vectors, the live grid, grading, the reveal)
// comes from the shared basis-transform scene; what is left here is the target matrix.
import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import type { Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

const TARGET: Matrix2 = [
  [-3, 3],
  [0, -2],
];
const WRONG_FEEDBACK = [
  'Not quite.',
  'The green arrows show where î and ĵ must land: the columns of the matrix.',
];

const createTransformIAndJ = createBasisTransformScene({
  question: 'transform-i-and-j',
  target: TARGET,
  // This is the question that teaches reading a matrix off the basis vectors, so the
  // reveal breaks each answer arrow into its labelled components.
  revealComponents: true,
  wrongFeedback: WRONG_FEEDBACK,
});

/** The TransformIAndJ question, addressable by the shell/catalog. */
export const transformIAndJ = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-3/transform-i-and-j',
  title: 'Perform a transformation with î and ĵ',
  prompt:
    'Move the $\\hat{\\imath}$ and $\\hat{\\jmath}$ vectors to perform a $\\begin{bmatrix} -3 & 3 \\\\ 0 & -2 \\end{bmatrix}$ transformation on the 2D space shown',
  mount: createTransformIAndJ,
});
