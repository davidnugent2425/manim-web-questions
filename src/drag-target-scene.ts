// The shared "drag a vector onto a target" scene, one layer above the lifecycle factory.
//
// Every interactive question so far is the same scene: a blue dot the user drags (free
// drag, snap to the grid on release), an arrow from the origin tailing it, a floating
// label hugging it, then on grading a margin check, the dragger locked, the user's vector
// consumed when right or recolored red when wrong, a green answer arrow, and the label
// migrating to that answer. This module owns all of it; a question supplies only its
// parameters and its own decoration (fixed input vectors, hints, guides) through the
// `decorate` and `reveal` hooks.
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
import { theme } from './theme.js';
import { addGrabForgiveness } from './grab.js';
import { createArrow, retargetArrow } from './arrow.js';
import type { Point2 } from './coords.js';
import { renderMathTex } from './mathtex.js';
import { snapPoint } from './snapping.js';
import { withinMargin } from './grade.js';
import { consumeOrRedden, migrateLabel } from './answer-reveal.js';
import type { GradeResult, QuestionMount } from './question.js';
import { createInteractiveScene, type SceneCtx } from './interactive-scene.js';
import { vectorProbes } from './vector-probes.js';
import { createVectorPlaneScene } from './plane-scene.js';
import { resolveFrame, type FrameConfig } from './frame.js';

export const GRID = 0.5; // default snap grid step
export const DOT_MARGIN = 0.17; // dot sized to the on-screen width of 0.17 grid units
export const DRAG_FORGIVENESS = 0.5; // default: grab within 0.5 world units of the dot
/** Tolerance in grid units: a 0.17 dot-radius tolerance plus 0.2 slack. */
export const MARGIN = 0.37;
/** Filled text reads stronger than a stroked line, so hint labels stay above their arrows. */
export const HINT_LABEL_OPACITY = 0.7;

/** The live scene state, shared by the hooks and the dev probes. `extra` is whatever the
 * question needs to keep across build → grade → teardown (its own arrows, counters). */
export interface DragTargetCtx<Extra> extends SceneCtx {
  scene: Scene | null;
  dragger: Draggable | null;
  plane: NumberPlane | null;
  /** The user's draggable answer dot, optional tailing arrow, and floating label. */
  dot: Dot | null;
  arrow: Arrow | null;
  label: MathTex | null;
  /** False after a correct answer consumes the user's dot and optional arrow. */
  answerVisible: boolean;
  /** Whether the label is on screen: a question can hold it back until the reveal. */
  labelVisible: boolean;
  /** The answer position used for the latest reveal, if grading has happened. */
  revealed: readonly [number, number] | null;
  extra: Extra;
}

/** What a question's `decorate` hook gets: the built plane plus the epoch guard it must
 * re-check after every await, since a reset/dispose can supersede a build mid-flight. */
export interface DecorateEnv {
  scene: Scene;
  plane: NumberPlane;
  origin: Vector3Tuple;
  /** Dot radius in world units, so decorations can size themselves to the answer dot. */
  dotRadius: number;
  isCurrent(): boolean;
}

/** What a question's `reveal` hook gets: the graded scene plus the answer's world tip. */
export interface RevealEnv {
  scene: Scene;
  plane: NumberPlane;
  origin: Vector3Tuple;
  correctTip: Vector3Tuple;
  ok: boolean;
}

