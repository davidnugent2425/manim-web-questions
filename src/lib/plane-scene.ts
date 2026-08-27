// Shared builder for the identical "vector-plane scene" head every vector quiz uses.
//
// drag-vector, add-vectors, and scaled-vector all open with the same scene construction:
// a fixed 700x440 canvas pinned to an 8-unit camera frame and a standard vector number
// plane (±6 x, square cells) with optional axis labels, all guarded by the build-epoch. This factors
// that head so a scene's `build` only writes its per-question content. Returns null when the
// epoch is superseded mid-await (a newer reset/dispose/switch owns the scene).
import { MathTex, NumberPlane, Scene } from 'manim-web';
import type { BuildEpoch } from './epoch';
import { createAxisLabels, createNumberPlane, integerRange } from './plane';

const SCENE_WIDTH = 700; // manim-web canvas size (px)
const SCENE_HEIGHT = 440;
const FRAME_HEIGHT = 8; // camera frame in world units; width follows the canvas aspect
const X_RANGE = 6;
const X_LENGTH = 13;
const UNIT = X_LENGTH / (2 * X_RANGE);
/** Grid rows either side of the origin: enough that the plane still overruns the camera
 * frame vertically at the shared unit. */
const Y_RANGE = Math.ceil(FRAME_HEIGHT / 2 / UNIT);
/** Rows and columns the frame shows whole, so no axis label is drawn off-canvas. */
const Y_LABEL_RANGE = Math.floor(FRAME_HEIGHT / 2 / UNIT);
const X_LABEL_RANGE = Math.floor((FRAME_HEIGHT * (SCENE_WIDTH / SCENE_HEIGHT)) / 2 / UNIT);

export interface VectorPlaneScene {
  scene: Scene;
  plane: NumberPlane;
  origin: [number, number, number];
}

export interface VectorPlaneSceneOptions {
  readonly includeTicks?: boolean;
  readonly includeAxisLabels?: boolean;
}

/**
 * The empty scene every quiz canvas opens with: a fixed 700x440 canvas whose camera frame
 * is pinned (rather than the library default 14x8) so a plane sized to overrun the frame is
 * clipped edge-to-edge with no letterbox margins.
 */
export const createFramedScene = (container: HTMLElement): Scene => {
  const scene = new Scene(container, {
    width: SCENE_WIDTH,
    height: SCENE_HEIGHT,
    backgroundColor: '#000000',
  });
  scene.camera.frameHeight = FRAME_HEIGHT;
  scene.camera.frameWidth = FRAME_HEIGHT * (SCENE_WIDTH / SCENE_HEIGHT);
  return scene;
};

/** The camera frame's aspect, for planes that must be scaled uniformly across both axes. */
export const FRAME = {
  height: FRAME_HEIGHT,
  width: FRAME_HEIGHT * (SCENE_WIDTH / SCENE_HEIGHT),
} as const;

/** The x-axis fixes the world-units-per-grid-unit scale every plane shares; a plane sizes its
 * y-axis by reusing `unit`, so a grid cell is a square. */
export const PLANE_SCALE = {
  xRange: X_RANGE,
  xLength: X_LENGTH,
  unit: UNIT,
} as const;

/** Integer labels along both axes of a plane at the shared unit scale, limited to what the
 * camera frame shows whole. */
export const createFrameAxisLabels = (plane: NumberPlane): Promise<MathTex[]> =>
  createAxisLabels(
    plane,
    integerRange(-X_LABEL_RANGE, X_LABEL_RANGE),
    integerRange(-Y_LABEL_RANGE, Y_LABEL_RANGE),
  );

export const createVectorPlaneScene = async (
  container: HTMLElement,
  epoch: BuildEpoch,
  token: number,
  options: VectorPlaneSceneOptions = {},
): Promise<VectorPlaneScene | null> => {
  const scene = createFramedScene(container);
  const plane = createNumberPlane({
    xRange: [-X_RANGE, X_RANGE, 1],
    yRange: [-Y_RANGE, Y_RANGE, 1],
    xLength: X_LENGTH,
    yLength: 2 * Y_RANGE * UNIT,
    includeTicks: options.includeTicks,
  });
  const axisLabels = options.includeAxisLabels === false ? [] : await createFrameAxisLabels(plane);
  if (!epoch.isCurrent(token)) return null; // superseded by a newer reset/dispose/switch
  scene.add(plane, ...axisLabels);
  return { scene, plane, origin: plane.c2p(0, 0) };
};
