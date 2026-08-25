// DragVector — "drag the blue dot to match its vector label". The scene is composed
// ENTIRELY from the shared kit: scene-local logic is limited to per-question
// parameters and the mount lifecycle; every reusable behaviour (plane, labels,
// snapping, arrow, grading, state) lives in src/lib/.
import {
  Arrow,
  DashedLine,
  Dot,
  MathTex,
  NumberPlane,
  Scene,
  makeDraggable,
  DOWN,
  LEFT,
  type Draggable,
  type Vector3Tuple,
} from 'manim-web';
import { FONT, PALETTE } from '@/lib/theme';
import { createAxisLabels, createNumberPlane, integerRange } from '@/lib/plane';
import { addGrabForgiveness } from '@/lib/grab';
import { createArrow, retargetArrow } from '@/lib/arrow';
import { renderMathTex } from '@/lib/mathtex';
import { snapPoint } from '@/lib/snapping';
import { sceneWorldToScreen } from '@/lib/coords';
import { createBuildEpoch } from '@/lib/epoch';
import { withinMargin } from '@/lib/grade';
import { defineQuestion, type GradeResult, type SceneApi, type SceneState } from '@/lib/question';
import { createStateMachine } from '@/lib/state';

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
const SCENE_WIDTH = 700; // manim-web canvas size (px)
const SCENE_HEIGHT = 440;
const FRAME_HEIGHT = 8; // camera frame in world units; width follows the canvas aspect
const PROMPT_MATRIX = '\\left[ \\begin{matrix} -3 \\\\ -3 \\end{matrix} \\right]';

interface DragVectorCtx {
  scene: Scene | null;
  dragger: Draggable | null;
  plane: NumberPlane | null;
  dot: Dot | null;
  arrow: Arrow | null;
  vectorLabel: MathTex | null;
  /** False after a correct answer removes the user's dot + arrow. */
  vectorVisible: boolean;
}

