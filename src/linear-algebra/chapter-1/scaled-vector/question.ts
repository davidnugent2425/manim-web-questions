// ScaledVector — "drag the blue vector -2.5·v into the correct position". A fixed input
// v = (2,1) is drawn; the user places the blue dot where -2.5·v lands (-5,-2.5). Composed
// ENTIRELY from the shared kit: scene-local logic is limited to per-question parameters
// (v, the scale, the target, layout) and the mount lifecycle.
import {
  Arrow,
  Dot,
  MathTex,
  NumberPlane,
  Scene,
  makeDraggable,
  UP,
  type Draggable,
  type Vector3Tuple,
} from 'manim-web';
import { ARROW, FONT, PALETTE } from '@/lib/theme';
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
const V: [number, number] = [2, 1]; // v̂, yellow
const SCALE = -2.5;
const CORRECT: [number, number] = [V[0] * SCALE, V[1] * SCALE]; // (-5,-2.5)
const START: [number, number] = [-1, 2]; // intentionally incorrect starting point
const GRID = 0.5; // snap grid step
const MARGIN = 0.37; // tolerance in grid units (a 0.17 dot-radius tolerance + 0.2 slack)
const RANGE = 6; // clamp the dot to ±RANGE
const DOT_MARGIN = 0.17; // dot sized to the on-screen width of 0.17 grid units
const DRAG_FORGIVENESS = 0.5; // grab within 0.5 world units of the dot
const HINT_OPACITY = 0.3; // faded decomposition hints (a 70%-transparent yellow fill)
const HINT_LABEL_OPACITY = 0.7;
const LABEL_LEFT = 0.9; // -2.5v label sits left of the dot (when x >= -4)
const LABEL_DOWN = 0.8; // ... and below it when the dot is far-left (x < -4)
const LABEL_DOWN_BUFF = 0.5; // migrated -2.5v label sits 0.5 world below the correct tip
const HINT_LABEL_UP = 0.5; // decomposition labels float 0.5 above their segment midpoints
const SCENE_WIDTH = 700; // manim-web canvas size (px)
const SCENE_HEIGHT = 440;
const FRAME_HEIGHT = 8; // camera frame in world units; width follows the canvas aspect
const LATEX_V = '\\vec{v} = \\left[ \\begin{matrix} 2 \\\\ 1 \\end{matrix} \\right]';
const LATEX_SCALED = '-2.5 \\vec{v}';
const LATEX_MINUS_ONE = '-1\\vec{v}';
const LATEX_MINUS_HALF = '-0.5\\vec{v}';

interface ScaledVectorCtx {
  scene: Scene | null;
  dragger: Draggable | null;
  plane: NumberPlane | null;
  vDot: Dot | null;
  vArrow: Arrow | null;
  scaledDot: Dot | null;
  scaledArrow: Arrow | null;
  scaledLabel: MathTex | null;
  hintCount: number; // number of yellow decomposition hint arrows (0 -> 3 on grade)
  /** False after a correct answer removes the user's scaled dot + arrow. */
  scaledVisible: boolean;
}

