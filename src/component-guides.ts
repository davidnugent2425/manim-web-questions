// Green dashed component guides for a revealed answer vector: one guide along x, one up
// to the tip, each with its component value beside it. MathTex renders async, so the
// labels pop in shortly after and are dropped if the scene was torn down meanwhile.
import { DashedLine, type NumberPlane, type Scene, type Vector3Tuple } from 'manim-web';
import { renderMathTex } from './mathtex.js';
import { theme } from './theme.js';

/** Clearance between a component label and its dashed guide. */
const COMP_BUFF = 0.25;

export interface ComponentGuidesOptions {
  scene: Scene;
  plane: NumberPlane;
  origin: Vector3Tuple;
  /** The answer arrow's tip, in world units. */
  tip: Vector3Tuple;
  /** The answer vector in grid units, whose components label the guides. */
  vector: readonly [number, number];
  /** Which side each label sits on (a manim direction such as `DOWN`): the x guide's, then
   * the y guide's. */
  labelDirections: readonly [Vector3Tuple, Vector3Tuple];
  /** The scene as of label-render time, or null once it has been torn down. */
  liveScene(): Scene | null;
}

export const addComponentGuides = ({
  scene,
  plane,
  origin,
  tip,
  vector,
  labelDirections,
  liveScene,
}: ComponentGuidesOptions): void => {
  const corner = plane.c2p(vector[0], 0);
  const dashX = new DashedLine({ start: origin, end: corner }).setColor(theme().palette.correct);
  const dashY = new DashedLine({ start: corner, end: tip }).setColor(theme().palette.correct);
  scene.add(dashX, dashY);

  const guides: [DashedLine, Vector3Tuple, number][] = [
    [dashX, labelDirections[0], vector[0]],
    [dashY, labelDirections[1], vector[1]],
  ];
  for (const [guide, direction, component] of guides) {
    void renderMathTex({
      latex: String(component),
      color: theme().palette.correct,
      fontSize: theme().font.component,
    }).then((label) => {
      label.nextTo(guide, direction, COMP_BUFF);
      const current = liveScene();
      current?.add(label);
      current?.render();
    });
  }
};
