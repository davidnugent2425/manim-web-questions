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
  VGroup,
  makeDraggable,
  type Arrow,
  type Draggable,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { FONT, PALETTE } from './theme';
import { createArrow, retargetArrow } from './arrow';
import { addGrabForgiveness } from './grab';
import { createInteractiveScene, type SceneCtx } from './interactive-scene';
import { sceneWorldToScreen } from './coords';
import { createNumberPlane } from './plane';
import { FRAME, PLANE_SCALE, createFramedScene } from './plane-scene';
import { renderMathTex } from './mathtex';
import { withinMargin } from './grade';
import { NOT_BUILT, consumeOrRedden, migrateLabel } from './answer-reveal';
import { applyMatrix, basisOf, matrixFromBasis, type Matrix2, type Vec2 } from './matrix2';
import { snapCoord } from './snapping';
import type { GradeResult, QuestionMount } from './question';
import { colorOf } from './vector-probes';

const { xRange: X_RANGE, xLength: X_LENGTH, unit: UNIT } = PLANE_SCALE;
/** Grid units the camera frame shows vertically, to one decimal: the plane's y range only
 * has to cover the frame, and a round-ish number keeps its unit ticks on screen. */
const Y_RANGE = Math.round((FRAME.height / UNIT / 2) * 10) / 10;
/** Drops snap to whole grid units: a transformation is read off where the basis vectors
 * land, and these questions' answers are whole-number matrices. */
const SNAP = 1;
/** Grid lines drawn either side of the origin, and how far (in grid units) each one runs:
 * well past the frame, so a stretched or rotated grid still fills it. */
const GRID_LINES = 6;
const LINE_RUN = 14;
/** The live grid leads; the static reference grid behind it stays quiet. */
const LIVE_STYLE = {
  color: PALETTE.grid,
  axisColor: PALETTE.axis,
  stroke: 2,
  axisStroke: 3.5,
} as const;
const REFERENCE_STYLE = {
  color: PALETTE.referenceGrid,
  axisColor: PALETTE.referenceGrid,
  stroke: 1,
  axisStroke: 1.5,
} as const;
/** Travel bounds in grid units: far enough to reach any target, never off-canvas. */
const DRAG_LIMIT = { x: X_RANGE - 1, y: Math.floor(Y_RANGE) } as const;
const DOT_RADIUS = 0.14; // grid units
const DRAG_FORGIVENESS = 0.5; // grab within 0.5 world units of a dot
/** Tolerance in grid units. Drops snap to the grid, so this only forgives float dust. */
const MARGIN = 0.2;
/** The î / ĵ label sits up-left of its dot (world units). */
const LABEL_OFFSET: Vec2 = [-0.45, 0.45];
/** Where each label parks once graded, offset from the green answer tip (world units). */
const GRADED_LABEL_OFFSET = { i: [-0.5, 0.5], j: [0.5, 0.4] } as const;
/** Component labels sit clear of their dashed guide (world units). */
const GUIDE_LABEL_OFFSET = 0.35;
const LATEX = { i: '\\hat{\\imath}', j: '\\hat{\\jmath}' } as const;
const KEYS = ['i', 'j'] as const;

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

