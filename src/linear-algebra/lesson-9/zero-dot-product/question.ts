import { Arrow, type Vector3Tuple } from 'manim-web';
import { dot } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';
import { applyDraggedVectorLabelOffset, createReferenceVector } from '@/lib/reference-vector';
import { ARROW, PALETTE } from '@/lib/theme';
import { createDragTargetScene } from '@/lib/drag-target-scene';

const W: [number, number] = [0, 2];
const TARGET: [number, number] = [3, 0];
const START: [number, number] = [1.5, 1.5];

interface Inputs {
  wArrow: Arrow | null;
}

const createZeroDotProduct = createDragTargetScene<Inputs>({
  question: 'zero-dot-product',
  target: TARGET,
  start: START,
  labelLatex: '\\vec{v}',
  labelPoint: (dotPoint): Vector3Tuple => applyDraggedVectorLabelOffset([dotPoint.x, dotPoint.y]),
  gradedLabelPoint: (tip): Vector3Tuple => applyDraggedVectorLabelOffset([tip[0], tip[1]]),
  accept: (v) => Math.abs(dot(v, W)) < 1e-6 && Math.hypot(v[0], v[1]) >= 0.5,
  wrongFeedback: [
    'Not quite.',
    'The green arrow shows one position where v · w is zero: v perpendicular to w.',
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

export const zeroDotProduct = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-9/zero-dot-product',
  title: 'A zero dot product',
  prompt: 'Move $\\vec{v}$ to a position such that $\\vec{v} \\cdot \\vec{w} = 0$',
  explanation: {
    kind: 'text',
    text: [
      'The dot product of two vectors is zero when they are perpendicular to each other.',
      "Since $\\vec{w}$ is pointing straight up along the y-axis, $\\vec{v}$ should be moved so that it's pointing horizontally along the x-axis to be perpendicular to $\\vec{w}$.",
      "This can be achieved by moving $\\vec{v}$ to either the positive or negative x-axis. The length of $\\vec{v}$ doesn't matter, only its direction.",
    ].join('\n\n'),
  },
  mount: createZeroDotProduct,
});
