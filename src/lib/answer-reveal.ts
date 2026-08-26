// The grading gestures every interactive question shares, so the three scene families
// (drag-a-vector-onto-a-target and move-î-and-ĵ) reveal an answer the same way.
import type { MathTex, Mobject, Scene, Vector3Tuple } from 'manim-web';
import { PALETTE } from './theme';
import type { GradeResult } from './question';

/** Grading before the async build finished: fail safe instead of dereferencing a
 * not-yet-built scene. */
export const NOT_BUILT: GradeResult = {
  ok: false,
  feedback: ['Loading — check again in a moment.'],
};

/** A correct answer is consumed — the green answer arrow replaces it — while a wrong one
 * stays where the user dropped it, recolored red. */
export const consumeOrRedden = (
  scene: Scene,
  ok: boolean,
  dot: Mobject & { setColor(color: string): unknown },
  arrow?: Mobject & { setColor(color: string): unknown },
): void => {
  if (ok) {
    scene.remove(dot);
    if (arrow) scene.remove(arrow);
    return;
  }
  dot.setColor(PALETTE.wrong);
  arrow?.setColor(PALETTE.wrong);
};

/** A label ALWAYS migrates to its green answer and turns green, right or wrong. */
export const migrateLabel = (label: MathTex, to: Vector3Tuple): void => {
  label.setColor(PALETTE.correct);
  label.moveTo(to);
};
