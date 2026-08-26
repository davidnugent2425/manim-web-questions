import { Arrow, type Vector3Tuple } from 'manim-web';
import { dot } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';
import { applyDraggedVectorLabelOffset, createReferenceVector } from '@/lib/reference-vector';
import { ARROW, PALETTE } from '@/lib/theme';
import { createDragTargetScene } from '@/lib/drag-target-scene';

const W: [number, number] = [2, 1];
const TARGET: [number, number] = [-2, -1];
const START: [number, number] = [1.5, 2];

interface Inputs {
  wArrow: Arrow | null;
}

const createNegativeDotProduct = createDragTargetScene<Inputs>({
  question: 'negative-dot-product',
  target: TARGET,
  start: START,
  labelLatex: '\\vec{v}',
  labelPoint: (dotPoint): Vector3Tuple => applyDraggedVectorLabelOffset([dotPoint.x, dotPoint.y]),
  gradedLabelPoint: (tip): Vector3Tuple => applyDraggedVectorLabelOffset([tip[0], tip[1]]),
  accept: (v) => dot(v, W) < 0,
  wrongFeedback: [
    'Not quite.',
    'The green arrow shows one position where v · w is negative: v pointing roughly opposite to w.',
  ],
  createExtra: () => ({ wArrow: null }),

  decorate: async (ctx, { scene, plane, origin, isCurrent }) => {
    const reference = await createReferenceVector(
      scene,
      plane,
      origin,
      {
        vector: W,
        labelLatex: '\\vec{w}',
        color: PALETTE.purple,
        arrowStyle: ARROW,
      },
      isCurrent,
    );
    if (!reference) return;
    ctx.extra.wArrow = reference.arrow;
  },

  resetExtra: (extra) => {
    extra.wArrow = null;
  },
});

export const negativeDotProduct = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-9/negative-dot-product',
  title: 'A negative dot product',
  prompt: 'Move $\\vec{v}$ to a position such that $\\vec{v} \\cdot \\vec{w} \\lt 0$',
  explanation: {
    kind: 'text',
    text: [
      'The dot product of two vectors is negative when they point in opposite directions (i.e., the angle between them is greater than 90° and less than 270°).',
      'To achieve this, move $\\vec{v}$ so that it points in roughly the opposite direction to $\\vec{w}$. This means moving it to the bottom left quadrant of the plane.',
      "Remember, the dot product doesn't have to be exactly 180° to be negative; any angle between 90° and 270° will work.",
    ].join('\n\n'),
  },
  mount: createNegativeDotProduct,
});
