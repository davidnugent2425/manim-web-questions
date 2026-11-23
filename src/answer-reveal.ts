// The grading gestures every interactive question shares, so the three scene families
// (drag-a-vector-onto-a-target and move-î-and-ĵ) reveal an answer the same way.
import type { MathTex, Mobject, Scene, Vector3Tuple } from 'manim-web';
import { theme } from './theme.js';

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
  dot.setColor(theme().palette.wrong);
  arrow?.setColor(theme().palette.wrong);
};

/** A label ALWAYS migrates to its green answer and turns green, right or wrong. */
export const migrateLabel = (label: MathTex, to: Vector3Tuple): void => {
  label.setColor(theme().palette.correct);
  label.moveTo(to);
};
