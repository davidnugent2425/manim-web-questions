// AddVectors — "drag the blue sum vector to the correct position". Two fixed input
// vectors v̂ and ŵ are drawn; the user places the sum dot where v̂+ŵ lands. The draggable
// answer, the grading, and the reveal choreography come from the shared drag-target
// scene; what is left here is this question's parameters, its two inputs, and the faded
// parallelogram hints.
import { Arrow, type MathTex, type Vector3Tuple } from 'manim-web';
import { ARROW, FONT, PALETTE } from '@/lib/theme';
import { createArrow } from '@/lib/arrow';
import { renderMathTex } from '@/lib/mathtex';
import { defineQuestion } from '@/lib/question';
import { createDragTargetScene, type DragTargetCtx } from '@/lib/drag-target-scene';
import { colorOf } from '@/lib/vector-probes';

// --- Per-question parameters (mirror the original scene) ---
const V: [number, number] = [3, 1]; // v̂, yellow
const W: [number, number] = [2, -3]; // ŵ, purple
/** The correct sum is computed from the two inputs so the target cannot drift from them. */
const CORRECT: [number, number] = [V[0] + W[0], V[1] + W[1]]; // (5,-2)
const START: [number, number] = [0, 2]; // intentionally incorrect starting point
const HINT_OPACITY = 0.3; // faded parallelogram guides (a 70%-transparent fill)
const LABEL_DOWN_BUFF = 0.5; // sum label sits 0.5 world below the correct tip on grade
const SUM_LABEL_UP = 0.6; // world-units the sum label's center floats above the dot center
const LATEX_V = '\\hat{v}';
const LATEX_W = '\\hat{w}';
const LATEX_SUM = '\\hat{v} + \\hat{w}';
// Label anchors (world units) relative to each fixed input tip: v̂ up-left of its tip
// (≈ UL*0.5), ŵ just left of its tip (≈ LEFT*0.8), mirroring the reference placement.
const V_LABEL_OFFSET: [number, number] = [-0.6, 0.6];
const W_LABEL_OFFSET: [number, number] = [-0.9, -0.1];
/** Plus one: a wrong answer recolours the user's sum (RED_C), as in the reference. */
const WRONG_FEEDBACK = ['Not quite.', 'The green arrow shows v̂ + ŵ.'];

interface Inputs {
  vArrow: Arrow | null;
  wArrow: Arrow | null;
  hintCount: number; // parallelogram hint arrows currently drawn (0 -> 2 on grade)
}

const createAddVectors = createDragTargetScene<Inputs>({
  question: 'add-vectors',
  target: CORRECT,
  start: START,
  labelLatex: LATEX_SUM,
  labelPoint: (dot): Vector3Tuple => [dot.x, dot.y + SUM_LABEL_UP, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0], tip[1] - LABEL_DOWN_BUFF, 0],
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

  reveal: (ctx, { scene, plane, correctTip }) => {
    // The two faded parallelogram hint arrows: ŵ translated to the v̂ tip (purple), and v̂
    // translated to the ŵ tip (yellow).
    scene.add(
      createArrow(plane.c2p(V[0], V[1]), correctTip, ARROW, PALETTE.purple).setStrokeOpacity(
        HINT_OPACITY,
      ),
      createArrow(plane.c2p(W[0], W[1]), correctTip, ARROW, PALETTE.yellow).setStrokeOpacity(
        HINT_OPACITY,
      ),
    );
    ctx.extra.hintCount = 2;
  },

  resetExtra: (extra) => {
    extra.vArrow = extra.wArrow = null;
    extra.hintCount = 0;
  },

  probes: (ctx: DragTargetCtx<Inputs>) => ({
    inputVectorEnds: () =>
      ctx.extra.vArrow && ctx.extra.wArrow
        ? {
            v: { x: ctx.extra.vArrow.getEnd()[0], y: ctx.extra.vArrow.getEnd()[1] },
            w: { x: ctx.extra.wArrow.getEnd()[0], y: ctx.extra.wArrow.getEnd()[1] },
          }
        : null,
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

/** The AddVectors question, addressable by the shell/catalog. */
export const addVectors = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-1/add-vectors',
  title: 'Drag the sum vector to the correct position',
  // Prose content the host renders (markdown; the explanation is a typed video).
  prompt: 'Drag the blue sum vector to the correct position',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?start=287&end=311',
    label: 'The video will begin at the section relevant to the answer:',
  },
  mount: createAddVectors,
});
