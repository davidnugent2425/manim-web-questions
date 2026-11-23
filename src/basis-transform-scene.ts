// The shared "move î and ĵ to perform a transformation" scene, one layer above the
// lifecycle factory.
//
// Two draggable basis vectors sit on a static grey reference grid. Wherever the user puts
// them IS the transformation (a matrix is where the basis vectors land), so a live blue
// copy of the grid follows them: the reference grid with the current matrix applied.
// Grading compares both basis vectors against the target matrix's columns, consumes the
// ones that are right, reddens the ones that are wrong, then reveals the answer: green
// arrows, dashed component guides, and the grid snapped to the target.
//
// Unlike the ±6 x / ±3.5 y vector plane, this grid is scaled UNIFORMLY on both axes — a
// matrix applied to a non-uniform grid would come out skewed (rotations would shear).
import {
  DashedLine,
  Dot,
  Line,
  MathTex,
  Polygon,
  VGroup,
  makeDraggable,
  type Arrow,
  type Draggable,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { theme } from './theme.js';
import { createArrow, retargetArrow } from './arrow.js';
import { addGrabForgiveness } from './grab.js';
import { createInteractiveScene, type SceneCtx } from './interactive-scene.js';
import { sceneWorldToScreen } from './coords.js';
import { frameMetrics, resolveFrame, type FrameConfig } from './frame.js';
import { createNumberPlane } from './plane.js';
import { createFrameAxisLabels, createFramedScene } from './plane-scene.js';
import { renderMathTex } from './mathtex.js';
import { withinMargin } from './grade.js';
import { consumeOrRedden, migrateLabel } from './answer-reveal.js';
import {
  applyMatrix,
  basisOf,
  IDENTITY,
  matrixFromBasis,
  type Matrix2,
  type Vec2,
} from './matrix2.js';
import { snapCoord } from './snapping.js';
import type { GradeResult, QuestionMount } from './question.js';
import { colorOf } from './vector-probes.js';

/** Drops snap to whole grid units: a transformation is read off where the basis vectors
 * land, and these questions' answers are whole-number matrices. */
const SNAP = 1;
/** The live grid leads; the static reference grid behind it stays quiet. */
const liveStyle = (): GridStyle => ({
  color: theme().palette.grid,
  axisColor: theme().palette.axis,
  stroke: 2,
  axisStroke: 3.5,
});
const referenceStyle = (): GridStyle => ({
  color: theme().palette.referenceGrid,
  axisColor: theme().palette.referenceGrid,
  stroke: 1,
  axisStroke: 1.5,
});
const DOT_RADIUS = 0.14; // grid units
const DRAG_FORGIVENESS = 0.5; // grab within 0.5 world units of a dot
/** Tolerance in grid units. Drops snap to the grid, so this only forgives float dust. */
const MARGIN = 0.2;
/** The î / ĵ label sits up-left of its dot (world units). */
const LABEL_OFFSET: Vec2 = [-0.45, 0.45];
/** Where each label parks once graded, offset from the green answer tip (world units). */
const GRADED_LABEL_OFFSET = { i: [-0.5, 0.5], j: [0.5, 0.4] } as const;
/** Component labels sit clear of their dashed guide (grid units). */
const GUIDE_LABEL_OFFSET = 0.35;
/** Which side of a vertical guide its component number goes, per column: the opposite side
 * to where that vector's own graded label parks, so the two never overlap. */
const guideLabelSide = (key: 'i' | 'j'): number => -Math.sign(GRADED_LABEL_OFFSET[key][0]);
const LATEX: Basis<string> = { i: '\\hat{\\imath}', j: '\\hat{\\jmath}' };
const KEYS = ['i', 'j'] as const;
/** A tracked vector's label sits up-right of its tip, clear of the pair's own labels. */
const TRACKED_LABEL_OFFSET: Vec2 = [0.45, 0.45];
const SPAN_OPACITY = 0.5;

/** The basis vectors are always handled as a pair; `Basis<T>` names that pairing. */
export interface Basis<T> {
  i: T;
  j: T;
}

/** One draggable basis vector: the dot, the arrow tailing it, its label, its dragger, and
 * whether it is still on screen (a correct one is consumed on grading). */
interface BasisVector {
  dot: Dot;
  arrow: Arrow;
  label: MathTex;
  dragger: Draggable;
  visible: boolean;
}

/** A vector the question carries along for the ride: not draggable, it just shows where the
 * user's current transformation sends a fixed input vector. */
interface TrackedVector {
  arrow: Arrow;
  label: MathTex;
  visible: boolean;
}

/** One line of a drawn grid: the manim line plus the grid coordinates it spans, which a
 * matrix maps to its new endpoints. */
interface GridLine {
  line: Line;
  from: Vec2;
  to: Vec2;
}

interface GridStyle {
  readonly color: string;
  readonly axisColor: string;
  readonly stroke: number;
  readonly axisStroke: number;
}

/** Grid lines drawn either side of the origin, and how far (in grid units) each one runs:
 * every line crosses the whole camera frame even rotated to its diagonal, so a stretched
 * or rotated grid still fills it. */
interface GridExtent {
  readonly lines: number;
  readonly run: number;
}

interface BasisTransformCtx extends SceneCtx {
  scene: Scene | null;
  /** Disposes both basis draggers: the factory only knows about one handle. */
  dragger: { dispose(): void } | null;
  /** The coordinate reference: grid units <-> world units. Never added to the scene. */
  base: NumberPlane | null;
  /** The live blue grid: the reference grid under the user's current matrix. */
  transformed: readonly GridLine[] | null;
  basis: Basis<BasisVector> | null;
  /** The parallelogram the pair spans, when the question asks for one. */
  span: Polygon | null;
  tracked: TrackedVector | null;
  /** Green answer arrows revealed by grading. */
  hintArrows: number;
  /** Where the revealed answer's dashed guides carry their component numbers (grid units). */
  componentLabels: readonly Vec2[];
  /** Integer labels drawn along the axes, when the question's plane carries them. */
  axisLabels: number;
  /** The matrix used for the latest reveal, if grading has happened. */
  revealedMatrix: Matrix2 | null;
}

export interface BasisTransformSpec {
  /** Scene name reported by the dev-only `window.__test.question` probe. */
  question: string;
  /** The transformation the user must build by placing î and ĵ. */
  target: Matrix2;
  /** Accept open-ended matrices with a predicate instead of the exact target. */
  accept?(m: Matrix2): boolean;
  /** Name the two vectors something other than î and ĵ, for questions where the pair is
   * not a basis (a pair of vectors whose cross product the reader is aiming at). */
  labels?: Basis<string>;
  /** Draw the live blue grid the pair transforms. On by default; off for questions about
   * the two vectors themselves, where a transforming grid would imply they are a basis. */
  liveGrid?: boolean;
  /** Number the axes, for a question read as positions on a fixed plane rather than as a
   * transformation of the space. Off by default: under a live grid the numbers would sit
   * on a grid that has moved away from them. */
  axisNumbers?: boolean;
  /** Shade the parallelogram the pair spans — the area their cross product measures. */
  spanPolygon?: boolean;
  /** Carry a fixed input vector through the user's transformation, drawn as it lands. */
  trackVector?: { grid: Vec2; latex: string };
  /** Spell the revealed answer out in dashed guides labelled with its components. Off by
   * default: a bare pair of answer arrows is the norm, and on an open-ended question the
   * numbers would read as *the* answer. */
  revealComponents?: boolean;
  /** Canvas and plane geometry; defaults to the stock 700x440 / 8-unit / ±6 frame. */
  frame?: Partial<FrameConfig>;
  /** Snap grid step in grid units; defaults to whole units (1). */
  snapGrid?: number;
  /** Travel bounds in grid units either side of the origin. Defaults to bounds derived
   * from the frame: far enough to reach any on-screen target, never off-canvas. */
  dragLimit?: { readonly x: number; readonly y: number };
}

const world = (plane: NumberPlane, v: Vec2): Vector3Tuple => plane.c2p(v[0], v[1]);

/**
 * The grid as explicit lines rather than a `NumberPlane`: this grid has to be redrawn under
 * an arbitrary matrix on every drag, and a plane cannot be (its geometry lives in its
 * children, which `Mobject.become` does not copy). Lines are exact here anyway — a linear
 * map takes a straight line to a straight line.
 */
const createGrid = (
  base: NumberPlane,
  style: GridStyle,
  extent: GridExtent,
): { group: VGroup; lines: readonly GridLine[] } => {
  const lines: GridLine[] = [];
  for (let k = -extent.lines; k <= extent.lines; k += 1) {
    const axis = k === 0;
    const spans: readonly [Vec2, Vec2][] = [
      [
        [k, -extent.run],
        [k, extent.run],
      ],
      [
        [-extent.run, k],
        [extent.run, k],
      ],
    ];
    for (const [from, to] of spans) {
      lines.push({
        line: new Line({
          start: world(base, from),
          end: world(base, to),
          color: axis ? style.axisColor : style.color,
          strokeWidth: axis ? style.axisStroke : style.stroke,
        }),
        from,
        to,
      });
    }
  }
  return { group: new VGroup(...lines.map((l) => l.line)), lines };
};

/** Redraw a grid as the reference grid under `m`. */
const applyToGrid = (base: NumberPlane, lines: readonly GridLine[], m: Matrix2): void => {
  for (const { line, from, to } of lines) {
    line.setStart(world(base, applyMatrix(m, from)));
    line.setEnd(world(base, applyMatrix(m, to)));
  }
};

/** The live grid's extent in world units: proof the grid itself follows the basis vectors. */
const gridExtent = (lines: readonly GridLine[]): { width: number; height: number } => {
  const xs = lines.flatMap(({ line }) => [line.getStart()[0], line.getEnd()[0]]);
  const ys = lines.flatMap(({ line }) => [line.getStart()[1], line.getEnd()[1]]);
  return {
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
};

const gridOf = (plane: NumberPlane, dot: Dot): Vec2 =>
  plane.pointToCoords([dot.position.x, dot.position.y, 0]);

/** The matrix the user is currently drawing: where they have put the basis vectors. */
const currentMatrix = (plane: NumberPlane, basis: Basis<BasisVector>): Matrix2 =>
  matrixFromBasis(gridOf(plane, basis.i.dot), gridOf(plane, basis.j.dot));

const dashedGuide = (from: Vector3Tuple, to: Vector3Tuple): DashedLine =>
  new DashedLine({ start: from, end: to, color: theme().palette.correct, dashLength: 0.12 });

/**
 * Break each answer into its coordinates: a dashed run along x, then up or down to the
 * tip, each labelled with the component it covers. Labels render async, so they land a
 * frame later — a graded scene is already locked, so nothing can move underneath them.
 */
const revealGuides = (scene: Scene, base: NumberPlane, targets: Basis<Vec2>): readonly Vec2[] => {
  const labels: Vec2[] = [];
  for (const key of KEYS) {
    const [tx, ty] = targets[key];
    const corner: Vec2 = [tx, 0];
    if (tx !== 0) {
      scene.add(dashedGuide(world(base, [0, 0]), world(base, corner)));
      const at: Vec2 = [tx / 2, GUIDE_LABEL_OFFSET];
      void addComponentLabel(scene, tx, world(base, at));
      labels.push(at);
    }
    if (ty !== 0) {
      scene.add(dashedGuide(world(base, corner), world(base, [tx, ty])));
      const at: Vec2 = [tx + guideLabelSide(key) * GUIDE_LABEL_OFFSET, ty / 2];
      void addComponentLabel(scene, ty, world(base, at));
      labels.push(at);
    }
  }
  return labels;
};

const addComponentLabel = async (scene: Scene, value: number, at: Vector3Tuple): Promise<void> => {
  const label = await renderMathTex({
    latex: String(value),
    color: theme().palette.correct,
    fontSize: theme().font.component,
  });
  label.moveTo(at);
  scene.add(label);
  scene.render();
};

/** The corners of the parallelogram a pair of vectors spans, in drawing order. */
const spanCorners = (m: Matrix2): readonly Vec2[] => {
  const { i, j } = basisOf(m);
  return [[0, 0], j, [i[0] + j[0], i[1] + j[1]], i];
};

const createSpan = (base: NumberPlane, m: Matrix2): Polygon =>
  new Polygon({
    vertices: spanCorners(m).map((corner) => world(base, corner)),
    color: theme().palette.yellow,
    fillOpacity: SPAN_OPACITY,
  });

export const createBasisTransformScene = (spec: BasisTransformSpec): QuestionMount => {
  const frame = resolveFrame(spec.frame);
  const { unit, frameWidth, plotYRange: yRange } = frameMetrics(frame);
  const dragLimit = spec.dragLimit ?? { x: frame.xRange - 1, y: Math.floor(yRange) };
  const extent: GridExtent = {
    lines: frame.xRange,
    run: 2 * Math.ceil(Math.hypot(frameWidth, frame.frameHeight) / 2 / unit),
  };
  const snapGrid = spec.snapGrid ?? SNAP;
  const targetBasis = basisOf(spec.target);
  const latex = spec.labels ?? LATEX;
  const liveGrid = spec.liveGrid ?? true;
  const trackedGrid = (m: Matrix2): Vec2 | null =>
    spec.trackVector ? applyMatrix(m, spec.trackVector.grid) : null;

  /** Keep a basis vector's arrow and label on its dot. */
  const follow = (vector: BasisVector): void => {
    const { x, y } = vector.dot.position;
    retargetArrow(vector.arrow, [0, 0, 0], [x, y, 0]);
    vector.label.moveTo([x + LABEL_OFFSET[0], y + LABEL_OFFSET[1], 0]);
  };

  return createInteractiveScene<BasisTransformCtx>({
    createCtx: () => ({
      scene: null,
      dragger: null,
      base: null,
      transformed: null,
      basis: null,
      span: null,
      tracked: null,
      hintArrows: 0,
      componentLabels: [],
      axisLabels: 0,
      revealedMatrix: null,
    }),

    build: async (ctx, container, epoch) => {
      const token = epoch.begin();
      const scene = createFramedScene(container, frame);
      const base = createNumberPlane({
        xRange: [-frame.xRange, frame.xRange, 1],
        yRange: [-yRange, yRange, 1],
        xLength: frame.xLength,
        yLength: 2 * yRange * unit,
      });
      // The static grey grid stays put, so the reader can see where the space came from;
      // the live grid is drawn on top of it.
      const reference = createGrid(base, referenceStyle(), extent);
      const transformed = createGrid(base, liveStyle(), extent);

      const labels = await Promise.all(
        KEYS.map((key) =>
          renderMathTex({
            latex: latex[key],
            color: key === 'i' ? theme().palette.purple : theme().palette.yellow,
            fontSize: theme().font.vector,
          }),
        ),
      );
      const trackedLabel = spec.trackVector
        ? await renderMathTex({
            latex: spec.trackVector.latex,
            color: theme().palette.vector,
            fontSize: theme().font.vector,
          })
        : null;
      const axisLabels = spec.axisNumbers ? await createFrameAxisLabels(base, frame) : [];
      if (!epoch.isCurrent(token)) return; // superseded by a newer reset/dispose/switch

      scene.add(reference.group);
      if (liveGrid) scene.add(transformed.group);
      scene.add(...axisLabels);
      ctx.axisLabels = axisLabels.length;
      ctx.scene = scene;
      ctx.base = base;
      ctx.transformed = transformed.lines;

      if (spec.spanPolygon) {
        ctx.span = createSpan(base, IDENTITY);
        scene.add(ctx.span);
      }

      const radius = world(base, [DOT_RADIUS, 0])[0] - world(base, [0, 0])[0];
      const constrain = {
        constrainX: [world(base, [-dragLimit.x, 0])[0], world(base, [dragLimit.x, 0])[0]],
        constrainY: [world(base, [0, -dragLimit.y])[1], world(base, [0, dragLimit.y])[1]],
      } as const;

      // The grid IS the two basis vectors, so every move redraws it. A drop snaps to the
      // grid. Reads the pair off `ctx`, which the builds below populate before any drag
      // can fire.
      const track = (key: 'i' | 'j', snap: boolean): void => {
        if (!ctx.basis) return;
        const vector = ctx.basis[key];
        if (snap) {
          const [gx, gy] = gridOf(base, vector.dot);
          vector.dot.moveTo(
            world(base, [
              snapCoord(gx, { grid: snapGrid, range: dragLimit.x }),
              snapCoord(gy, { grid: snapGrid, range: dragLimit.y }),
            ]),
          );
        }
        follow(vector);
        const current = currentMatrix(base, ctx.basis);
        if (ctx.transformed) applyToGrid(base, ctx.transformed, current);
        if (ctx.span) ctx.span.setVertices(spanCorners(current).map((c) => world(base, c)));
        followTracked(current);
        scene.render();
      };

      /** Redraw the tracked vector where the user's current transformation sends it. */
      const followTracked = (m: Matrix2): void => {
        const landing = trackedGrid(m);
        if (!ctx.tracked || !landing) return;
        const tip = world(base, landing);
        retargetArrow(ctx.tracked.arrow, [0, 0, 0], tip);
        ctx.tracked.label.moveTo([
          tip[0] + TRACKED_LABEL_OFFSET[0],
          tip[1] + TRACKED_LABEL_OFFSET[1],
          0,
        ]);
      };

      const build = (key: 'i' | 'j', start: Vec2, label: MathTex): BasisVector => {
        const color = key === 'i' ? theme().palette.purple : theme().palette.yellow;
        const dot = new Dot({ point: world(base, start), radius, color, fillOpacity: 1 });
        addGrabForgiveness(dot, radius, DRAG_FORGIVENESS);
        const vector: BasisVector = {
          dot,
          arrow: createArrow([0, 0, 0], world(base, start), undefined, color),
          label,
          dragger: makeDraggable(dot, scene, {
            constrainX: [...constrain.constrainX],
            constrainY: [...constrain.constrainY],
            onDrag: () => track(key, false),
            onDragEnd: () => track(key, true),
          }),
          visible: true,
        };
        follow(vector);
        scene.add(vector.arrow, vector.dot, vector.label);
        return vector;
      };

      ctx.basis = {
        i: build('i', [1, 0], labels[0]),
        j: build('j', [0, 1], labels[1]),
      };
      if (trackedLabel) {
        ctx.tracked = {
          arrow: createArrow([0, 0, 0], [0, 0, 0], undefined, theme().palette.vector),
          label: trackedLabel,
          visible: true,
        };
        followTracked(IDENTITY);
        scene.add(ctx.tracked.arrow, ctx.tracked.label);
      }
      const draggers = KEYS.map((key) => ctx.basis![key].dragger);
      ctx.dragger = { dispose: () => draggers.forEach((d) => d.dispose()) };
      scene.render();
    },

    grade: (ctx): GradeResult | null => {
      const { scene, base, basis, transformed } = ctx;
      // Not built yet: nothing to grade, so the host reports a not-ready scene.
      if (!scene || !base || !basis || !transformed) return null;

      const current = currentMatrix(base, basis);
      const predicateCorrect = spec.accept ? spec.accept(current) : undefined;
      const predicateAccepted = predicateCorrect === true;
      const correct: Basis<boolean> = spec.accept
        ? { i: predicateAccepted, j: predicateAccepted }
        : { i: false, j: false };
      for (const key of KEYS) {
        const vector = basis[key];
        vector.dragger.disable();
        const [gx, gy] = gridOf(base, vector.dot);
        const [tx, ty] = targetBasis[key];
        if (!spec.accept) {
          correct[key] = withinMargin({ x: gx, y: gy }, { x: tx, y: ty }, MARGIN);
        }

        vector.visible = !correct[key];
        consumeOrRedden(scene, correct[key], vector.dot, vector.arrow);
      }

      // The grid snaps to the answer, then the answer arrows and labels go on top of it.
      const revealed = predicateCorrect ? current : spec.target;
      ctx.revealedMatrix = revealed;
      const revealedBasis = basisOf(revealed);
      applyToGrid(base, transformed, revealed);
      // The span is the pair's own parallelogram, so it is right exactly when they are.
      if (ctx.span) {
        ctx.span.setVertices(spanCorners(revealed).map((c) => world(base, c)));
        ctx.span.setColor(correct.i && correct.j ? theme().palette.correct : theme().palette.wrong);
      }

      // A tracked vector is carried by the pair, so it is right exactly when they are: it
      // is consumed or reddened with them, and the answer's landing point is drawn green.
      const landing = trackedGrid(revealed);
      if (ctx.tracked && landing) {
        const ok = correct.i && correct.j;
        consumeOrRedden(scene, ok, ctx.tracked.arrow);
        ctx.tracked.visible = !ok;
        const tip = world(base, landing);
        scene.add(createArrow([0, 0, 0], tip, undefined, theme().palette.correct));
        migrateLabel(ctx.tracked.label, [
          tip[0] + TRACKED_LABEL_OFFSET[0],
          tip[1] + TRACKED_LABEL_OFFSET[1],
          0,
        ]);
      }
      if (spec.revealComponents) {
        ctx.componentLabels = revealGuides(scene, base, revealedBasis);
      }

      for (const key of KEYS) {
        const tip = world(base, revealedBasis[key]);
        scene.add(createArrow([0, 0, 0], tip, undefined, theme().palette.correct));
        const [dx, dy] = GRADED_LABEL_OFFSET[key];
        migrateLabel(basis[key].label, [tip[0] + dx, tip[1] + dy, 0]);
      }
      ctx.hintArrows = KEYS.length;
      scene.render();

      const ok = correct.i && correct.j;
      return {
        ok,
        correct: [...revealedBasis.i, ...revealedBasis.j],
      };
    },

    teardown: (ctx) => {
      ctx.base = null;
      ctx.transformed = null;
      ctx.basis = null;
      ctx.span = null;
      ctx.tracked = null;
      ctx.hintArrows = 0;
      ctx.componentLabels = [];
      ctx.axisLabels = 0;
      ctx.revealedMatrix = null;
    },

    devHook: (ctx) => ({
      question: spec.question,
      targetMatrix: (): Matrix2 => spec.target,
      revealedMatrix: (): Matrix2 | null => ctx.revealedMatrix,
      basisGrid: (): Basis<Vec2> | null =>
        ctx.base && ctx.basis
          ? { i: gridOf(ctx.base, ctx.basis.i.dot), j: gridOf(ctx.base, ctx.basis.j.dot) }
          : null,
      basisColors: (): Basis<string> | null =>
        ctx.basis
          ? { i: String(colorOf(ctx.basis.i.dot)), j: String(colorOf(ctx.basis.j.dot)) }
          : null,
      basisVisible: (): Basis<boolean> | null =>
        ctx.basis ? { i: ctx.basis.i.visible, j: ctx.basis.j.visible } : null,
      labelColors: (): Basis<string> | null =>
        ctx.basis
          ? { i: String(colorOf(ctx.basis.i.label)), j: String(colorOf(ctx.basis.j.label)) }
          : null,
      labelGlyphs: (): number | undefined => ctx.basis?.i.label.children.length,
      trackedGrid: (): Vec2 | null =>
        ctx.base && ctx.basis ? trackedGrid(currentMatrix(ctx.base, ctx.basis)) : null,
      trackedVisible: (): boolean | null => ctx.tracked?.visible ?? null,
      spanGrid: (): readonly Vec2[] | null => {
        const { base, span } = ctx;
        if (!base || !span) return null;
        return span.getVertices().map((vertex) => base.pointToCoords(vertex));
      },
      spanColor: (): string | null => (ctx.span ? String(colorOf(ctx.span)) : null),
      axisLabelCount: (): number => ctx.axisLabels,
      hintArrowCount: (): number => ctx.hintArrows,
      componentLabelCount: (): number => ctx.componentLabels.length,
      componentLabelGrids: (): readonly Vec2[] => ctx.componentLabels,
      transformedSize: (): { width: number; height: number } | null =>
        ctx.transformed ? gridExtent(ctx.transformed) : null,
      gridToScreen: (gx: number, gy: number): { x: number; y: number } | null => {
        if (!ctx.scene || !ctx.base) return null;
        const [wx, wy] = world(ctx.base, [gx, gy]);
        return sceneWorldToScreen(ctx.scene, wx, wy);
      },
    }),
  });
};
