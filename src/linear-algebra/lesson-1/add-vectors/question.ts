// AddVectors — "drag the blue sum vector to the correct position". Two fixed input
// vectors v̂ and ŵ are drawn; the user places the sum dot where v̂+ŵ lands. Composed
// ENTIRELY from the shared kit: scene-local logic is limited to per-question parameters
// (the two inputs, the target, layout) and the mount lifecycle supplied to the shared
// scene factory; every reusable behaviour (plane, labels, snapping, arrow-follower,
// grading, state) lives in src/lib/.
import {
  Arrow,
  Dot,
  MathTex,
  makeDraggable,
  type Draggable,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { ARROW, FONT, PALETTE } from '@/lib/theme';
import { addGrabForgiveness } from '@/lib/grab';
import { createArrow, retargetArrow } from '@/lib/arrow';
import { renderMathTex } from '@/lib/mathtex';
import { snapPoint } from '@/lib/snapping';
import { withinMargin } from '@/lib/grade';
import { defineQuestion, type GradeResult } from '@/lib/question';
import { createInteractiveScene, type SceneCtx } from '@/lib/interactive-scene';
import { colorOf, vectorProbes } from '@/lib/vector-probes';
import { createVectorPlaneScene } from '@/lib/plane-scene';

// --- Per-question parameters (mirror the original scene) ---
const V: [number, number] = [3, 1]; // v̂, yellow
const W: [number, number] = [2, -3]; // ŵ, purple
/** The correct sum is computed from the two inputs so the target cannot drift from them. */
const CORRECT: [number, number] = [V[0] + W[0], V[1] + W[1]]; // (5,-2)
const START: [number, number] = [0, 2]; // intentionally incorrect starting point
const GRID = 0.5; // snap grid step
const MARGIN = 0.37; // tolerance in grid units (a 0.17 dot-radius tolerance + 0.2 slack)
const RANGE = 6; // clamp the dot to ±RANGE
const DOT_MARGIN = 0.17; // dot sized to the on-screen width of 0.17 grid units
const DRAG_FORGIVENESS = 0.5; // grab within 0.5 world units of the dot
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

interface AddVectorsCtx extends SceneCtx {
  scene: Scene | null;
  dragger: Draggable | null;
  plane: NumberPlane | null;
  sumDot: Dot | null;
  sumArrow: Arrow | null;
  sumLabel: MathTex | null;
  vArrow: Arrow | null;
  wArrow: Arrow | null;
  hintCount: number; // number of parallelogram hint arrows currently drawn (0 → 2 on grade)
  /** False after a correct answer removes the user's sum dot + arrow. */
  sumVisible: boolean;
}

const sumEnd = (ctx: AddVectorsCtx): Vector3Tuple => {
  const p = ctx.sumDot?.position;
  return p ? [p.x, p.y, 0] : [0, 0, 0];
};

const createAddVectors = createInteractiveScene<AddVectorsCtx>({
  createCtx: () => ({
    scene: null,
    dragger: null,
    plane: null,
    sumDot: null,
    sumArrow: null,
    sumLabel: null,
    vArrow: null,
    wArrow: null,
    hintCount: 0,
    sumVisible: true,
  }),

  build: async (ctx, container, epoch) => {
    const token = epoch.begin();
    const setup = await createVectorPlaneScene(container, epoch, token);
    if (!setup) return; // superseded by a newer reset/dispose/switch
    const { scene, plane, origin } = setup;
    ctx.scene = scene;
    ctx.plane = plane;

    // The two fixed input vectors from the origin (drawn before the interactive sum so
    // the user's answer stays on top).
    ctx.vArrow = createArrow(origin, plane.c2p(V[0], V[1]), ARROW, PALETTE.yellow);
    ctx.wArrow = createArrow(origin, plane.c2p(W[0], W[1]), ARROW, PALETTE.purple);

    // Their labels (rendered async via MathJax), anchored off each tip.
    const vLabel = await renderMathTex({
      latex: LATEX_V,
      color: PALETTE.yellow,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    const vTip = plane.c2p(V[0], V[1]);
    vLabel.moveTo([vTip[0] + V_LABEL_OFFSET[0], vTip[1] + V_LABEL_OFFSET[1], 0]);
    const wLabel = await renderMathTex({
      latex: LATEX_W,
      color: PALETTE.purple,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    const wTip = plane.c2p(W[0], W[1]);
    wLabel.moveTo([wTip[0] + W_LABEL_OFFSET[0], wTip[1] + W_LABEL_OFFSET[1], 0]);

    // The draggable sum vector: a blue dot with a wider invisible grab area.
    const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
    ctx.sumDot = new Dot({
      point: plane.c2p(START[0], START[1]),
      radius: dotRadius,
      color: PALETTE.vector,
      fillOpacity: 1,
    });
    addGrabForgiveness(ctx.sumDot, dotRadius, DRAG_FORGIVENESS);

    ctx.sumArrow = createArrow(origin, sumEnd(ctx));
    ctx.sumLabel = await renderMathTex({
      latex: LATEX_SUM,
      color: PALETTE.vector,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    // Anchor by world offset from the dot's CENTER (not nextTo): the dot carries an
    // invisible drag-forgiveness circle, so nextTo's bounding-box math would float the
    // label ~0.67 world-units too high and ignore the buffer. A direct offset responds
    // 1:1 to SUM_LABEL_UP.
    ctx.sumLabel.moveTo([ctx.sumDot.position.x, ctx.sumDot.position.y + SUM_LABEL_UP, 0]);

    // No implicit render loop in a static scene: rebuild the arrow + label to track the
    // dot inside onDrag/onDragEnd. putStartAndEndOn (NOT become) so the arrowhead moves.
    const track = (): void => {
      retargetArrow(ctx.sumArrow!, origin, sumEnd(ctx));
      ctx.sumLabel!.moveTo([ctx.sumDot!.position.x, ctx.sumDot!.position.y + SUM_LABEL_UP, 0]);
    };

    scene.add(ctx.vArrow, vLabel, ctx.wArrow, wLabel, ctx.sumDot, ctx.sumArrow, ctx.sumLabel);
    scene.render();

    ctx.dragger = makeDraggable(ctx.sumDot, scene, {
      constrainX: [-RANGE, RANGE],
      constrainY: [-RANGE, RANGE],
      onDrag: (): void => {
        track();
      },
      onDragEnd: (): void => {
        const [gx, gy] = plane.pointToCoords(sumEnd(ctx));
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        ctx.sumDot!.moveTo(plane.c2p(sx, sy));
        track();
        scene.render();
      },
    });
  },

  grade: (ctx): GradeResult => {
    if (!ctx.scene || !ctx.plane || !ctx.sumDot || !ctx.sumArrow || !ctx.sumLabel) {
      // Scene still building (async, e.g. the instant after reset/mount) — fail safe
      // instead of dereferencing a not-yet-built draggable.
      return { ok: false, feedback: ['Loading — check again in a moment.'] };
    }
    const { plane, sumDot, sumArrow, sumLabel } = ctx;

    const [gx, gy] = plane.pointToCoords(sumEnd(ctx));
    const ok = withinMargin({ x: gx, y: gy }, { x: CORRECT[0], y: CORRECT[1] }, MARGIN);

    // Stop interaction and lock the sum vector in place.
    ctx.dragger?.disable();

    // On a correct answer the user's vector is consumed: remove their sum dot + arrow
    // so only the green answer arrow and parallelogram hints remain (faithful to the
    // reference). On a wrong answer it stays where they dropped it, recolored red.
    if (ok) {
      ctx.sumVisible = false;
      ctx.scene.remove(sumDot, sumArrow);
    } else {
      sumDot.setColor(PALETTE.wrong);
      sumArrow.setColor(PALETTE.wrong);
    }

    // The correct (green) answer arrow, plus the two faded parallelogram hint arrows:
    // ŵ translated to the v̂ tip (purple), and v̂ translated to the ŵ tip (yellow).
    const cEnd = plane.c2p(CORRECT[0], CORRECT[1]);
    ctx.scene.add(createArrow(plane.c2p(0, 0), cEnd, ARROW, PALETTE.correct));
    ctx.scene.add(
      createArrow(plane.c2p(V[0], V[1]), cEnd, ARROW, PALETTE.purple).setStrokeOpacity(
        HINT_OPACITY,
      ),
      createArrow(plane.c2p(W[0], W[1]), cEnd, ARROW, PALETTE.yellow).setStrokeOpacity(
        HINT_OPACITY,
      ),
    );
    ctx.hintCount = 2;

    // The sum label ALWAYS migrates to the green answer arrow and turns green — even on
    // a wrong answer, where the user's own red vector still sits where they dropped.
    sumLabel.setColor(PALETTE.correct);
    sumLabel.moveTo([cEnd[0], cEnd[1] - LABEL_DOWN_BUFF, 0]);

    ctx.scene.render();

    return {
      ok,
      correct: [...CORRECT],
      feedback: ok ? ['Correct!'] : WRONG_FEEDBACK,
    };
  },

  teardown: (ctx) => {
    ctx.plane = null;
    ctx.sumDot = ctx.sumArrow = ctx.sumLabel = null;
    ctx.vArrow = ctx.wArrow = null;
    ctx.hintCount = 0;
    ctx.sumVisible = true;
  },

  devHook: (ctx) => ({
    question: 'add-vectors',
    ...vectorProbes(() => ({
      plane: ctx.plane,
      scene: ctx.scene,
      dot: ctx.sumDot,
      arrow: ctx.sumArrow,
      label: ctx.sumLabel,
      correctEnd: () => (ctx.plane ? ctx.plane.c2p(CORRECT[0], CORRECT[1]) : null),
    })),
    sumVisible: () => ctx.sumVisible,
    // add-vectors-specific probes.
    inputVectorEnds: () =>
      ctx.vArrow && ctx.wArrow
        ? {
            v: { x: ctx.vArrow.getEnd()[0], y: ctx.vArrow.getEnd()[1] },
            w: { x: ctx.wArrow.getEnd()[0], y: ctx.wArrow.getEnd()[1] },
          }
        : null,
    inputGridVectors: () =>
      ctx.vArrow && ctx.wArrow && ctx.plane
        ? ({
            v: ctx.plane.pointToCoords([...ctx.vArrow.getEnd()]),
            w: ctx.plane.pointToCoords([...ctx.wArrow.getEnd()]),
          } as { v: [number, number]; w: [number, number] })
        : null,
    inputVectorColors: () =>
      ctx.vArrow && ctx.wArrow
        ? {
            v: String(colorOf(ctx.vArrow)),
            w: String(colorOf(ctx.wArrow)),
          }
        : null,
    hintArrowCount: () => ctx.hintCount,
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
