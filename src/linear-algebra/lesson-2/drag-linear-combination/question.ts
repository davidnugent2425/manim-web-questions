// DragLinearCombination — "drag the linear combination vector -v - 2w to the correct
// position". Two fixed vectors v (yellow) and w (purple) are drawn; the user places the
// blue dot where -v - 2w lands. The draggable answer, the grading, and the reveal
// choreography all come from the shared drag-target scene; what is left here is this
// question's parameters and its own decoration (the two inputs, the faded chain).
import { Arrow, type MathTex, type Vector3Tuple } from 'manim-web';
import { ARROW, FONT, PALETTE } from '@/lib/theme';
import { createArrow } from '@/lib/arrow';
import { renderMathTex } from '@/lib/mathtex';
import { defineQuestion } from '@/lib/question';
import {
  HINT_LABEL_OPACITY,
  createDragTargetScene,
  type DragTargetCtx,
} from '@/lib/drag-target-scene';
import { colorOf } from '@/lib/vector-probes';

// --- Per-question parameters (mirror the original scene) ---
const V: [number, number] = [-2, -1]; // v, yellow
const W: [number, number] = [2, -1]; // w, purple
/** The combination is computed from the two inputs so the target cannot drift from them. */
const CORRECT: [number, number] = [-V[0] - 2 * W[0], -V[1] - 2 * W[1]]; // (-2,3)
/** The tip of -v, the first leg of the chain -v -> -v-w -> -v-2w. */
const MINUS_V: [number, number] = [-V[0], -V[1]]; // (2,1)
const MINUS_V_MINUS_W: [number, number] = [-V[0] - W[0], -V[1] - W[1]]; // (0,2)
const START: [number, number] = [0, 1.5]; // intentionally incorrect starting point
// Faded chain guides. The reference fades -v by 0.8 and each -w by 0.7 (transparency, so
// the opacities below), keeping -v the fainter of the two.
const MINUS_V_OPACITY = 0.2;
const MINUS_W_OPACITY = 0.3;
const LABEL_LEFT = 1.1; // the combination label sits left of the dot (world units)
const LATEX_V = '\\vec{v} = \\left[ \\begin{matrix} -2 \\\\ -1 \\end{matrix} \\right]';
const LATEX_W = '\\vec{w} = \\left[ \\begin{matrix} 2 \\\\ -1 \\end{matrix} \\right]';
const LATEX_COMBINATION = '-\\vec{v} - 2\\vec{w}';
const LATEX_MINUS_V = '-\\vec{v}';
const LATEX_MINUS_W = '-\\vec{w}';
// Label anchors (world units) relative to each fixed input tip: v's label below-left of
// its tip, w's label below its tip, mirroring the reference placement.
const V_LABEL_OFFSET: [number, number] = [-0.8, -0.9];
const W_LABEL_OFFSET: [number, number] = [0.4, -0.9];
/** Each chain leg: from, to, color, its label, and the label's fixed reference position. */
const CHAIN: readonly {
  readonly from: [number, number];
  readonly to: [number, number];
  readonly color: string;
  readonly opacity: number;
  readonly latex: string;
  readonly labelAt: [number, number];
}[] = [
  {
    from: [0, 0],
    to: MINUS_V,
    color: PALETTE.yellow,
    opacity: MINUS_V_OPACITY,
    latex: LATEX_MINUS_V,
    labelAt: [0.75, 0.75],
  },
  {
    from: MINUS_V,
    to: MINUS_V_MINUS_W,
    color: PALETTE.purple,
    opacity: MINUS_W_OPACITY,
    latex: LATEX_MINUS_W,
    labelAt: [1.25, 1.75],
  },
  {
    from: MINUS_V_MINUS_W,
    to: CORRECT,
    color: PALETTE.purple,
    opacity: MINUS_W_OPACITY,
    latex: LATEX_MINUS_W,
    labelAt: [-0.75, 2.75],
  },
];
const WRONG_FEEDBACK = ['Not quite.', 'The green arrow shows -v - 2w.'];

