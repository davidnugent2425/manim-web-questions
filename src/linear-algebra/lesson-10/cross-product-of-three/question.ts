import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import { basisOf, cross, type Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

/** The pair is named w and v rather than î and ĵ, so the i column holds w and the j
 * column holds v. One answer: w at (-3,0) and v at (0,1). */
const TARGET: Matrix2 = [
  [-3, 0],
  [0, 1],
];
const CROSS_PRODUCT = 3;

const crossProductOf = (m: Matrix2): number => {
  const { i: w, j: v } = basisOf(m);
  return cross(v, w);
};

const createCrossProductOfThree = createBasisTransformScene({
  question: 'cross-product-of-three',
  target: TARGET,
  accept: (m) => crossProductOf(m) === CROSS_PRODUCT,
  labels: { i: '\\vec{w}', j: '\\vec{v}' },
  // Two vectors, not a basis: a grid following them would read as a transformation, while
  // the shaded parallelogram is the area their cross product measures.
  liveGrid: false,
  axisNumbers: true,
  spanPolygon: true,
  wrongFeedback: [
    'Not quite.',
    'The green arrows show one answer: the parallelogram they span has area 3, with $\\vec{v}$ to the right of $\\vec{w}$.',
  ],
});

export const crossProductOfThree = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-10/cross-product-of-three',
  title: 'Building a cross product of 3',
  prompt: 'Drag $\\vec{v}$ and $\\vec{w}$ to positions such that $\\vec{v} \\times \\vec{w} = 3$',
  explanation: {
    kind: 'text',
    text: [
      'To achieve $\\vec{v} \\times \\vec{w} = 3$, you need to position the vectors so that:',
      [
        '1. The area of the parallelogram they span is 3.',
        '2. $\\vec{v}$ is to the right of $\\vec{w}$ (to ensure a positive cross product).',
      ].join('\n'),
      'One possible solution is to keep $\\vec{v}$ at $\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$ and move $\\vec{w}$ to $\\begin{bmatrix} -3 \\\\ 0 \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  mount: createCrossProductOfThree,
});
