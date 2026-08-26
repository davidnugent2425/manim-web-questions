// ScaledVector — "drag the blue vector -2.5·v into the correct position". A fixed input
// v = (2,1) is drawn; the user places the blue dot where -2.5·v lands (-5,-2.5). Composed
// ENTIRELY from the shared kit: scene-local logic is limited to per-question parameters
// (v, the scale, the target, layout) and the mount lifecycle supplied to the shared
// scene factory.
import {
  Arrow,
  Dot,
  MathTex,
  makeDraggable,
  UP,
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
const LATEX_V = '\\vec{v} = \\left[ \\begin{matrix} 2 \\\\ 1 \\end{matrix} \\right]';
const LATEX_SCALED = '-2.5 \\vec{v}';
const LATEX_MINUS_ONE = '-1\\vec{v}';
const LATEX_MINUS_HALF = '-0.5\\vec{v}';

interface ScaledVectorCtx extends SceneCtx {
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

const scaledEnd = (ctx: ScaledVectorCtx): Vector3Tuple => {
  const p = ctx.scaledDot?.position;
  return p ? [p.x, p.y, 0] : [0, 0, 0];
};

// The -2.5v label hugs the dot: LEFT normally, DOWN once the dot is far-left so the
// label doesn't run off into the negative-x edge.
const positionScaledLabel = (ctx: ScaledVectorCtx): void => {
  const d = ctx.scaledDot;
  const l = ctx.scaledLabel;
  if (!d || !l) return;
  l.moveTo(
    d.position.x < -4
      ? [d.position.x, d.position.y - LABEL_DOWN, 0]
      : [d.position.x - LABEL_LEFT, d.position.y, 0],
  );
};

const createScaledVector = createInteractiveScene<ScaledVectorCtx>({
  createCtx: () => ({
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
  }),

  build: async (ctx, container, epoch) => {
    const token = epoch.begin();
    const setup = await createVectorPlaneScene(container, epoch, token);
    if (!setup) return; // superseded by a newer reset/dispose/switch
    const { scene, plane, origin } = setup;
    ctx.scene = scene;
    ctx.plane = plane;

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

    ctx.scaledArrow = createArrow(origin, scaledEnd(ctx));
    ctx.scaledLabel = await renderMathTex({
      latex: LATEX_SCALED,
      color: PALETTE.vector,
      fontSize: FONT.vector,
    });
    if (!epoch.isCurrent(token)) return;
    positionScaledLabel(ctx);

    scene.add(ctx.vDot, ctx.vArrow, vLabel, ctx.scaledDot, ctx.scaledArrow, ctx.scaledLabel);
    scene.render();

    // No implicit render loop in a static scene: rebuild the arrow + label to track the
    // dot inside onDrag/onDragEnd. putStartAndEndOn (NOT become) so the arrowhead moves.
    const track = (): void => {
      retargetArrow(ctx.scaledArrow!, origin, scaledEnd(ctx));
      positionScaledLabel(ctx);
    };

    ctx.dragger = makeDraggable(ctx.scaledDot, scene, {
      constrainX: [-RANGE, RANGE],
      constrainY: [-RANGE, RANGE],
      onDrag: (): void => {
        track();
      },
      onDragEnd: (): void => {
        const [gx, gy] = plane.pointToCoords(scaledEnd(ctx));
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        ctx.scaledDot!.moveTo(plane.c2p(sx, sy));
        track();
        scene.render();
      },
    });
  },

  grade: (ctx): GradeResult => {
    if (!ctx.scene || !ctx.plane || !ctx.scaledDot || !ctx.scaledArrow || !ctx.scaledLabel) {
      // Scene still building (async, e.g. the instant after reset/mount) — fail safe
      // instead of dereferencing a not-yet-built draggable.
      return { ok: false, feedback: ['Loading — check again in a moment.'] };
    }
    const { plane, scaledDot, scaledArrow, scaledLabel } = ctx;

    const [gx, gy] = plane.pointToCoords(scaledEnd(ctx));
    const ok = withinMargin({ x: gx, y: gy }, { x: CORRECT[0], y: CORRECT[1] }, MARGIN);

    // Stop interaction and lock the scaled vector in place.
    ctx.dragger?.disable();

    // On a correct answer the user's scaled vector is consumed; otherwise it stays where
    // dropped, recolored red.
    const origin = plane.c2p(0, 0);
    if (ok) {
      ctx.scaledVisible = false;
      ctx.scene.remove(scaledDot, scaledArrow);
    } else {
      scaledDot.setColor(PALETTE.wrong);
      scaledArrow.setColor(PALETTE.wrong);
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
    scaledLabel.setColor(PALETTE.correct);
    scaledLabel.moveTo([cEnd[0], cEnd[1] - LABEL_DOWN_BUFF, 0]);

    ctx.scene.render();

    return {
      ok,
      correct: [...CORRECT],
      feedback: ok ? ['Correct!'] : ['Not quite.', 'The green arrow shows the target vector.'],
    };
  },

  teardown: (ctx) => {
    ctx.plane = null;
    ctx.vDot = ctx.vArrow = null;
    ctx.scaledDot = ctx.scaledArrow = ctx.scaledLabel = null;
    ctx.hintCount = 0;
    ctx.scaledVisible = true;
  },

  devHook: (ctx) => ({
    question: 'scaled-vector',
    ...vectorProbes(() => ({
      plane: ctx.plane,
      scene: ctx.scene,
      dot: ctx.scaledDot,
      arrow: ctx.scaledArrow,
      label: ctx.scaledLabel,
      correctEnd: () => (ctx.plane ? ctx.plane.c2p(CORRECT[0], CORRECT[1]) : null),
    })),
    vectorVisible: () => ctx.scaledVisible,
    inputGridVectors: () =>
      ctx.vArrow && ctx.plane ? { v: ctx.plane.pointToCoords([...ctx.vArrow.getEnd()]) } : null,
    inputVectorColors: () => (ctx.vArrow ? { v: String(colorOf(ctx.vArrow)) } : null),
    hintArrowCount: () => ctx.hintCount,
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
