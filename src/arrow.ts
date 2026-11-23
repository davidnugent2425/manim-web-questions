import { Arrow, type ArrowOptions, type Vector3Tuple } from 'manim-web';
import { theme, type ArrowStyle } from './theme.js';

/** Create an arrow from `start` to `end` with the active theme's geometry and color. */
export const createArrow = (
  start: Vector3Tuple,
  end: Vector3Tuple,
  style: ArrowStyle = theme().arrow,
  color: string = theme().palette.vector,
): Arrow =>
  new Arrow({
    start,
    end,
    strokeWidth: style.stroke,
    tipLength: style.tipLength,
    tipWidth: style.tipWidth,
    color,
  } satisfies ArrowOptions);

/**
 * Retarget a follower arrow. MUST use putStartAndEndOn — Arrow renders its shaft AND
 * tip as children, so `become()` only copies base-point geometry and the arrowhead
 * would stay frozen at its old position. putStartAndEndOn regenerates both.
 */
export const retargetArrow = (arrow: Arrow, start: Vector3Tuple, end: Vector3Tuple): void => {
  arrow.putStartAndEndOn(start, end);
};
