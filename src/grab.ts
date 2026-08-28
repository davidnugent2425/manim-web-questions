import { Circle, type Mobject } from 'manim-web';

/**
 * Widen a draggable mobject's grab area with an invisible concentric circle so a drag
 * starts within `forgiveness` world units of it (matching the scene's relaxed grab
 * `isInside(buff: 0.5)`), rather than only its exact bounding box.
 *
 * The circle must keep SOME geometry (nonzero strokeWidth) or getBoundingBoxImpl
 * won't count it; the stroke is then hidden with setStrokeOpacity(0) so nothing renders.
 */
export const addGrabForgiveness = (target: Mobject, radius: number, forgiveness: number): void => {
  const grabArea = new Circle({
    radius: radius + forgiveness,
    strokeWidth: 0.5,
    fillOpacity: 0,
  });
  grabArea.setStrokeOpacity(0);
  target.add(grabArea);
};
