/** Project pointer positions onto the positive horizontal/vertical rails from a pinned corner.
 * A pointer within the threshold of the pin's height stays horizontal; otherwise it switches
 * to the vertical rail.
 */
import type { Vec2 } from './matrix2.js';

const RAIL_SWITCH_THRESHOLD = 0.5;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const projectToRail = (pin: Vec2, point: Vec2, range: number): Vec2 => {
  const horizontal = Math.abs(point[1] - pin[1]) < RAIL_SWITCH_THRESHOLD;
  const x = horizontal ? point[0] : pin[0];
  const y = horizontal ? pin[1] : point[1];
  return [clamp(x, pin[0], range), clamp(y, pin[1], range)];
};
