import { LEGACY_LABEL_SCALE, PALETTE } from '@/lib/theme';
import { createPolygonDragScene, type PolygonVertexSpec } from '@/lib/polygon-drag-scene';
import { defineQuestion } from '@/lib/question';

/** The polygon's corners in order: the origin, the two rail-bound corners the user drags,
 * then the tip of the [x, y] vector. */
const VERTICES: readonly PolygonVertexSpec[] = [
  { kind: 'fixed', at: [0, 0] },
  { kind: 'draggable', pin: [0, 0], start: [3, 0], target: [1, 0] },
  { kind: 'draggable', pin: [1, 2], start: [3, 2], target: [2, 2] },
  { kind: 'fixed', at: [1, 2] },
];

const createParallelogramArea = createPolygonDragScene({
  question: 'parallelogram-area',
  vertices: VERTICES,
  arrows: [
    {
      vector: [1, 0],
      latex: '\\hat{\\imath}',
      color: PALETTE.correct,
      labelOffset: [0.35, -0.45],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
    {
      vector: [0, 1],
      latex: '\\hat{\\jmath}',
      color: PALETTE.wrong,
      labelOffset: [-0.8, 0.35],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
    {
      vector: [1, 2],
      latex: '\\begin{bmatrix} x \\\\ y \\end{bmatrix}',
      color: PALETTE.purple,
      labelOffset: [0.7, 0.6],
      labelScale: LEGACY_LABEL_SCALE.vector,
    },
  ],
  wrongFeedback: [
    'Not quite.',
    'The green outline shows the parallelogram with base 1 and height y.',
  ],
});

export const parallelogramArea = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-6/parallelogram-area',
  title: 'A parallelogram with area y',
  prompt: 'Drag the corners of the polygon to make a parallelogram which has area equal to $y$',
  explanation: {
    kind: 'text',
    text: [
      'To construct the parallelogram:',
      [
        '- Keep one corner at the origin $\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$',
        '- Keep another corner at the tip of the $\\begin{bmatrix} x \\\\ y \\end{bmatrix}$ vector',
        '- Move the bottom movable corner to $\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$',
        '- Move the top movable corner to $\\begin{bmatrix} x+1 \\\\ y \\end{bmatrix}$',
      ].join('\n'),
      'This forms a parallelogram with base 1 and height y, giving it an area of y.',
    ].join('\n\n'),
  },
  mount: createParallelogramArea,
});
