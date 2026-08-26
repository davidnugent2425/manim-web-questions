// DragVector — "drag the blue dot to match its vector label". The scene is composed
// ENTIRELY from the shared kit: scene-local logic is limited to per-question parameters
// and the mount lifecycle supplied to the shared scene factory; every reusable behaviour
// (plane, labels, snapping, arrow, grading, state) lives in src/lib/.
import {
  Arrow,
  DashedLine,
  Dot,
  MathTex,
  makeDraggable,
  DOWN,
  LEFT,
  type Draggable,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { FONT, PALETTE } from '@/lib/theme';
import { addGrabForgiveness } from '@/lib/grab';
import { createArrow, retargetArrow } from '@/lib/arrow';
import { renderMathTex } from '@/lib/mathtex';
import { snapPoint } from '@/lib/snapping';
import { withinMargin } from '@/lib/grade';
import { defineQuestion, type GradeResult } from '@/lib/question';
import { createInteractiveScene, type SceneCtx } from '@/lib/interactive-scene';
import { vectorProbes } from '@/lib/vector-probes';
import { createVectorPlaneScene } from '@/lib/plane-scene';

// --- Per-question parameters (mirror the original scene) ---
const CORRECT = [-3, -3] as const; // target vector (grid units)
const GRID = 0.5; // snap grid step
const MARGIN = 0.3; // tolerance in grid units
const RANGE = 6; // clamp the dot to ±RANGE
const START = [-1, 1] as const; // starting (incorrect) position
const DOT_MARGIN = 0.17; // dot sized to the on-screen width of 0.17 grid units
const DRAG_FORGIVENESS = 0.5; // grab within 0.5 world units of the dot
const LABEL_OFFSET_X = 1.0; // label offset from the correct arrow tip (x-left)
const LABEL_OFFSET_Y = 0.5; // ... (y-up)
// Floating-label center, world-units relative to the dot's CENTER (not nextTo: the dot
// carries an invisible drag-forgiveness circle, so nextTo floats the label too far up-
// left). A direct offset responds 1:1 to these constants. Sized to clear the visible
// dot (radius 0.184) by a margin given the 2-row matrix glyph (≈1.25 world tall): the
// dot's forgiving hit circle is intentionally ignored — only the visible dot matters.
const VECTOR_LABEL_OFFSET_X = -0.8;
const VECTOR_LABEL_OFFSET_Y = 1.0;
const COMP_BUFF = 0.25; // clearance between a component label and its dashed guide
const PROMPT_MATRIX = '\\left[ \\begin{matrix} -3 \\\\ -3 \\end{matrix} \\right]';

interface DragVectorCtx extends SceneCtx {
  scene: Scene | null;
  dragger: Draggable | null;
  plane: NumberPlane | null;
  dot: Dot | null;
  arrow: Arrow | null;
  vectorLabel: MathTex | null;
  /** False after a correct answer removes the user's dot + arrow. */
  vectorVisible: boolean;
}

const dotEnd = (ctx: DragVectorCtx): Vector3Tuple => {
  const p = ctx.dot?.position;
  return p ? [p.x, p.y, 0] : [0, 0, 0];
};

const createDragVector = createInteractiveScene<DragVectorCtx>({
  createCtx: () => ({
    scene: null,
    dragger: null,
    plane: null,
    dot: null,
    arrow: null,
    vectorLabel: null,
    vectorVisible: true,
  }),

  build: async (ctx, container, epoch) => {
    const token = epoch.begin();
    const setup = await createVectorPlaneScene(container, epoch, token);
    if (!setup) return; // superseded by a newer reset/dispose/switch
    const { scene, plane, origin } = setup;
    ctx.scene = scene;
    ctx.plane = plane;

    // The draggable vector: a blue dot with a wider invisible grab area.
    const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
    ctx.dot = new Dot({
      point: plane.c2p(START[0], START[1]),
      radius: dotRadius,
      color: PALETTE.vector,
      fillOpacity: 1,
    });
    addGrabForgiveness(ctx.dot, dotRadius, DRAG_FORGIVENESS);

    ctx.arrow = createArrow(origin, dotEnd(ctx));

    ctx.vectorLabel = await renderMathTex({
      latex: PROMPT_MATRIX,
      color: PALETTE.vector,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    ctx.vectorLabel.moveTo([
      ctx.dot.position.x + VECTOR_LABEL_OFFSET_X,
      ctx.dot.position.y + VECTOR_LABEL_OFFSET_Y,
      0,
    ]);

    // No implicit render loop in a static scene: rebuild the arrow + label to track the
    // dot inside onDrag/onDragEnd. putStartAndEndOn (NOT become) so the arrowhead moves.
    const track = (): void => {
      retargetArrow(ctx.arrow!, origin, dotEnd(ctx));
      ctx.vectorLabel!.moveTo([
        ctx.dot!.position.x + VECTOR_LABEL_OFFSET_X,
        ctx.dot!.position.y + VECTOR_LABEL_OFFSET_Y,
        0,
      ]);
    };

    scene.add(ctx.dot, ctx.arrow, ctx.vectorLabel);
    scene.render();

    ctx.dragger = makeDraggable(ctx.dot, scene, {
      constrainX: [-RANGE, RANGE],
      constrainY: [-RANGE, RANGE],
      onDrag: (): void => {
        track();
      },
      onDragEnd: (): void => {
        const [gx, gy] = plane.pointToCoords(dotEnd(ctx));
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        ctx.dot!.moveTo(plane.c2p(sx, sy));
        track();
        scene.render();
      },
    });
  },

  grade: (ctx): GradeResult => {
    if (!ctx.scene || !ctx.plane || !ctx.dot || !ctx.arrow || !ctx.vectorLabel) {
      // Scene still building (async, e.g. the instant after reset/mount) — fail safe
      // instead of dereferencing a not-yet-built draggable.
      return { ok: false, feedback: ['Loading — check again in a moment.'] };
    }
    const { plane, dot, arrow, vectorLabel } = ctx;

    const [gx, gy] = plane.pointToCoords(dotEnd(ctx));
    const ok = withinMargin({ x: gx, y: gy }, { x: CORRECT[0], y: CORRECT[1] }, MARGIN);

    // Stop interaction and lock the vector in place.
    ctx.dragger?.disable();

    // On a correct answer the user's vector is consumed: remove their dot + arrow so
    // only the green answer arrow and dashed guides remain (faithful to the reference).
    // On a wrong answer it stays where they dropped it, recolored red.
    if (ok) {
      ctx.vectorVisible = false;
      ctx.scene!.remove(dot, arrow);
    } else {
      dot.setColor(PALETTE.wrong);
      arrow.setColor(PALETTE.wrong);
    }

    // The correct-vector overlay + green dashed component guides.
    const cEnd = plane.c2p(CORRECT[0], CORRECT[1]);
    const correctArrow = createArrow(plane.c2p(0, 0), cEnd).setColor(PALETTE.correct);
    const dashX = new DashedLine({
      start: plane.c2p(0, 0),
      end: plane.c2p(CORRECT[0], 0),
    }).setColor(PALETTE.correct);
    const dashY = new DashedLine({
      start: plane.c2p(CORRECT[0], 0),
      end: cEnd,
    }).setColor(PALETTE.correct);
    ctx.scene!.add(correctArrow, dashX, dashY);

    // Component labels beside the guides (rendered async, popped in shortly).
    void renderMathTex({
      latex: String(CORRECT[0]),
      color: PALETTE.correct,
      fontSize: FONT.component,
    }).then((label) => {
      label.nextTo(dashX, DOWN, COMP_BUFF);
      ctx.scene!.add(label);
      ctx.scene!.render();
    });
    void renderMathTex({
      latex: String(CORRECT[1]),
      color: PALETTE.correct,
      fontSize: FONT.component,
    }).then((label) => {
      label.nextTo(dashY, LEFT, COMP_BUFF);
      ctx.scene!.add(label);
      ctx.scene!.render();
    });

    // The label ALWAYS migrates to the correct (green) arrow and turns green — even on
    // a wrong answer, where the user's own red arrow+dash still sit where they dropped.
    vectorLabel.setColor(PALETTE.correct);
    vectorLabel.moveTo([cEnd[0] - LABEL_OFFSET_X, cEnd[1] + LABEL_OFFSET_Y, 0]);

    ctx.scene!.render();

    return {
      ok,
      correct: [...CORRECT],
      feedback: ok ? ['Correct!'] : ['Not quite.', 'The green arrow shows the target vector.'],
    };
  },

  teardown: (ctx) => {
    ctx.plane = null;
    ctx.dot = ctx.arrow = ctx.vectorLabel = null;
    ctx.vectorVisible = true;
  },

  devHook: (ctx) => ({
    question: 'drag-vector',
    ...vectorProbes(() => ({
      plane: ctx.plane,
      scene: ctx.scene,
      dot: ctx.dot,
      arrow: ctx.arrow,
      label: ctx.vectorLabel,
      correctEnd: () => (ctx.plane ? ctx.plane.c2p(CORRECT[0], CORRECT[1]) : null),
    })),
    layoutInfo: () => {
      // Measurement aid: label box (world units) + visible dot radius so tests can
      // assert the floating label clears the dot. World units (grid ≈ frame/8).
      const l = ctx.vectorLabel;
      const d = ctx.dot;
      if (!l || !d) return null;
      const c = l.getCenter();
      return {
        labelCenter: { x: c[0], y: c[1] },
        labelHalfW: l.getWidth() / 2,
        labelHalfH: l.getHeight() / 2,
        dotRadius: d.getRadius(),
      };
    },
    vectorVisible: () => ctx.vectorVisible,
  }),
});

/** The DragVector question, addressable by the shell/catalog. */
export const dragVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-1/drag-vector',
  title: 'Drag the vector to its label',
  // The prose the host renders. Moved out of the shell hardcode and out of the canvas
  // under the content-as-data model: the host renders `prompt` (markdown + LaTeX); the
  // scene keeps only its intrinsic in-canvas vector label, not duplicate prose.
  prompt: 'Drag the vector into the correct position to match its label',
  mount: createDragVector,
});