interface BasisTransformCtx extends SceneCtx {
  scene: Scene | null;
  /** Disposes both basis draggers: the factory only knows about one handle. */
  dragger: { dispose(): void } | null;
  /** The coordinate reference: grid units <-> world units. Never added to the scene. */
  base: NumberPlane | null;
  /** The live blue grid: the reference grid under the user's current matrix. */
  transformed: readonly GridLine[] | null;
  basis: Basis<BasisVector> | null;
  /** Green answer arrows revealed by grading. */
  hintArrows: number;
  /** Component numbers drawn on the revealed answer's dashed guides. */
  componentLabels: number;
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
  /** Spell the revealed answer out in dashed guides labelled with its components. Off by
   * default: a bare pair of answer arrows is the norm, and on an open-ended question the
   * numbers would read as *the* answer. */
  revealComponents?: boolean;
  /** Feedback lines for a wrong answer (a correct one is always "Correct!"). */
  wrongFeedback: readonly string[];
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
): { group: VGroup; lines: readonly GridLine[] } => {
  const lines: GridLine[] = [];
  for (let k = -GRID_LINES; k <= GRID_LINES; k += 1) {
    const axis = k === 0;
    const spans: readonly [Vec2, Vec2][] = [
      [
        [k, -LINE_RUN],
        [k, LINE_RUN],
      ],
      [
        [-LINE_RUN, k],
        [LINE_RUN, k],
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
  new DashedLine({ start: from, end: to, color: PALETTE.correct, dashLength: 0.12 });

/**
 * Break each answer into its coordinates: a dashed run along x, then up or down to the
 * tip, each labelled with the component it covers. Labels render async, so they land a
 * frame later — a graded scene is already locked, so nothing can move underneath them.
 */
const revealGuides = (scene: Scene, base: NumberPlane, targets: Basis<Vec2>): number => {
  let labels = 0;
  for (const key of KEYS) {
    const [tx, ty] = targets[key];
    const corner: Vec2 = [tx, 0];
    if (tx !== 0) {
      scene.add(dashedGuide(world(base, [0, 0]), world(base, corner)));
      const mid = world(base, [tx / 2, 0]);
      void addComponentLabel(scene, tx, [mid[0], mid[1] + GUIDE_LABEL_OFFSET, 0]);
      labels += 1;
    }
    if (ty !== 0) {
      scene.add(dashedGuide(world(base, corner), world(base, [tx, ty])));
      const mid = world(base, [tx, ty / 2]);
      void addComponentLabel(scene, ty, [mid[0] + GUIDE_LABEL_OFFSET, mid[1], 0]);
      labels += 1;
    }
  }
  return labels;
};

const addComponentLabel = async (scene: Scene, value: number, at: Vector3Tuple): Promise<void> => {
  const label = await renderMathTex({
    latex: String(value),
    color: PALETTE.correct,
    fontSize: FONT.component,
  });
  label.moveTo(at);
  scene.add(label);
  scene.render();
};

export const createBasisTransformScene = (spec: BasisTransformSpec): QuestionMount => {
  const targetBasis = basisOf(spec.target);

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
      hintArrows: 0,
      componentLabels: 0,
      revealedMatrix: null,
    }),

    build: async (ctx, container, epoch) => {
      const token = epoch.begin();
      const scene = createFramedScene(container);
      const base = createNumberPlane({
        xRange: [-X_RANGE, X_RANGE, 1],
        yRange: [-Y_RANGE, Y_RANGE, 1],
        xLength: X_LENGTH,
        yLength: 2 * Y_RANGE * UNIT,
      });
      // The static grey grid stays put, so the reader can see where the space came from;
      // the live grid is drawn on top of it.
      const reference = createGrid(base, REFERENCE_STYLE);
      const transformed = createGrid(base, LIVE_STYLE);

      const labels = await Promise.all(
        KEYS.map((key) =>
          renderMathTex({
            latex: LATEX[key],
            color: key === 'i' ? PALETTE.purple : PALETTE.yellow,
            fontSize: FONT.vector,
          }),
        ),
      );
      if (!epoch.isCurrent(token)) return; // superseded by a newer reset/dispose/switch

      scene.add(reference.group, transformed.group);
      ctx.scene = scene;
      ctx.base = base;
      ctx.transformed = transformed.lines;

      const radius = world(base, [DOT_RADIUS, 0])[0] - world(base, [0, 0])[0];
      const constrain = {
        constrainX: [world(base, [-DRAG_LIMIT.x, 0])[0], world(base, [DRAG_LIMIT.x, 0])[0]],
        constrainY: [world(base, [0, -DRAG_LIMIT.y])[1], world(base, [0, DRAG_LIMIT.y])[1]],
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
              snapCoord(gx, { grid: SNAP, range: DRAG_LIMIT.x }),
              snapCoord(gy, { grid: SNAP, range: DRAG_LIMIT.y }),
            ]),
          );
        }
        follow(vector);
        if (ctx.transformed) applyToGrid(base, ctx.transformed, currentMatrix(base, ctx.basis));
        scene.render();
      };

      const build = (key: 'i' | 'j', start: Vec2, label: MathTex): BasisVector => {
        const color = key === 'i' ? PALETTE.purple : PALETTE.yellow;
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
      const draggers = KEYS.map((key) => ctx.basis![key].dragger);
      ctx.dragger = { dispose: () => draggers.forEach((d) => d.dispose()) };
      scene.render();
    },

    grade: (ctx): GradeResult => {
      const { scene, base, basis, transformed } = ctx;
      if (!scene || !base || !basis || !transformed) return NOT_BUILT;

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
      if (spec.revealComponents) {
        ctx.componentLabels = revealGuides(scene, base, revealedBasis);
      }

      for (const key of KEYS) {
        const tip = world(base, revealedBasis[key]);
        scene.add(createArrow([0, 0, 0], tip, undefined, PALETTE.correct));
        const [dx, dy] = GRADED_LABEL_OFFSET[key];
        migrateLabel(basis[key].label, [tip[0] + dx, tip[1] + dy, 0]);
      }
      ctx.hintArrows = KEYS.length;
      scene.render();

      const ok = correct.i && correct.j;
      return {
        ok,
        correct: [...revealedBasis.i, ...revealedBasis.j],
        feedback: ok ? ['Correct!'] : [...spec.wrongFeedback],
      };
    },

    teardown: (ctx) => {
      ctx.base = null;
      ctx.transformed = null;
      ctx.basis = null;
      ctx.hintArrows = 0;
      ctx.componentLabels = 0;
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
      hintArrowCount: (): number => ctx.hintArrows,
      componentLabelCount: (): number => ctx.componentLabels,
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
