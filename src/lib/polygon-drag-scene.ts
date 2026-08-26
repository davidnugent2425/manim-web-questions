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
import { addGrabForgiveness } from './grab';
import { createInteractiveScene, type SceneCtx } from './interactive-scene';
import { NOT_BUILT, consumeOrRedden } from './answer-reveal';
import { createReferenceVector, type ReferenceVector } from './reference-vector';
import type { GradeResult, QuestionMount } from './question';
import { projectToRail } from './rails';
import { createVectorPlaneScene } from './plane-scene';
import { snapPoint } from './snapping';
import { PALETTE } from './theme';
import type { Vec2 } from './matrix2';
import { isAtTarget } from './target';
import { vectorProbes } from './vector-probes';

export type PolygonCorners = readonly [Vec2, Vec2, Vec2, Vec2];

interface DraggableCornerSpec {
  pin: Vec2;
  start: Vec2;
}

interface PolygonArrowSpec {
  vector: Vec2;
  latex: string;
  color: string;
  labelOffset: Vec2;
  labelScale: number;
}

export interface PolygonDragSpec {
  question: string;
  anchors: readonly [Vec2, Vec2];
  draggable: readonly [DraggableCornerSpec, DraggableCornerSpec];
  target: PolygonCorners;
  arrows: readonly PolygonArrowSpec[];
  wrongFeedback: readonly string[];
}

type CornerDots = readonly [Dot, Dot];

interface PolygonDragCtx extends SceneCtx {
  scene: Scene | null;
  dragger: { dispose(): void; disable(): void } | null;
  plane: NumberPlane | null;
  corners: CornerDots | null;
  polygon: Polygon | null;
  answerPolygon: Polygon | null;
  probeReferenceArrow: ReferenceVector['arrow'] | null;
  probeReferenceLabel: MathTex | null;
  polygonVisible: boolean;
  anchors: readonly [Vector3Tuple, Vector3Tuple] | null;
}

const MARGIN = 0.2;
const GRID = 0.5;
const RANGE = 6;
const DOT_MARGIN = 0.17;
const DRAG_FORGIVENESS = 0.5;

const point = (plane: NumberPlane, [x, y]: Vec2): Vector3Tuple => plane.c2p(x, y);

const railGuide = (plane: NumberPlane, pin: Vec2, end: Vec2): DashedLine =>
  new DashedLine({
    start: point(plane, pin),
    end: point(plane, end),
    color: PALETTE.yellow,
    dashLength: 0.1,
  });

const dotPoint = (dot: Dot): Vector3Tuple => [dot.position.x, dot.position.y, 0];

const polygonPoints = (ctx: PolygonDragCtx): Vector3Tuple[] => {
  if (!ctx.anchors || !ctx.corners) return [];
  return [ctx.anchors[0], dotPoint(ctx.corners[0]), dotPoint(ctx.corners[1]), ctx.anchors[1]];
};

const gridPoint = (plane: NumberPlane, world: Vector3Tuple): Vec2 => {
  const [x, y] = plane.pointToCoords(world);
  return [x, y];
};

const readCorners = (ctx: PolygonDragCtx): PolygonCorners | null => {
  if (!ctx.plane || !ctx.anchors || !ctx.corners) return null;
  return [
    gridPoint(ctx.plane, ctx.anchors[0]),
    gridPoint(ctx.plane, dotPoint(ctx.corners[0])),
    gridPoint(ctx.plane, dotPoint(ctx.corners[1])),
    gridPoint(ctx.plane, ctx.anchors[1]),
  ];
};

const createPolygon = (vertices: Vector3Tuple[], color: string): Polygon =>
  new Polygon({ vertices, color, fillOpacity: 0.5 });

