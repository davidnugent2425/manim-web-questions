import { Arrow, type ArrowOptions, type Vector3Tuple } from 'manim-web';
import { ARROW as ARROW_STYLE, PALETTE } from './theme';

export interface ArrowStyle {
  readonly stroke: number;
  readonly tipLength: number;
  readonly tipWidth: number;
}

/** Create an arrow from `start` to `end` with the faithful 3b1b geometry and color. */
export const createArrow = (
  start: Vector3Tuple,
  end: Vector3Tuple,
  style: ArrowStyle = ARROW_STYLE,
  color: string = PALETTE.vector,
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
