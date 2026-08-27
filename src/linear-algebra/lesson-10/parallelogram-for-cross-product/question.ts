import { LEGACY_LABEL_SCALE, PALETTE } from '@/lib/theme';
import { createPolygonDragScene, type PolygonVertexSpec } from '@/lib/polygon-drag-scene';
import { defineQuestion } from '@/lib/question';

/** The polygon's corners in order: the origin, the tip of w, the free corner the user
 * drags, then the tip of v. */
const VERTICES: readonly PolygonVertexSpec[] = [
  { kind: 'fixed', at: [0, 0] },
  { kind: 'fixed', at: [2, 0] },
  { kind: 'draggable', start: [2, 0.5], target: [3, 1] },
  { kind: 'fixed', at: [1, 1] },
];

const createParallelogramForCrossProduct = createPolygonDragScene({
  question: 'parallelogram-for-cross-product',
  vertices: VERTICES,
  arrows: [
    {
      vector: [2, 0],
      latex: '\\vec{w}',
      color: PALETTE.yellow,
      labelOffset: [0.35, -0.5],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
    {
      vector: [1, 1],
      latex: '\\vec{v}',
      color: PALETTE.purple,
      labelOffset: [-0.6, 0.45],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
  ],
  wrongFeedback: [
    'Not quite.',
    'The green outline shows the parallelogram: its free corner sits at the sum of the two vectors.',
  ],
});

export const parallelogramForCrossProduct = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-10/parallelogram-for-cross-product',
  title: 'The parallelogram behind a cross product',
  prompt:
    'Drag the corner of the polygon shown to construct the parallelogram used to calculate $\\vec{v} \\times \\vec{w}$',
  explanation: {
    kind: 'text',
    text: [
      'The cross product $\\vec{v} \\times \\vec{w}$ is related to the area of the parallelogram spanned by these two vectors.',
      'To construct this parallelogram, move the free corner of the polygon so that it forms the fourth vertex of a parallelogram. This point should be the sum of the vectors $\\vec{v}$ and $\\vec{w}$, which is $\\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  mount: createParallelogramForCrossProduct,
});
