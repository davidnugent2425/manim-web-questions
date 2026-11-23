// The shared "drag the corners of a polygon" scene, one layer above the lifecycle factory.
//
// A question lists the polygon's corners in order; each one is either fixed (a vector tip,
// the origin) or draggable, and a draggable corner is either free or pinned to a rail (the
// two lines through its pin). Grading compares every corner against its target, consumes a
// correct polygon, reddens a wrong one, and always reveals the answer polygon in green.
import {
  DashedLine,
  Dot,
  Polygon,
  makeDraggable,
  type Draggable,
  type MathTex,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { addGrabForgiveness } from './grab.js';
import { createInteractiveScene, type SceneCtx } from './interactive-scene.js';
import { consumeOrRedden } from './answer-reveal.js';
import { createReferenceVector, type ReferenceVector } from './reference-vector.js';
import type { GradeResult, QuestionMount } from './question.js';
import { projectToRail } from './rails.js';
import { createVectorPlaneScene } from './plane-scene.js';
import { resolveFrame, type FrameConfig } from './frame.js';
import { snapPoint } from './snapping.js';
import { theme } from './theme.js';
import type { Vec2 } from './matrix2.js';
import { isAtTarget } from './target.js';
import { vectorProbes } from './vector-probes.js';

/** The polygon's corners in drawing order, in grid units. */
export type PolygonCorners = readonly Vec2[];

/** A corner the question holds still: the origin, or the tip of a reference vector. */
interface FixedVertexSpec {
  readonly kind: 'fixed';
  readonly at: Vec2;
}

/** A corner the user drags. `pin` confines it to the two rails through that point; without
 * one it moves freely. */
interface DraggableVertexSpec {
  readonly kind: 'draggable';
  readonly start: Vec2;
  readonly target: Vec2;
  readonly pin?: Vec2;
}

export type PolygonVertexSpec = FixedVertexSpec | DraggableVertexSpec;

interface PolygonArrowSpec {
  vector: Vec2;
  latex: string;
  color: string;
  labelOffset: Vec2;
  labelScale: number;
}

export interface PolygonDragSpec {
  question: string;
  /** The polygon's corners in drawing order. */
  vertices: readonly PolygonVertexSpec[];
  arrows: readonly PolygonArrowSpec[];
  /** Canvas and plane geometry; defaults to the stock 700x440 / 8-unit / ±6 frame. */
  frame?: Partial<FrameConfig>;
  /** Snap grid step in grid units; defaults to half units (0.5). */
  snapGrid?: number;
  /** Clamp corners (and end rails) at ±range grid units; defaults to the frame's x range. */
  range?: number;
}

/** A built corner: a world point that stays put, or the dot the user drags. */
type Vertex =
  | { readonly kind: 'fixed'; readonly at: Vector3Tuple }
  | { readonly kind: 'draggable'; readonly spec: DraggableVertexSpec; readonly dot: Dot };

interface PolygonDragCtx extends SceneCtx {
  scene: Scene | null;
  dragger: { dispose(): void; disable(): void } | null;
  plane: NumberPlane | null;
  vertices: readonly Vertex[] | null;
  polygon: Polygon | null;
  answerPolygon: Polygon | null;
  probeReferenceArrow: ReferenceVector['arrow'] | null;
  probeReferenceLabel: MathTex | null;
  polygonVisible: boolean;
}

const MARGIN = 0.2;
const GRID = 0.5;
const DOT_MARGIN = 0.17;
const DRAG_FORGIVENESS = 0.5;

const point = (plane: NumberPlane, [x, y]: Vec2): Vector3Tuple => plane.c2p(x, y);

const railGuide = (plane: NumberPlane, pin: Vec2, end: Vec2): DashedLine =>
  new DashedLine({
    start: point(plane, pin),
    end: point(plane, end),
    color: theme().palette.yellow,
    dashLength: 0.1,
  });

const dotPoint = (dot: Dot): Vector3Tuple => [dot.position.x, dot.position.y, 0];

const vertexPoint = (vertex: Vertex): Vector3Tuple =>
  vertex.kind === 'fixed' ? vertex.at : dotPoint(vertex.dot);

const polygonPoints = (ctx: PolygonDragCtx): Vector3Tuple[] => ctx.vertices?.map(vertexPoint) ?? [];

/** The dots the user drags, in corner order. */
const cornerDots = (vertices: readonly Vertex[]): Dot[] =>
  vertices.flatMap((vertex) => (vertex.kind === 'draggable' ? [vertex.dot] : []));

const gridPoint = (plane: NumberPlane, world: Vector3Tuple): Vec2 => {
  const [x, y] = plane.pointToCoords(world);
  return [x, y];
};

const readCorners = (ctx: PolygonDragCtx): PolygonCorners | null => {
  const { plane, vertices } = ctx;
  if (!plane || !vertices) return null;
  return vertices.map((vertex) => gridPoint(plane, vertexPoint(vertex)));
};

const createPolygon = (vertices: Vector3Tuple[], color: string): Polygon =>
  new Polygon({ vertices, color, fillOpacity: 0.5 });

export const createPolygonDragScene = (spec: PolygonDragSpec): QuestionMount => {
  const frame = resolveFrame(spec.frame);
  const range = spec.range ?? frame.xRange;
  const snapGrid = spec.snapGrid ?? GRID;
  const target: PolygonCorners = spec.vertices.map((vertex) =>
    vertex.kind === 'fixed' ? vertex.at : vertex.target,
  );
  /** The first draggable corner, which the shared vector probes report on. */
  const probeIndex = spec.vertices.findIndex((vertex) => vertex.kind === 'draggable');
  const probeTarget = target[probeIndex];
  const probeDot = (ctx: PolygonDragCtx): Dot | null => {
    const vertex = ctx.vertices?.[probeIndex];
    return vertex?.kind === 'draggable' ? vertex.dot : null;
  };

  return createInteractiveScene<PolygonDragCtx>({
    createCtx: () => ({
      scene: null,
      dragger: null,
      plane: null,
      vertices: null,
      polygon: null,
      answerPolygon: null,
      probeReferenceArrow: null,
      probeReferenceLabel: null,
      polygonVisible: true,
    }),

    build: async (ctx, container, epoch) => {
      const token = epoch.begin();
      const setup = await createVectorPlaneScene(container, epoch, token, {
        frame,
        includeTicks: false,
        includeAxisLabels: false,
      });
      if (!setup) return;
      const { scene, plane, origin } = setup;
      ctx.scene = scene;
      ctx.plane = plane;

      const railGuides = spec.vertices.flatMap((vertex) =>
        vertex.kind === 'draggable' && vertex.pin
          ? [
              railGuide(plane, vertex.pin, [range, vertex.pin[1]]),
              railGuide(plane, vertex.pin, [vertex.pin[0], range]),
            ]
          : [],
      );

      const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
      const createCorner = (start: Vec2): Dot => {
        const dot = new Dot({
          point: point(plane, start),
          radius: dotRadius,
          color: theme().palette.vector,
          fillOpacity: 1,
        });
        addGrabForgiveness(dot, dotRadius, DRAG_FORGIVENESS);
        return dot;
      };
      ctx.vertices = spec.vertices.map((vertex) =>
        vertex.kind === 'fixed'
          ? { kind: 'fixed', at: point(plane, vertex.at) }
          : { kind: 'draggable', spec: vertex, dot: createCorner(vertex.start) },
      );

      ctx.polygon = createPolygon(polygonPoints(ctx), theme().palette.vector);
      ctx.answerPolygon = createPolygon(
        target.map((corner) => point(plane, corner)),
        theme().palette.correct,
      );
      scene.add(ctx.polygon, ...railGuides);

      const isCurrent = (): boolean => epoch.isCurrent(token);
      const references: ReferenceVector[] = [];
      for (const arrowSpec of spec.arrows) {
        const reference = await createReferenceVector(
          scene,
          plane,
          origin,
          {
            vector: arrowSpec.vector,
            labelLatex: arrowSpec.latex,
            color: arrowSpec.color,
            labelOffset: arrowSpec.labelOffset,
            labelScale: arrowSpec.labelScale,
          },
          isCurrent,
        );
        if (!reference) return;
        references.push(reference);
      }
      const [probeReference] = references;
      ctx.probeReferenceArrow = probeReference?.arrow ?? null;
      ctx.probeReferenceLabel = probeReference?.label ?? null;

      const renderPolygon = (): void => {
        if (ctx.polygon) ctx.polygon.setVertices(polygonPoints(ctx));
        scene.render();
      };

      /** A pinned corner tracks the nearer of its two rails; a free one goes where dropped. */
      const constrainCorner = (dot: Dot, vertex: DraggableVertexSpec, snap: boolean): void => {
        const [gx, gy] = gridPoint(plane, dotPoint(dot));
        const [cx, cy] = snap ? snapPoint(gx, gy, { grid: snapGrid, range }) : [gx, gy];
        const placed = vertex.pin ? projectToRail(vertex.pin, [cx, cy], range) : [cx, cy];
        dot.moveTo(point(plane, [placed[0], placed[1]]));
      };

      const draggers = ctx.vertices.flatMap((vertex): Draggable[] => {
        if (vertex.kind !== 'draggable') return [];
        const { dot } = vertex;
        return [
          makeDraggable(dot, scene, {
            constrainX: [-range, range],
            constrainY: [-range, range],
            onDrag: () => {
              constrainCorner(dot, vertex.spec, false);
              renderPolygon();
            },
            onDragEnd: () => {
              constrainCorner(dot, vertex.spec, true);
              renderPolygon();
            },
          }),
        ];
      });
      ctx.dragger = {
        dispose: () => draggers.forEach((dragger) => dragger.dispose()),
        disable: () => draggers.forEach((dragger) => dragger.disable()),
      };

      scene.add(...cornerDots(ctx.vertices));
      scene.render();
    },

    grade: (ctx): GradeResult | null => {
      const { scene, plane, vertices, polygon, answerPolygon } = ctx;
      const answer = readCorners(ctx);
      // Not built yet: nothing to grade, so the host reports a not-ready scene.
      if (!scene || !plane || !vertices || !polygon || !answerPolygon || !answer) return null;

      const ok = isAtTarget(answer, target, MARGIN);
      ctx.dragger?.disable();
      scene.remove(...cornerDots(vertices));
      consumeOrRedden(scene, ok, polygon);
      ctx.polygonVisible = !ok;
      scene.add(answerPolygon);
      scene.render();

      return {
        ok,
        correct: target.flatMap(([x, y]) => [x, y]),
      };
    },

    teardown: (ctx) => {
      ctx.plane = null;
      ctx.vertices = null;
      ctx.polygon = null;
      ctx.answerPolygon = null;
      ctx.probeReferenceArrow = null;
      ctx.probeReferenceLabel = null;
      ctx.polygonVisible = true;
    },

    devHook: (ctx) => ({
      question: spec.question,
      ...vectorProbes(() => ({
        plane: ctx.plane,
        scene: ctx.scene,
        dot: probeDot(ctx),
        arrow: ctx.probeReferenceArrow,
        label: ctx.probeReferenceLabel,
        correctEnd: () => (ctx.plane ? ctx.plane.c2p(probeTarget[0], probeTarget[1]) : null),
      })),
      corners: () => readCorners(ctx),
      polygonVisible: () => ctx.polygonVisible,
      answerPolygon: () => !!ctx.answerPolygon && !!ctx.scene?.mobjects.has(ctx.answerPolygon),
    }),
  });
};
