// The harness's fixture scenes: one per scene family, plus the variants whose mechanics
// differ (predicate grading, an axis rail, a shaded span, rail-pinned polygon corners).
// Each fixture is a plain `QuestionMount`, exactly what a consumer builds — the specs
// drive them through the harness page and read the dev-only `window.__test` probes.
import type { Vector3Tuple } from 'manim-web';
import {
  LEGACY_LABEL_SCALE,
  applyDraggedVectorLabelOffset,
  basisOf,
  createBasisTransformScene,
  createDragTargetScene,
  createPolygonDragScene,
  createReferenceVector,
  cross,
  dot,
  type Matrix2,
  type PolygonVertexSpec,
  type QuestionMount,
  type ThemeOverrides,
  type Vec2,
  defaultTheme,
  setTheme,
} from '../../src/index';

/** Applies a theme override at mount time; the harness resets the theme between mounts. */
const withTheme =
  (overrides: ThemeOverrides, mount: QuestionMount): QuestionMount =>
  (container) => {
    setTheme(overrides);
    return mount(container);
  };

/** Target drag: free drag, snap on release, margin grading, label migration. The 0.6
 * margin exceeds the 0.5 snap grid, so a neighboring grid point exercises the
 * within-margin-but-not-exact grading path. */
const dragTarget = createDragTargetScene<Record<string, never>>({
  question: 'drag-target',
  target: [-3, -3],
  start: [-1, 1],
  margin: 0.6,
  labelLatex: '\\left[ \\begin{matrix} -3 \\\\ -3 \\end{matrix} \\right]',
  labelPoint: (point): Vector3Tuple => [point.x - 0.8, point.y + 1.0, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0] - 1.0, tip[1] + 0.5, 0],
  createExtra: () => ({}),
});

/** Predicate grading: any v with v·w < 0 is right; a wrong answer reveals the example. */
const W: Vec2 = [2, 1];
const dragPredicate = createDragTargetScene<Record<string, never>>({
  question: 'drag-predicate',
  target: [-2, -1],
  start: [1.5, 2],
  accept: (v) => dot(v, W) < 0,
  labelLatex: '\\vec{v}',
  labelPoint: (point): Vector3Tuple => applyDraggedVectorLabelOffset([point.x, point.y]),
  gradedLabelPoint: (tip): Vector3Tuple => applyDraggedVectorLabelOffset([tip[0], tip[1]]),
  createExtra: () => ({}),
  decorate: async (_ctx, { scene, plane, origin, isCurrent }) => {
    await createReferenceVector(
      scene,
      plane,
      origin,
      {
        vector: W,
        labelLatex: '\\vec{w}',
        color: defaultTheme.palette.purple,
        arrowStyle: defaultTheme.arrow,
      },
      isCurrent,
    );
  },
});

/** Axis rail: the draggable answer is confined to the x-axis, with no tailing arrow. */
const dragAxis = createDragTargetScene<Record<string, never>>({
  question: 'drag-axis',
  target: [-2, 0],
  start: [2.5, 0],
  axis: 'x',
  arrow: false,
  labelLatex: '\\vec{w} \\cdot \\vec{v}',
  labelPoint: (point): Vector3Tuple => [point.x, point.y + 0.7, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0], tip[1] + 0.7, 0],
  createExtra: () => ({}),
});

/** Exact-matrix basis transform: live grid, whole-unit snap, labelled component reveal. */
const basisTransform = createBasisTransformScene({
  question: 'basis-transform',
  target: [
    [-3, 3],
    [0, -2],
  ],
  revealComponents: true,
});

/** Predicate basis pair: no live grid, numbered axes, and a shaded span whose signed area
 * (a cross product) is what grading accepts. */
const SPAN_TARGET: Matrix2 = [
  [-3, 0],
  [0, 1],
];
const basisSpan = createBasisTransformScene({
  question: 'basis-span',
  target: SPAN_TARGET,
  accept: (m) => {
    const { i: w, j: v } = basisOf(m);
    return cross(v, w) === 3;
  },
  labels: { i: '\\vec{w}', j: '\\vec{v}' },
  liveGrid: false,
  axisNumbers: true,
  spanPolygon: true,
});

