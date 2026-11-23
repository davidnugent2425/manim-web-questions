// Pure answer-grading helpers. Verdicts are computed here and returned as structured
// data; presentation (colors, overlays, text) is the caller's job.
import type { Point2 } from './coords.js';

/** Euclidean distance between two grid-space points. */
export const distance = (a: Point2, b: Point2): number => Math.hypot(a.x - b.x, a.y - b.y);

/** True when a user answer lies within `margin` grid-units of the target. */
export const withinMargin = (user: Point2, target: Point2, margin: number): boolean =>
  distance(user, target) <= margin;