const createScaledVector = (container: HTMLElement): SceneApi => {
  // Instance-scoped build token: an async build() interrupted by reset()/dispose()/a
  // shell switch must stop mutating instead of dereferencing the now-null scene after
  // an awaited render. Per-mount so two live mounts never supersede each other.
  const epoch = createBuildEpoch();
  const state = createStateMachine<SceneState>({ kind: 'idle' });
  const ctx: ScaledVectorCtx = {
    scene: null,
    dragger: null,
    plane: null,
    vDot: null,
    vArrow: null,
    scaledDot: null,
    scaledArrow: null,
    scaledLabel: null,
    hintCount: 0,
    scaledVisible: true,
  };

  const scaledEnd = (): Vector3Tuple => {
    const p = ctx.scaledDot?.position;
    return p ? [p.x, p.y, 0] : [0, 0, 0];
  };

  // The -2.5v label hugs the dot: LEFT normally, DOWN once the dot is far-left so the
  // label doesn't run off into the negative-x edge.
  const positionScaledLabel = (): void => {
    const d = ctx.scaledDot;
    const l = ctx.scaledLabel;
    if (!d || !l) return;
    l.moveTo(
      d.position.x < -4
        ? [d.position.x, d.position.y - LABEL_DOWN, 0]
        : [d.position.x - LABEL_LEFT, d.position.y, 0],
    );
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

    const origin = plane.c2p(0, 0);
    const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];

    // The fixed input vector v from the origin (drawn before the interactive scaled dot).
    ctx.vDot = new Dot({
      point: plane.c2p(V[0], V[1]),
      radius: dotRadius,
      color: PALETTE.yellow,
      fillOpacity: 1,
    });
    ctx.vArrow = createArrow(origin, plane.c2p(V[0], V[1]), ARROW, PALETTE.yellow);

    const vLabel = await renderMathTex({
      latex: LATEX_V,
      color: PALETTE.yellow,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    vLabel.nextTo(ctx.vDot, UP, 0.1);

    // The draggable -2.5v vector: a blue dot with a wider invisible grab area.
    ctx.scaledDot = new Dot({
      point: plane.c2p(START[0], START[1]),
      radius: dotRadius,
      color: PALETTE.vector,
      fillOpacity: 1,
    });
    addGrabForgiveness(ctx.scaledDot, dotRadius, DRAG_FORGIVENESS);

    ctx.scaledArrow = createArrow(origin, scaledEnd());
    ctx.scaledLabel = await renderMathTex({
      latex: LATEX_SCALED,
      color: PALETTE.vector,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    positionScaledLabel();

    ctx.scene.add(ctx.vDot, ctx.vArrow, vLabel, ctx.scaledDot, ctx.scaledArrow, ctx.scaledLabel);
    ctx.scene.render();

    // No implicit render loop in a static scene: rebuild the arrow + label to track the
    // dot inside onDrag/onDragEnd. putStartAndEndOn (NOT become) so the arrowhead moves.
    const track = (): void => {
      retargetArrow(ctx.scaledArrow!, origin, scaledEnd());
      positionScaledLabel();
    };

    ctx.dragger = makeDraggable(ctx.scaledDot, ctx.scene, {
      constrainX: [-RANGE, RANGE],
      constrainY: [-RANGE, RANGE],
      onDrag: (): void => {
        track();
      },
      onDragEnd: (): void => {
        const [gx, gy] = plane.pointToCoords(scaledEnd());
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        ctx.scaledDot!.moveTo(plane.c2p(sx, sy));
        track();
        ctx.scene!.render();
      },
    });
  };

  const teardown = (): void => {
    epoch.supersede(); // supersede any in-flight async build before nulling ctx
    ctx.dragger?.dispose();
    ctx.scene?.dispose();
    ctx.scene = ctx.dragger = ctx.plane = ctx.vDot = ctx.vArrow = null;
    ctx.scaledDot = ctx.scaledArrow = ctx.scaledLabel = null;
    ctx.hintCount = 0;
    ctx.scaledVisible = true;
    container.replaceChildren();
  };

  const grade = (): GradeResult => {
    if (!ctx.scene || !ctx.plane || !ctx.scaledDot || !ctx.scaledArrow || !ctx.scaledLabel) {
      // Scene still building (async, e.g. the instant after reset/mount) — fail safe
      // instead of dereferencing a not-yet-built draggable.
      return { ok: false, feedback: ['Loading — check again in a moment.'] };
    }
    const plane = ctx.plane;

    const [gx, gy] = plane.pointToCoords(scaledEnd());
    const ok = withinMargin({ x: gx, y: gy }, { x: CORRECT[0], y: CORRECT[1] }, MARGIN);

    // Stop interaction and lock the scaled vector in place.
    ctx.dragger?.disable();

    // On a correct answer the user's scaled vector is consumed; otherwise it stays where
    // dropped, recolored red.
    const origin = plane.c2p(0, 0);
    if (ok) {
      ctx.scaledVisible = false;
      ctx.scene.remove(ctx.scaledDot, ctx.scaledArrow);
    } else {
      ctx.scaledDot.setColor(PALETTE.wrong);
      ctx.scaledArrow.setColor(PALETTE.wrong);
    }

    // Decompose -2.5v into -1v, -1v, -0.5v and draw the faded yellow hint arrows: three
    // segments (0,0)->(-2,-1)->(-4,-2)->(-5,-2.5) chaining the scale out.
    const segmentStarts: Array<[number, number]> = [
      [0, 0],
      [-2, -1],
      [-4, -2],
    ];
    const hintLabels = [LATEX_MINUS_ONE, LATEX_MINUS_ONE, LATEX_MINUS_HALF];
    ctx.scene.add(
      ...segmentStarts.map(([sx, sy], i) =>
        createArrow(
          plane.c2p(sx, sy),
          plane.c2p(sx + (i < 2 ? -2 : -1), sy + (i < 2 ? -1 : -0.5)),
          ARROW,
          PALETTE.yellow,
        ).setStrokeOpacity(HINT_OPACITY),
      ),
    );
    ctx.hintCount = 3;
    for (let i = 0; i < segmentStarts.length; i++) {
      const [sx, sy] = segmentStarts[i];
      const [dx, dy] = i < 2 ? [-2, -1] : [-1, -0.5];
      const midX = sx + dx / 2;
      const midY = sy + dy / 2;
      void renderMathTex({
        latex: hintLabels[i],
        color: PALETTE.yellow,
        fontSize: FONT.component,
      }).then((label) => {
        // Faded like the reference (`YELLOW.withTransparency(0.7)`) but a touch fainter
        // than the hint arrows, since filled text reads stronger than a stroked line at
        // the same opacity.
        label.setFillOpacity(HINT_LABEL_OPACITY);
        label.moveTo([
          plane.c2p(midX, midY)[0] + (i === 2 ? -0.2 : 0),
          plane.c2p(midX, midY)[1] + HINT_LABEL_UP,
          0,
        ]);
        ctx.scene!.add(label);
        ctx.scene!.render();
      });
    }

    // The full green target arrow.
    const cEnd = plane.c2p(CORRECT[0], CORRECT[1]);
    ctx.scene.add(createArrow(origin, cEnd, ARROW, PALETTE.correct));

    // The -2.5v label always migrates to the correct target and turns green.
    ctx.scaledLabel.setColor(PALETTE.correct);
    ctx.scaledLabel.moveTo([cEnd[0], cEnd[1] - LABEL_DOWN_BUFF, 0]);

    ctx.scene.render();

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
      question: 'scaled-vector',
      readGrid: () =>
        ctx.plane
          ? ctx.plane.pointToCoords([ctx.scaledDot!.position.x, ctx.scaledDot!.position.y, 0])
          : null,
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
      dotPosition: () =>
        ctx.scaledDot ? { x: ctx.scaledDot.position.x, y: ctx.scaledDot.position.y } : null,
      arrowTip: () => {
        const end = ctx.scaledArrow?.getEnd();
        return end ? { x: end[0], y: end[1] } : null;
      },
      labelGlyphs: () => ctx.scaledLabel?.children.length,
      dotColor: () => (ctx.scaledDot ? String(colorOf(ctx.scaledDot)) : null),
      labelColor: () => (ctx.scaledLabel ? String(colorOf(ctx.scaledLabel)) : null),
      labelCenter: () => {
        const c = ctx.scaledLabel?.getCenter();
        return c ? { x: c[0], y: c[1] } : null;
      },
      correctVectorEnd: () => {
        const p = ctx.plane;
        return p ? p.c2p(CORRECT[0], CORRECT[1]) : null;
      },
      vectorVisible: () => ctx.scaledVisible,
      inputGridVectors: () =>
        ctx.vArrow && ctx.plane ? { v: ctx.plane.pointToCoords([...ctx.vArrow.getEnd()]) } : null,
      inputVectorColors: () => (ctx.vArrow ? { v: String(colorOf(ctx.vArrow)) } : null),
      hintArrowCount: () => ctx.hintCount,
    };
  }

  void build();
  return api;
};

/** The ScaledVector question, addressable by the shell/catalog. */
export const scaledVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/chapter-1/scaled-vector',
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
