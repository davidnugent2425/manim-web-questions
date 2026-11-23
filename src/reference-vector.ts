import {
  type Arrow,
  type MathTex,
  type NumberPlane,
  type Scene,
  type Vector3Tuple,
} from 'manim-web';
import { createArrow } from './arrow.js';
import type { Vec2 } from './matrix2.js';
import { renderMathTex } from './mathtex.js';
import { theme, type ArrowStyle } from './theme.js';

export const REFERENCE_LABEL_OFFSET: Vec2 = [0.4, -0.9];
export const DRAGGED_VECTOR_LABEL_OFFSET: Vec2 = [-0.8, 0.8];

export const applyDraggedVectorLabelOffset = (tip: readonly [number, number]): Vector3Tuple => [
  tip[0] + DRAGGED_VECTOR_LABEL_OFFSET[0],
  tip[1] + DRAGGED_VECTOR_LABEL_OFFSET[1],
  0,
];

export interface ReferenceVector {
  arrow: Arrow;
  label: MathTex;
}

export interface ReferenceVectorSpec {
  vector: Vec2;
  labelLatex: string;
  color: string;
  labelOffset?: Vec2;
  labelScale?: number;
  arrowStyle?: ArrowStyle;
}

export const createReferenceVector = async (
  scene: Scene,
  plane: NumberPlane,
  origin: Vector3Tuple,
  spec: ReferenceVectorSpec,
  isCurrent: () => boolean,
): Promise<ReferenceVector | null> => {
  const arrow = createArrow(
    origin,
    plane.c2p(spec.vector[0], spec.vector[1]),
    spec.arrowStyle,
    spec.color,
  );
  const label = await renderMathTex({
    latex: spec.labelLatex,
    color: spec.color,
    fontSize: theme().font.vector * (spec.labelScale ?? 1),
  });
  if (!isCurrent()) return null;
  const tip = plane.c2p(spec.vector[0], spec.vector[1]);
  const offset = spec.labelOffset ?? REFERENCE_LABEL_OFFSET;
  label.moveTo([tip[0] + offset[0], tip[1] + offset[1], 0]);
  scene.add(arrow, label);
  return { arrow, label };
};
