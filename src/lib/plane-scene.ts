// Shared builder for the identical "vector-plane scene" head every vector quiz uses.
//
// drag-vector, add-vectors, and scaled-vector all open with the same scene construction:
// a fixed 700x440 canvas pinned to an 8-unit camera frame and a standard vector number
// plane (±6 x, ±3.5 y) with optional axis labels, all guarded by the build-epoch. This factors
// that head so a scene's `build` only writes its per-question content. Returns null when the
// epoch is superseded mid-await (a newer reset/dispose/switch owns the scene).
import { NumberPlane, Scene } from 'manim-web';
import type { BuildEpoch } from './epoch';
import { createAxisLabels, createNumberPlane, integerRange } from './plane';

const SCENE_WIDTH = 700; // manim-web canvas size (px)
const SCENE_HEIGHT = 440;
const FRAME_HEIGHT = 8; // camera frame in world units; width follows the canvas aspect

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

export const createVectorPlaneScene = async (
  container: HTMLElement,
  epoch: BuildEpoch,
  token: number,
  options: VectorPlaneSceneOptions = {},
): Promise<VectorPlaneScene | null> => {
  const scene = createFramedScene(container);
  const plane = createNumberPlane({
    xRange: [-6, 6, 1],
    yRange: [-3.5, 3.5, 1],
    xLength: 13,
    yLength: 8.4,
    includeTicks: options.includeTicks,
  });
  const axisLabels =
    options.includeAxisLabels === false
      ? []
      : await createAxisLabels(plane, integerRange(-6, 6), integerRange(-3, 3));
  if (!epoch.isCurrent(token)) return null; // superseded by a newer reset/dispose/switch
  scene.add(plane, ...axisLabels);
  return { scene, plane, origin: plane.c2p(0, 0) };
};
