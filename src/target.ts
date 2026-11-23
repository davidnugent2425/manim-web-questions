// Pure per-corner target matching for interactive answers.
import type { Vec2 } from './matrix2.js';
import { withinMargin } from './grade.js';

export const isAtTarget = (
  corners: readonly Vec2[],
  target: readonly Vec2[],
  margin: number,
): boolean =>
  corners.length === target.length &&
  corners.every((corner, index) =>
    withinMargin(
      { x: corner[0], y: corner[1] },
      { x: target[index][0], y: target[index][1] },
      margin,
    ),
  );
