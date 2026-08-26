// ScaledVector — "drag the blue vector -2.5·v into the correct position". A fixed input
// v = (2,1) is drawn; the user places the blue dot where -2.5·v lands (-5,-2.5). The
// draggable answer, the grading, and the reveal choreography come from the shared
// drag-target scene; what is left here is this question's parameters, its single input,
// and the faded decomposition hints.
import { Arrow, Dot, UP, type Vector3Tuple } from 'manim-web';
import { ARROW, FONT, PALETTE } from '@/lib/theme';
import { createArrow } from '@/lib/arrow';
import type { Point2 } from '@/lib/coords';
import { renderMathTex } from '@/lib/mathtex';
import { defineQuestion } from '@/lib/question';
import {
  HINT_LABEL_OPACITY,
  createDragTargetScene,
  type DragTargetCtx,
} from '@/lib/drag-target-scene';
import { colorOf } from '@/lib/vector-probes';

// --- Per-question parameters (mirror the original scene) ---
const V: [number, number] = [2, 1]; // v̂, yellow
const SCALE = -2.5;
const CORRECT: [number, number] = [V[0] * SCALE, V[1] * SCALE]; // (-5,-2.5)
const START: [number, number] = [-1, 2]; // intentionally incorrect starting point
const HINT_OPACITY = 0.3; // faded decomposition hints (a 70%-transparent yellow fill)
const LABEL_LEFT = 0.9; // -2.5v label sits left of the dot (when x >= -4)
const LABEL_DOWN = 0.8; // ... and below it when the dot is far-left (x < -4)
const LABEL_FAR_LEFT = -4; // the x below which the label moves under the dot
const LABEL_DOWN_BUFF = 0.5; // migrated -2.5v label sits 0.5 world below the correct tip
const HINT_LABEL_UP = 0.5; // decomposition labels float 0.5 above their segment midpoints
const V_LABEL_BUFF = 0.1; // v's label sits just above the input dot
const LATEX_V = '\\vec{v} = \\left[ \\begin{matrix} 2 \\\\ 1 \\end{matrix} \\right]';
const LATEX_SCALED = '-2.5 \\vec{v}';
const LATEX_MINUS_ONE = '-1\\vec{v}';
const LATEX_MINUS_HALF = '-0.5\\vec{v}';
/** -2.5v decomposed into -1v, -1v, -0.5v: three segments chaining the scale out. */
const HINT_SEGMENTS: readonly {
  readonly from: [number, number];
  readonly delta: [number, number];
  readonly latex: string;
  readonly labelNudgeX: number;
}[] = [
  { from: [0, 0], delta: [-2, -1], latex: LATEX_MINUS_ONE, labelNudgeX: 0 },
  { from: [-2, -1], delta: [-2, -1], latex: LATEX_MINUS_ONE, labelNudgeX: 0 },
  { from: [-4, -2], delta: [-1, -0.5], latex: LATEX_MINUS_HALF, labelNudgeX: -0.2 },
];

interface Input {
  vDot: Dot | null;
  vArrow: Arrow | null;
  hintCount: number; // yellow decomposition hint arrows (0 -> 3 on grade)
}

// The -2.5v label hugs the dot: LEFT normally, DOWN once the dot is far-left so the
// label doesn't run off into the negative-x edge.
const scaledLabelPoint = (dot: Point2): Vector3Tuple =>
  dot.x < LABEL_FAR_LEFT ? [dot.x, dot.y - LABEL_DOWN, 0] : [dot.x - LABEL_LEFT, dot.y, 0];

const createScaledVector = createDragTargetScene<Input>({
  question: 'scaled-vector',
  target: CORRECT,
  start: START,
  labelLatex: LATEX_SCALED,
  labelPoint: scaledLabelPoint,
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0], tip[1] - LABEL_DOWN_BUFF, 0],
  wrongFeedback: ['Not quite.', 'The green arrow shows the target vector.'],
  createExtra: () => ({ vDot: null, vArrow: null, hintCount: 0 }),

  decorate: async (ctx, { scene, plane, origin, dotRadius, isCurrent }) => {
    // The fixed input vector v from the origin, dotted at its tip.
    ctx.extra.vDot = new Dot({
      point: plane.c2p(V[0], V[1]),
      radius: dotRadius,
      color: PALETTE.yellow,
      fillOpacity: 1,
    });
    ctx.extra.vArrow = createArrow(origin, plane.c2p(V[0], V[1]), ARROW, PALETTE.yellow);

    const vLabel = await renderMathTex({
      latex: LATEX_V,
      color: PALETTE.yellow,
      fontSize: FONT.vector,
    });
    if (!isCurrent()) return;
    vLabel.nextTo(ctx.extra.vDot, UP, V_LABEL_BUFF);
    scene.add(ctx.extra.vDot, ctx.extra.vArrow, vLabel);
  },

  reveal: (ctx, { scene, plane }) => {
    scene.add(
      ...HINT_SEGMENTS.map((segment) =>
        createArrow(
          plane.c2p(segment.from[0], segment.from[1]),
          plane.c2p(segment.from[0] + segment.delta[0], segment.from[1] + segment.delta[1]),
          ARROW,
          PALETTE.yellow,
        ).setStrokeOpacity(HINT_OPACITY),
      ),
    );
    ctx.extra.hintCount = HINT_SEGMENTS.length;

    for (const segment of HINT_SEGMENTS) {
      const mid = plane.c2p(
        segment.from[0] + segment.delta[0] / 2,
        segment.from[1] + segment.delta[1] / 2,
      );
      void renderMathTex({
        latex: segment.latex,
        color: PALETTE.yellow,
        fontSize: FONT.component,
      }).then((label) => {
        label.setFillOpacity(HINT_LABEL_OPACITY);
        label.moveTo([mid[0] + segment.labelNudgeX, mid[1] + HINT_LABEL_UP, 0]);
        ctx.scene?.add(label);
        ctx.scene?.render();
      });
    }
  },

  resetExtra: (extra) => {
    extra.vDot = extra.vArrow = null;
    extra.hintCount = 0;
  },

  probes: (ctx: DragTargetCtx<Input>) => ({
    inputGridVectors: () =>
      ctx.extra.vArrow && ctx.plane
        ? { v: ctx.plane.pointToCoords([...ctx.extra.vArrow.getEnd()]) }
        : null,
    inputVectorColors: () => (ctx.extra.vArrow ? { v: String(colorOf(ctx.extra.vArrow)) } : null),
    hintArrowCount: () => ctx.extra.hintCount,
  }),
});

/** The ScaledVector question, addressable by the shell/catalog. */
export const scaledVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-1/scaled-vector',
  title: 'Drag the scaled vector to the correct position',
  // Prose content the host renders (markdown; the explanation is a typed video).
  prompt: 'Drag the blue vector $-2.5 \\vec{v}$ into the correct position',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?start=414&end=489',
    label: 'The video will begin at the section relevant to the answer:',
  },
  mount: createScaledVector,
});
