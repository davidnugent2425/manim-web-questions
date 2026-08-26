import { LEGACY_LABEL_SCALE, PALETTE } from '@/lib/theme';
import type { Vec2 } from '@/lib/matrix2';
import { createPolygonDragScene, type PolygonCorners } from '@/lib/polygon-drag-scene';
import { defineQuestion } from '@/lib/question';

const ANCHORS: readonly [Vec2, Vec2] = [
  [0, 0],
  [1, 2],
];
const DRAGGABLE = [
  { pin: [0, 0], start: [3, 0] },
  { pin: [1, 2], start: [3, 2] },
] as const;
const TARGET: PolygonCorners = [
  [0, 0],
  [1, 0],
  [2, 2],
  [1, 2],
];

const createParallelogramArea = createPolygonDragScene({
  question: 'parallelogram-area',
  anchors: ANCHORS,
  draggable: DRAGGABLE,
  target: TARGET,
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
