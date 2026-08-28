// Shared builder for the identical "vector-plane scene" head every vector question uses.
//
// Drag-target and polygon scenes open with the same scene construction: a fixed-size
// canvas pinned to a camera frame and a standard vector number plane (square cells) with
// optional axis labels, all guarded by the build-epoch. This factors that head so a
// scene's `build` only writes its per-question content. The geometry is configurable per
// scene through `FrameConfig`; the default is the stock 700x440 / 8-unit / ±6 frame.
// Returns null when the epoch is superseded mid-await (a newer reset/dispose/switch owns
// the scene).
import { MathTex, NumberPlane, Scene } from 'manim-web';
import type { BuildEpoch } from './epoch';
import { DEFAULT_FRAME, frameMetrics, type FrameConfig } from './frame';
import { createAxisLabels, createNumberPlane, integerRange } from './plane';

export interface VectorPlaneScene {
  scene: Scene;
  plane: NumberPlane;
  origin: [number, number, number];
}

export interface VectorPlaneSceneOptions {
  readonly frame?: Partial<FrameConfig>;
  readonly includeTicks?: boolean;
  readonly includeAxisLabels?: boolean;
}

export const resolveFrame = (frame?: Partial<FrameConfig>): FrameConfig => ({
  ...DEFAULT_FRAME,
  ...frame,
});

/**
 * The empty scene every question canvas opens with: a fixed-size canvas whose camera
 * frame is pinned (rather than the library default 14x8) so a plane sized to overrun the
 * frame is clipped edge-to-edge with no letterbox margins.
 */
export const createFramedScene = (container: HTMLElement, frame?: Partial<FrameConfig>): Scene => {
  const cfg = resolveFrame(frame);
  const scene = new Scene(container, {
    width: cfg.width,
    height: cfg.height,
    backgroundColor: '#000000',
  });
  scene.camera.frameHeight = cfg.frameHeight;
  scene.camera.frameWidth = frameMetrics(cfg).frameWidth;
  return scene;
};

/** Integer labels along both axes of a plane at the frame's unit scale, limited to what
 * the camera frame shows whole. */
export const createFrameAxisLabels = (
  plane: NumberPlane,
  frame?: Partial<FrameConfig>,
): Promise<MathTex[]> => {
  const { xLabelRange, yLabelRange } = frameMetrics(resolveFrame(frame));
  return createAxisLabels(
    plane,
    integerRange(-xLabelRange, xLabelRange),
    integerRange(-yLabelRange, yLabelRange),
  );
};

export const createVectorPlaneScene = async (
  container: HTMLElement,
  epoch: BuildEpoch,
  token: number,
  options: VectorPlaneSceneOptions = {},
): Promise<VectorPlaneScene | null> => {
  const cfg = resolveFrame(options.frame);
  const { unit, yRange } = frameMetrics(cfg);
  const scene = createFramedScene(container, cfg);
  const plane = createNumberPlane({
    xRange: [-cfg.xRange, cfg.xRange, 1],
    yRange: [-yRange, yRange, 1],
    xLength: cfg.xLength,
    yLength: 2 * yRange * unit,
    includeTicks: options.includeTicks,
  });
  const axisLabels =
    options.includeAxisLabels === false ? [] : await createFrameAxisLabels(plane, cfg);
  if (!epoch.isCurrent(token)) return null; // superseded by a newer reset/dispose/switch
  scene.add(plane, ...axisLabels);
  return { scene, plane, origin: plane.c2p(0, 0) };
};
