import { Arrow, DashedLine, type Vector3Tuple } from 'manim-web';
import type { Vec2 } from '@/lib/matrix2';
import { createReferenceVector } from '@/lib/reference-vector';
import { ARROW, PALETTE } from '@/lib/theme';
import { defineQuestion } from '@/lib/question';
import { createDragTargetScene } from '@/lib/drag-target-scene';

const W: [number, number] = [2, 0];
const V: [number, number] = [-1, 2];
const TARGET: [number, number] = [-2, 0];
const START: [number, number] = [2.5, 0];
const V_LABEL_OFFSET: Vec2 = [-0.8, -0.9];
const DOT_LABEL_UP = 0.7;

interface Inputs {
  wArrow: Arrow | null;
  vArrow: Arrow | null;
}

const createCalculateDotProduct = createDragTargetScene<Inputs>({
  question: 'calculate-dot-product',
  target: TARGET,
  start: START,
  axis: 'x',
  arrow: false,
  labelLatex: '\\vec{w} \\cdot \\vec{v}',
  labelPoint: (dotPoint): Vector3Tuple => [dotPoint.x, dotPoint.y + DOT_LABEL_UP, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0], tip[1] + DOT_LABEL_UP, 0],
  wrongFeedback: [
    'Not quite.',
    'The green arrow shows w · v: v projects onto -1 on the x axis, and w has length 2.',
  ],
  createExtra: () => ({ wArrow: null, vArrow: null }),

  decorate: async (ctx, { scene, plane, origin, isCurrent }) => {
    const wReference = await createReferenceVector(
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
    if (!wReference) return;
    ctx.extra.wArrow = wReference.arrow;

    const vReference = await createReferenceVector(
      scene,
      plane,
      origin,
      {
        vector: V,
        labelLatex: '\\vec{v}',
        color: PALETTE.yellow,
        labelOffset: V_LABEL_OFFSET,
        arrowStyle: ARROW,
      },
      isCurrent,
    );
    if (!vReference) return;
    ctx.extra.vArrow = vReference.arrow;
  },

  reveal: (_ctx, { scene, plane }) => {
    scene.add(
      new DashedLine({
        start: plane.c2p(V[0], V[1]),
        end: plane.c2p(V[0], 0),
        color: PALETTE.correct,
      }),
    );
  },

  resetExtra: (extra) => {
    extra.wArrow = extra.vArrow = null;
  },
});

export const calculateDotProduct = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-9/calculate-dot-product',
  title: 'Calculate a dot product',
  prompt:
    'Move the dot on the x axis to the correct position to represent $\\vec{w} \\cdot \\vec{v}$',
  explanation: {
    kind: 'text',
    text: [
      'To calculate $\\vec{w} \\cdot \\vec{v}$:',
      [
        '- Project $\\vec{v}$ onto $\\vec{w}$, which yields the point -1 on the x-axis.',
        '- Multiply this value by the length of $\\vec{w}$, which is 2.',
      ].join('\n'),
      'This yields a value of -2.',
    ].join('\n\n'),
  },
  mount: createCalculateDotProduct,
});