const createDragVector = (container: HTMLElement): SceneApi => {
  // Instance-scoped build token: an async build() interrupted by reset()/dispose()/a
  // shell switch must stop mutating instead of dereferencing the now-null scene after
  // an awaited render. Per-mount so two live mounts never supersede each other.
  const epoch = createBuildEpoch();
  const state = createStateMachine<SceneState>({ kind: 'idle' });
  const ctx: DragVectorCtx = {
    scene: null,
    dragger: null,
    plane: null,
    dot: null,
    arrow: null,
    vectorLabel: null,
    vectorVisible: true,
  };

  const dotEnd = (): Vector3Tuple => {
    const p = ctx.dot?.position;
    return p ? [p.x, p.y, 0] : [0, 0, 0];
  };

  // Rebuild the scene from scratch into the same container. Kept as a fresh build so
  // reset() yields an un-graded, fully interactive scene WITHOUT reloading the page.
  const build = async (): Promise<void> => {
    const token = epoch.begin();
    ctx.scene = new Scene(container, {
      width: SCENE_WIDTH,
      height: SCENE_HEIGHT,
      backgroundColor: '#000000',
    });
    // Pin the camera frame (rather than the library default 14×8) so the number plane
    // (xLength 13, yLength 8.4 overrun) is clipped edge-to-edge with no letterbox margins.
    ctx.scene.camera.frameHeight = FRAME_HEIGHT;
    ctx.scene.camera.frameWidth = FRAME_HEIGHT * (SCENE_WIDTH / SCENE_HEIGHT);
    const plane = createNumberPlane({
      xRange: [-6, 6, 1],
      yRange: [-3.5, 3.5, 1],
      xLength: 13,
      yLength: 8.4,
    });
    ctx.plane = plane;

    const axisLabels = await createAxisLabels(plane, integerRange(-6, 6), integerRange(-3, 3));
    if (!epoch.isCurrent(token)) return; // superseded by a newer reset/dispose/switch
    ctx.scene.add(plane, ...axisLabels);

    // The draggable vector: a blue dot with a wider invisible grab area.
    const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
    ctx.dot = new Dot({
      point: plane.c2p(START[0], START[1]),
      radius: dotRadius,
      color: PALETTE.vector,
      fillOpacity: 1,
    });
    addGrabForgiveness(ctx.dot, dotRadius, DRAG_FORGIVENESS);

    ctx.arrow = createArrow(plane.c2p(0, 0), dotEnd());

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
      retargetArrow(ctx.arrow!, plane.c2p(0, 0), dotEnd());
      ctx.vectorLabel!.moveTo([
        ctx.dot!.position.x + VECTOR_LABEL_OFFSET_X,
        ctx.dot!.position.y + VECTOR_LABEL_OFFSET_Y,
        0,
      ]);
    };

    ctx.scene.add(ctx.dot, ctx.arrow, ctx.vectorLabel);
    ctx.scene.render();

    ctx.dragger = makeDraggable(ctx.dot, ctx.scene, {
      constrainX: [-RANGE, RANGE],
      constrainY: [-RANGE, RANGE],
      onDrag: (): void => {
        track();
      },
      onDragEnd: (): void => {
        const [gx, gy] = plane.pointToCoords(dotEnd());
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        ctx.dot!.moveTo(plane.c2p(sx, sy));
        track();
        ctx.scene!.render();
      },
    });
  };

  const teardown = (): void => {
    epoch.supersede(); // supersede any in-flight async build before nulling ctx
    ctx.dragger?.dispose();
    ctx.scene?.dispose();
    ctx.scene = ctx.dragger = ctx.plane = ctx.dot = ctx.arrow = ctx.vectorLabel = null;
    ctx.vectorVisible = true;
    container.replaceChildren();
  };

  const grade = (): GradeResult => {
    if (!ctx.scene || !ctx.plane || !ctx.dot || !ctx.arrow || !ctx.vectorLabel) {
      // Scene still building (async, e.g. the instant after reset/mount) — fail safe
      // instead of dereferencing a not-yet-built draggable.
      return { ok: false, feedback: ['Loading — check again in a moment.'] };
    }
    const plane = ctx.plane;
    const dot = ctx.dot;
    const arrow = ctx.arrow;
    const vectorLabel = ctx.vectorLabel;

    const [gx, gy] = plane.pointToCoords(dotEnd());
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
  };

  const api: SceneApi = {
    checkAnswer: (): GradeResult => {
      const result = grade();
      state.setState({ kind: 'graded', result });
      return result;
    },
    reset: (): void => {
      teardown();
      state.setState({ kind: 'idle' });
      void build();
    },
    dispose: (): void => {
      teardown();
    },
    getState: state.getState,
    onState: state.onState,
  };

  // Dev/test hook for browser e2e — stripped from production builds (import.meta.env.DEV).
  if (import.meta.env.DEV) {
    const w = window as unknown as Record<string, unknown>;
    const colorOf = (m: unknown): unknown => {
      const o = m as { getColor?: () => unknown; _color?: unknown };
      if (typeof o.getColor === 'function') return o.getColor();
      return o._color;
    };
    w.__test = {
      question: 'drag-vector',
      readGrid: () =>
        ctx.plane ? ctx.plane.pointToCoords([ctx.dot!.position.x, ctx.dot!.position.y, 0]) : null,
      gridToScreen: (gx: number, gy: number) => {
        const s = ctx.scene;
        const p = ctx.plane!;
        if (!s) return null;
        const [wx, wy] = p.c2p(gx, gy);
        return sceneWorldToScreen(s, wx, wy);
      },
      worldToScreen: (wx: number, wy: number) => {
        const s = ctx.scene;
        if (!s) return null;
        return sceneWorldToScreen(s, wx, wy);
      },
      dotPosition: () => (ctx.dot ? { x: ctx.dot.position.x, y: ctx.dot.position.y } : null),
      arrowTip: () => {
        const end = ctx.arrow?.getEnd();
        return end ? { x: end[0], y: end[1] } : null;
      },
      labelGlyphs: () => ctx.vectorLabel?.children.length,
      dotColor: () => (ctx.dot ? String(colorOf(ctx.dot)) : null),
      labelColor: () => (ctx.vectorLabel ? String(colorOf(ctx.vectorLabel)) : null),
      labelCenter: () => {
        const c = ctx.vectorLabel?.getCenter();
        return c ? { x: c[0], y: c[1] } : null;
      },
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
      correctVectorEnd: () => {
        const p = ctx.plane;
        return p ? p.c2p(CORRECT[0], CORRECT[1]) : null;
      },
      vectorVisible: () => ctx.vectorVisible,
    };
  }

  void build();
  return api;
};

/** The DragVector question, addressable by the shell/catalog. */
export const dragVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/chapter-1/drag-vector',
  title: 'Drag the vector to its label',
  // The prose the host renders. Moved out of the shell hardcode and out of the canvas
  // under the content-as-data model: the host renders `prompt` (markdown + LaTeX); the
  // scene keeps only its intrinsic in-canvas vector label, not duplicate prose.
  prompt: 'Drag the vector into the correct position to match its label',
  mount: createDragVector,
});