export const createPolygonDragScene = (spec: PolygonDragSpec): QuestionMount =>
  createInteractiveScene<PolygonDragCtx>({
    createCtx: () => ({
      scene: null,
      dragger: null,
      plane: null,
      corners: null,
      polygon: null,
      answerPolygon: null,
      probeReferenceArrow: null,
      probeReferenceLabel: null,
      polygonVisible: true,
      anchors: null,
    }),

    build: async (ctx, container, epoch) => {
      const token = epoch.begin();
      const setup = await createVectorPlaneScene(container, epoch, token, {
        includeTicks: false,
        includeAxisLabels: false,
      });
      if (!setup) return;
      const { scene, plane, origin } = setup;
      ctx.scene = scene;
      ctx.plane = plane;
      ctx.anchors = [point(plane, spec.anchors[0]), point(plane, spec.anchors[1])];

      const railGuides = spec.draggable.flatMap(({ pin }) => [
        railGuide(plane, pin, [RANGE, pin[1]]),
        railGuide(plane, pin, [pin[0], RANGE]),
      ]);

      const dotRadius = plane.c2p(DOT_MARGIN, 0)[0] - plane.c2p(0, 0)[0];
      const createCorner = (start: Vec2): Dot => {
        const dot = new Dot({
          point: point(plane, start),
          radius: dotRadius,
          color: PALETTE.vector,
          fillOpacity: 1,
        });
        addGrabForgiveness(dot, dotRadius, DRAG_FORGIVENESS);
        return dot;
      };
      const corners: CornerDots = [
        createCorner(spec.draggable[0].start),
        createCorner(spec.draggable[1].start),
      ];
      ctx.corners = corners;

      ctx.polygon = createPolygon(polygonPoints(ctx), PALETTE.vector);
      ctx.answerPolygon = createPolygon(
        spec.target.map((corner) => point(plane, corner)),
        PALETTE.correct,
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

      const projectCorner = (index: 0 | 1): void => {
        if (!ctx.corners || !ctx.plane) return;
        const corner = ctx.corners[index];
        const grid = gridPoint(ctx.plane, dotPoint(corner));
        const projected = projectToRail(spec.draggable[index].pin, grid, RANGE);
        corner.moveTo(point(ctx.plane, projected));
      };

      const snapCorner = (index: 0 | 1): void => {
        if (!ctx.corners || !ctx.plane) return;
        const corner = ctx.corners[index];
        const [gx, gy] = gridPoint(ctx.plane, dotPoint(corner));
        const [sx, sy] = snapPoint(gx, gy, { grid: GRID, range: RANGE });
        const [rx, ry] = projectToRail(spec.draggable[index].pin, [sx, sy], RANGE);
        corner.moveTo(point(ctx.plane, [rx, ry]));
        renderPolygon();
      };

      const cornerDragger = (index: 0 | 1): Draggable =>
        makeDraggable(corners[index], scene, {
          constrainX: [-RANGE, RANGE],
          constrainY: [-RANGE, RANGE],
          onDrag: () => {
            projectCorner(index);
            renderPolygon();
          },
          onDragEnd: () => snapCorner(index),
        });
      const draggers: [Draggable, Draggable] = [cornerDragger(0), cornerDragger(1)];
      ctx.dragger = {
        dispose: () => draggers.forEach((dragger) => dragger.dispose()),
        disable: () => draggers.forEach((dragger) => dragger.disable()),
      };

      scene.add(...corners);
      scene.render();
    },

    grade: (ctx): GradeResult => {
      const { scene, plane, corners, polygon, answerPolygon } = ctx;
      const answer = readCorners(ctx);
      if (!scene || !plane || !corners || !polygon || !answerPolygon || !answer) return NOT_BUILT;

      const ok = isAtTarget(answer, spec.target, MARGIN);
      ctx.dragger?.disable();
      scene.remove(...corners);
      consumeOrRedden(scene, ok, polygon);
      ctx.polygonVisible = !ok;
      scene.add(answerPolygon);
      scene.render();

      return {
        ok,
        correct: spec.target.flatMap(([x, y]) => [x, y]),
        feedback: ok ? ['Correct!'] : [...spec.wrongFeedback],
      };
    },

    teardown: (ctx) => {
      ctx.plane = null;
      ctx.corners = null;
      ctx.polygon = null;
      ctx.answerPolygon = null;
      ctx.probeReferenceArrow = null;
      ctx.probeReferenceLabel = null;
      ctx.anchors = null;
      ctx.polygonVisible = true;
    },

    devHook: (ctx) => ({
      question: spec.question,
      ...vectorProbes(() => ({
        plane: ctx.plane,
        scene: ctx.scene,
        dot: ctx.corners?.[0] ?? null,
        arrow: ctx.probeReferenceArrow,
        label: ctx.probeReferenceLabel,
        correctEnd: () => (ctx.plane ? ctx.plane.c2p(spec.target[1][0], spec.target[1][1]) : null),
      })),
      corners: () => readCorners(ctx),
      polygonVisible: () => ctx.polygonVisible,
      answerPolygon: () => !!ctx.answerPolygon && !!ctx.scene?.mobjects.has(ctx.answerPolygon),
    }),
  });