export interface DragTargetSpec<Extra> {
  /** Scene name reported by the dev-only `window.__test.question` probe. */
  question: string;
  /** The answer's position in grid units, and where the dot starts (deliberately wrong). */
  target: readonly [number, number];
  start: readonly [number, number];
  /** Canvas and plane geometry; defaults to the stock 700x440 / 8-unit / ±6 frame. */
  frame?: Partial<FrameConfig>;
  /** Snap grid step in grid units; defaults to half units (`GRID`, 0.5). */
  snapGrid?: number;
  /** Clamp the dot to ±range grid units; defaults to the frame's x range. */
  range?: number;
  /** Grab-forgiveness radius in world units; defaults to `DRAG_FORGIVENESS` (0.5). */
  dragForgiveness?: number;
  /** Tolerance in grid units; defaults to `MARGIN` (0.37). */
  margin?: number;
  /** Accept open-ended answers with a predicate instead of the exact target. */
  accept?(v: readonly [number, number]): boolean;
  /** Constrain the draggable answer to the x-axis. */
  axis?: 'x';
  /** Whether to show the arrow tailing the draggable answer. */
  arrow?: boolean;
  /** The label that hugs the draggable dot, and where it sits relative to it. */
  labelLatex: string;
  labelPoint(dot: Point2): Vector3Tuple;
  /** Keep the label off screen until grading reveals the answer, for a question where the
   * label IS the answer. Off by default: the label names the vector being dragged. */
  hideLabelUntilReveal?: boolean;
  /** Where that label migrates to once graded, given the green answer arrow's tip. */
  gradedLabelPoint(correctTip: Vector3Tuple): Vector3Tuple;
  /** Fresh per-mount question state (arrows, counters) exposed to the hooks as `extra`. */
  createExtra(): Extra;
  /** Draw the question's fixed content, before the draggable answer goes on top. */
  decorate?(ctx: DragTargetCtx<Extra>, env: DecorateEnv): Promise<void>;
  /** Draw the question's answer reveal (hints, guides), before the green answer arrow. */
  reveal?(ctx: DragTargetCtx<Extra>, env: RevealEnv): void;
  /** Reset `extra` back to its fresh state on teardown. */
  resetExtra?(extra: Extra): void;
  /** Question-specific dev probes, merged into the standard vector probe set. */
  probes?(ctx: DragTargetCtx<Extra>): Record<string, unknown>;
}

const answerEnd = <Extra>(ctx: DragTargetCtx<Extra>): Vector3Tuple => {
  const p = ctx.dot?.position;
  return p ? [p.x, p.y, 0] : [0, 0, 0];
};