/** One free (un-railed) corner completing a parallelogram from two fixed vector tips. */
const FREE_VERTICES: readonly PolygonVertexSpec[] = [
  { kind: 'fixed', at: [0, 0] },
  { kind: 'fixed', at: [2, 0] },
  { kind: 'draggable', start: [2, 0.5], target: [3, 1] },
  { kind: 'fixed', at: [1, 1] },
];
const polygonFree = createPolygonDragScene({
  question: 'polygon-free',
  vertices: FREE_VERTICES,
  arrows: [
    {
      vector: [2, 0],
      latex: '\\vec{w}',
      color: defaultTheme.palette.yellow,
      labelOffset: [0.35, -0.5],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
    {
      vector: [1, 1],
      latex: '\\vec{v}',
      color: defaultTheme.palette.purple,
      labelOffset: [-0.6, 0.45],
      labelScale: LEGACY_LABEL_SCALE.basis,
    },
  ],
});

/** Two rail-pinned corners: each one is confined to the horizontal/vertical rails through
 * its pin, and clamps to the pin when dragged past it. */
const RAIL_VERTICES: readonly PolygonVertexSpec[] = [
  { kind: 'fixed', at: [0, 0] },
  { kind: 'draggable', pin: [0, 0], start: [3, 0], target: [1, 0] },
  { kind: 'draggable', pin: [1, 2], start: [3, 2], target: [2, 2] },
  { kind: 'fixed', at: [1, 2] },
];
const polygonRails = createPolygonDragScene({
  question: 'polygon-rails',
  vertices: RAIL_VERTICES,
  arrows: [
    {
      vector: [1, 2],
      latex: '\\vec{u}',
      color: defaultTheme.palette.purple,
      labelOffset: [0.7, 0.6],
      labelScale: LEGACY_LABEL_SCALE.vector,
    },
  ],
});

/** Custom geometry: a square 440x440 canvas showing ±4 grid units (xLength 8 across an
 * 8-unit frame makes one grid unit one world unit), with whole-unit snapping. */
const dragCustomFrame = createDragTargetScene<Record<string, never>>({
  question: 'drag-custom-frame',
  frame: { width: 440, height: 440, xRange: 4, xLength: 8 },
  snapGrid: 1,
  target: [2, -1],
  start: [-1, 1],
  labelLatex: '\\vec{p}',
  labelPoint: (point): Vector3Tuple => [point.x - 0.8, point.y + 1.0, 0],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0] - 1.0, tip[1] + 0.5, 0],
  createExtra: () => ({}),
});

/** Basis pair on the same square ±4 frame: the drawn grid derives from the frame, and
 * an explicit dragLimit overrides the frame-derived travel bounds. */
const basisCustomFrame = createBasisTransformScene({
  question: 'basis-custom-frame',
  frame: { width: 440, height: 440, xRange: 4, xLength: 8 },
  dragLimit: { x: 2, y: 2 },
  target: [
    [2, 0],
    [0, 1],
  ],
});

/** The stock drag-target under a theme override: pink vector, teal reveal. */
const dragThemed = withTheme(
  { palette: { vector: '#FF00AA', correct: '#00B3B3' } },
  createDragTargetScene<Record<string, never>>({
    question: 'drag-themed',
    target: [-3, -3],
    start: [-1, 1],
    labelLatex: '\\vec{p}',
    labelPoint: (point): Vector3Tuple => [point.x - 0.8, point.y + 1.0, 0],
    gradedLabelPoint: (tip): Vector3Tuple => [tip[0] - 1.0, tip[1] + 0.5, 0],
    createExtra: () => ({}),
  }),
);

export const fixtures: Record<string, QuestionMount> = {
  'drag-target': dragTarget,
  'drag-predicate': dragPredicate,
  'drag-axis': dragAxis,
  'basis-transform': basisTransform,
  'basis-span': basisSpan,
  'polygon-free': polygonFree,
  'polygon-rails': polygonRails,
  'drag-custom-frame': dragCustomFrame,
  'basis-custom-frame': basisCustomFrame,
  'drag-themed': dragThemed,
};
