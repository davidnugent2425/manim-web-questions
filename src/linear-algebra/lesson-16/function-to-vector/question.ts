import { RIGHT, UP, type Vector3Tuple } from 'manim-web';
import type { Point2 } from '@/lib/coords';
import { addComponentGuides } from '@/lib/component-guides';
import { createDragTargetScene, type DragTargetCtx } from '@/lib/drag-target-scene';
import { defineQuestion } from '@/lib/question';

/** -3x + 2 read against the basis functions 1 and x. */
const CORRECT: [number, number] = [2, -3];
const START: [number, number] = [1, -1];
const LABEL_OFFSET_X = -0.8;
const LABEL_OFFSET_Y = 1.0;
const GRADED_LABEL_OFFSET_X = 1.0;
const GRADED_LABEL_OFFSET_Y = 0.5;
const PROMPT_MATRIX = '\\left[ \\begin{matrix} 2 \\\\ -3 \\end{matrix} \\right]';

const createFunctionToVector = createDragTargetScene<Record<string, never>>({
  question: 'function-to-vector',
  target: CORRECT,
  start: START,
  labelLatex: PROMPT_MATRIX,
  labelPoint: (dot: Point2): Vector3Tuple => [dot.x + LABEL_OFFSET_X, dot.y + LABEL_OFFSET_Y, 0],
  // The label IS the answer here — the question asks which vector the function becomes — so
  // it stays off screen until the reveal.
  hideLabelUntilReveal: true,
  gradedLabelPoint: (tip): Vector3Tuple => [
    tip[0] + GRADED_LABEL_OFFSET_X,
    tip[1] + GRADED_LABEL_OFFSET_Y,
    0,
  ],
  wrongFeedback: ['Not quite.', 'The green arrow shows the vector this function translates to.'],
  createExtra: () => ({}),

  reveal: (ctx: DragTargetCtx<Record<string, never>>, { scene, plane, origin, correctTip }) => {
    addComponentGuides({
      scene,
      plane,
      origin,
      tip: correctTip,
      vector: CORRECT,
      labelDirections: [UP, RIGHT],
      liveScene: () => ctx.scene,
    });
  },
});

export const functionToVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-16/function-to-vector',
  title: 'A function as a vector',
  prompt:
    'Move the arrow vector such that it is a translation of $-3x + 2$ in the function vector space into the geometric vector space with basis vectors $\\hat{\\imath} = \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$ and $\\hat{\\jmath} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$',
  explanation: {
    kind: 'text',
    text: [
      'In the polynomial function space, we can consider the basis functions to be $1$ and $x$. The function $-3x + 2$ can be written as a linear combination of these basis functions:',
      '$-3x + 2 = 2(1) + (-3)(x)$',
      'In the geometric vector space, these coefficients correspond directly to the components of our vector:',
      '$\\begin{bmatrix} 2 \\\\ -3 \\end{bmatrix}$',
      'Therefore, to represent $-3x + 2$ in the given geometric vector space, you should move the arrow to point from the origin to the point $\\begin{bmatrix} 2 \\\\ -3 \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  mount: createFunctionToVector,
});