export const createDragTargetScene = <Extra>(spec: DragTargetSpec<Extra>): QuestionMount => {
  const frame = resolveFrame(spec.frame);
  const margin = spec.margin ?? MARGIN;
  const range = spec.range ?? frame.xRange;
  const snapGrid = spec.snapGrid ?? GRID;
  const dragForgiveness = spec.dragForgiveness ?? DRAG_FORGIVENESS;
  const constrainY: [number, number] = spec.axis === 'x' ? [0, 0] : [-range, range];
  const snapY = spec.axis === 'x' ? 0 : undefined;
  const snapAnswer = (gx: number, gy: number): readonly [number, number] =>
    snapPoint(gx, snapY ?? gy, {
      grid: snapGrid,
      range,
    });
  const createAnswerArrow =
    spec.arrow === false
      ? (): Arrow | null => null
      : (origin: Vector3Tuple, end: Vector3Tuple): Arrow => createArrow(origin, end);

  return createInteractiveScene<DragTargetCtx<Extra>>({
    createCtx: () => ({
      scene: null,
      dragger: null,
      plane: null,
      dot: null,
      arrow: null,
      label: null,
      answerVisible: true,
      labelVisible: false,
      revealed: null,
      extra: spec.createExtra(),
    }),

    build: async (ctx, container, epoch) => {
      const token = epoch.begin();
      const setup = await createVectorPlaneScene(container, epoch, token, { frame });
      if (!setup) return; // superseded by a newer reset/dispose/switch
      const { scene, plane, origin } = setup;
      ctx.scene = scene;
      ctx.plane = plane;

      const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
      const isCurrent = (): boolean => epoch.isCurrent(token);

      // The question's own fixed content first, so the user's answer stays on top.
      if (spec.decorate) {
        await spec.decorate(ctx, { scene, plane, origin, dotRadius, isCurrent });
        if (!isCurrent()) return;
      }

      // The draggable answer: a blue dot with a wider invisible grab area.
      ctx.dot = new Dot({
        point: plane.c2p(spec.start[0], spec.start[1]),
        radius: dotRadius,
        color: theme().palette.vector,
        fillOpacity: 1,
      });
      addGrabForgiveness(ctx.dot, dotRadius, dragForgiveness);

      ctx.arrow = createAnswerArrow(origin, answerEnd(ctx));
      ctx.label = await renderMathTex({
        latex: spec.labelLatex,
        color: theme().palette.vector,
        fontSize: theme().font.vector,
      });
      if (!isCurrent()) return;
      // Anchor by world offset from the dot's CENTER (not nextTo): the dot carries an
      // invisible drag-forgiveness circle, so nextTo's bounding-box math would float the
      // label away from the visible dot. A direct offset responds 1:1.
      ctx.label.moveTo(spec.labelPoint(ctx.dot.position));

      // No implicit render loop in a static scene: rebuild the arrow + label to track the
      // dot inside onDrag/onDragEnd. putStartAndEndOn (NOT become) so the arrowhead moves.
      const track = (): void => {
        if (ctx.arrow) retargetArrow(ctx.arrow, origin, answerEnd(ctx));
        ctx.label!.moveTo(spec.labelPoint(ctx.dot!.position));
      };

      const showLabel = !spec.hideLabelUntilReveal;
      scene.add(ctx.dot, ...(ctx.arrow ? [ctx.arrow] : []), ...(showLabel ? [ctx.label] : []));
      ctx.labelVisible = showLabel;
      scene.render();

      ctx.dragger = makeDraggable(ctx.dot, scene, {
        constrainX: [-range, range],
        constrainY,
        onDrag: (): void => {
          track();
        },
        onDragEnd: (): void => {
          const [gx, gy] = plane.pointToCoords(answerEnd(ctx));
          const [sx, sy] = snapAnswer(gx, gy);
          ctx.dot!.moveTo(plane.c2p(sx, sy));
          track();
          scene.render();
        },
      });
    },

    grade: (ctx): GradeResult | null => {
      // Not built yet: nothing to grade, so the host reports a not-ready scene.
      if (!ctx.scene || !ctx.plane || !ctx.dot || !ctx.label) return null;
      const { scene, plane, dot, arrow, label } = ctx;

      const [gx, gy] = plane.pointToCoords(answerEnd(ctx));
      const answer: readonly [number, number] = [gx, gy];
      const ok = spec.accept
        ? spec.accept(answer)
        : withinMargin({ x: gx, y: gy }, { x: spec.target[0], y: spec.target[1] }, margin);
      const revealed: readonly [number, number] = ok && spec.accept ? answer : spec.target;
      ctx.revealed = revealed;

      // Stop interaction and lock the answer vector in place.
      ctx.dragger?.disable();

      ctx.answerVisible = !ok;
      consumeOrRedden(scene, ok, dot, arrow ?? undefined);

      const origin = plane.c2p(0, 0);
      const correctTip = plane.c2p(revealed[0], revealed[1]);
      spec.reveal?.(ctx, { scene, plane, origin, correctTip, ok });

      scene.add(createArrow(origin, correctTip, undefined, theme().palette.correct));

      if (!ctx.labelVisible) {
        scene.add(label);
        ctx.labelVisible = true;
      }
      migrateLabel(label, spec.gradedLabelPoint(correctTip));

      scene.render();

      return {
        ok,
        correct: [...revealed],
      };
    },

    teardown: (ctx) => {
      ctx.plane = null;
      ctx.dot = ctx.arrow = ctx.label = null;
      ctx.answerVisible = true;
      ctx.labelVisible = false;
      ctx.revealed = null;
      spec.resetExtra?.(ctx.extra);
    },

    devHook: (ctx) => ({
      question: spec.question,
      ...vectorProbes(() => ({
        plane: ctx.plane,
        scene: ctx.scene,
        dot: ctx.dot,
        arrow: ctx.arrow,
        label: ctx.label,
        correctEnd: () => (ctx.plane ? ctx.plane.c2p(spec.target[0], spec.target[1]) : null),
      })),
      vectorVisible: () => ctx.answerVisible,
      labelVisible: () => ctx.labelVisible,
      revealedGrid: () => ctx.revealed,
      ...spec.probes?.(ctx),
    }),
  });
};