interface Inputs {
  vArrow: Arrow | null;
  wArrow: Arrow | null;
  hintCount: number; // faded chain hint arrows currently drawn (0 -> 3 on grade)
}

const createDragLinearCombination = createDragTargetScene<Inputs>({
  question: 'linear-combination',
  target: CORRECT,
  start: START,
  labelLatex: LATEX_COMBINATION,
  labelPoint: (dot): Vector3Tuple => [dot.x - LABEL_LEFT, dot.y, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0] - LABEL_LEFT, tip[1], 0],
  wrongFeedback: WRONG_FEEDBACK,
  createExtra: () => ({ vArrow: null, wArrow: null, hintCount: 0 }),

  decorate: async (ctx, { scene, plane, origin, isCurrent }) => {
    // The two fixed input vectors from the origin, with their labels (rendered async via
    // MathJax) anchored off each tip.
    ctx.extra.vArrow = createArrow(origin, plane.c2p(V[0], V[1]), ARROW, PALETTE.yellow);
    ctx.extra.wArrow = createArrow(origin, plane.c2p(W[0], W[1]), ARROW, PALETTE.purple);

    const label = async (
      latex: string,
      color: string,
      at: [number, number],
      offset: [number, number],
    ): Promise<MathTex | null> => {
      const tex = await renderMathTex({ latex, color, fontSize: FONT.vector });
      if (!isCurrent()) return null;
      const tip = plane.c2p(at[0], at[1]);
      tex.moveTo([tip[0] + offset[0], tip[1] + offset[1], 0]);
      return tex;
    };

    const vLabel = await label(LATEX_V, PALETTE.yellow, V, V_LABEL_OFFSET);
    const wLabel = await label(LATEX_W, PALETTE.purple, W, W_LABEL_OFFSET);
    if (!vLabel || !wLabel) return;
    scene.add(ctx.extra.vArrow, vLabel, ctx.extra.wArrow, wLabel);
  },

  reveal: (ctx, { scene, plane }) => {
    // The faded chain that builds the combination: -v (yellow) from the origin, then -w
    // (purple) twice, tip to tip, landing on -v - 2w.
    scene.add(
      ...CHAIN.map((leg) =>
        createArrow(
          plane.c2p(leg.from[0], leg.from[1]),
          plane.c2p(leg.to[0], leg.to[1]),
          ARROW,
          leg.color,
        ).setStrokeOpacity(leg.opacity),
      ),
    );
    ctx.extra.hintCount = CHAIN.length;

    for (const leg of CHAIN) {
      void renderMathTex({ latex: leg.latex, color: leg.color, fontSize: FONT.component }).then(
        (label) => {
          label.setFillOpacity(HINT_LABEL_OPACITY);
          label.moveTo(plane.c2p(leg.labelAt[0], leg.labelAt[1]));
          ctx.scene?.add(label);
          ctx.scene?.render();
        },
      );
    }
  },

  resetExtra: (extra) => {
    extra.vArrow = extra.wArrow = null;
    extra.hintCount = 0;
  },

  probes: (ctx: DragTargetCtx<Inputs>) => ({
    inputGridVectors: () =>
      ctx.extra.vArrow && ctx.extra.wArrow && ctx.plane
        ? ({
            v: ctx.plane.pointToCoords([...ctx.extra.vArrow.getEnd()]),
            w: ctx.plane.pointToCoords([...ctx.extra.wArrow.getEnd()]),
          } as { v: [number, number]; w: [number, number] })
        : null,
    inputVectorColors: () =>
      ctx.extra.vArrow && ctx.extra.wArrow
        ? { v: String(colorOf(ctx.extra.vArrow)), w: String(colorOf(ctx.extra.wArrow)) }
        : null,
    hintArrowCount: () => ctx.extra.hintCount,
  }),
});

/** The DragLinearCombination question, addressable by the shell/catalog. */
export const dragLinearCombination = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-2/drag-linear-combination',
  title: 'Drag the linear combination vector to the correct position',
  prompt: 'Drag the linear combination vector $-\\vec{v} - 2\\vec{w}$ to the correct position',
  mount: createDragLinearCombination,
});
