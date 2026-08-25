// Camera-aware world↔screen coordinate mapping for maloyan/manim-web scenes,
// isolated as PURE functions so the math is unit-testable without a WebGL canvas.

export interface CameraFrame {
  /** Camera's visible WORLD width (scene.camera.frameWidth). */
  readonly frameWidth: number;
  /** Camera's visible WORLD height (scene.camera.frameHeight). */
  readonly frameHeight: number;
}

/** Bounding client rect of the interactive `<canvas>` in page pixels. */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Point2 {
  readonly x: number;
  readonly y: number;
}

/**
 * Map a world coordinate to page-pixel screen coordinates.
 * This is the exact inverse of maloyan's Draggable._screenToWorld (frameWidth/Height
 * in 2D, y flipped).
 */
export const worldToScreen = (world: Point2, frame: CameraFrame, rect: Rect): Point2 => {
  const ndcX = world.x / (frame.frameWidth / 2);
  const ndcY = world.y / (frame.frameHeight / 2);
  return {
    x: rect.left + ((ndcX + 1) / 2) * rect.width,
    y: rect.top + (1 - (ndcY + 1) / 2) * rect.height,
  };
};

/** Inverse of worldToScreen: page-pixel → world coordinate. */
export const screenToWorld = (screen: Point2, frame: CameraFrame, rect: Rect): Point2 => {
  const ndcX = ((screen.x - rect.left) / rect.width) * 2 - 1;
  const ndcY = 1 - ((screen.y - rect.top) / rect.height) * 2;
  return {
    x: ndcX * (frame.frameWidth / 2),
    y: ndcY * (frame.frameHeight / 2),
  };
};
