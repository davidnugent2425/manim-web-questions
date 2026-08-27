// DragVector — "drag the blue dot to match its vector label". The draggable answer, the
// grading, and the reveal choreography come from the shared drag-target scene; what is
// left here is this question's parameters and its green dashed component guides.
import { DOWN, LEFT, type Vector3Tuple } from 'manim-web';
import type { Point2 } from '@/lib/coords';
import { addComponentGuides } from '@/lib/component-guides';
import { defineQuestion } from '@/lib/question';
import { createDragTargetScene, type DragTargetCtx } from '@/lib/drag-target-scene';

// --- Per-question parameters (mirror the original scene) ---
const CORRECT: [number, number] = [-3, -3]; // target vector (grid units)
const MARGIN = 0.3; // tolerance in grid units
const START: [number, number] = [-1, 1]; // starting (incorrect) position
const LABEL_OFFSET_X = 1.0; // label offset from the correct arrow tip (x-left)
const LABEL_OFFSET_Y = 0.5; // ... (y-up)
// Floating-label center, world-units relative to the dot's CENTER (not nextTo: the dot
// carries an invisible drag-forgiveness circle, so nextTo floats the label too far up-
// left). A direct offset responds 1:1 to these constants. Sized to clear the visible
// dot (radius 0.184) by a margin given the 2-row matrix glyph (≈1.25 world tall): the
// dot's forgiving hit circle is intentionally ignored — only the visible dot matters.
const VECTOR_LABEL_OFFSET_X = -0.8;
const VECTOR_LABEL_OFFSET_Y = 1.0;
const PROMPT_MATRIX = '\\left[ \\begin{matrix} -3 \\\\ -3 \\end{matrix} \\right]';

const createDragVector = createDragTargetScene<Record<string, never>>({
  question: 'drag-vector',
  target: CORRECT,
  start: START,
  margin: MARGIN,
  labelLatex: PROMPT_MATRIX,
  labelPoint: (dot: Point2): Vector3Tuple => [
    dot.x + VECTOR_LABEL_OFFSET_X,
    dot.y + VECTOR_LABEL_OFFSET_Y,
    0,
  ],
  gradedLabelPoint: (tip): Vector3Tuple => [tip[0] - LABEL_OFFSET_X, tip[1] + LABEL_OFFSET_Y, 0],
  wrongFeedback: ['Not quite.', 'The green arrow shows the target vector.'],
  createExtra: () => ({}),

  reveal: (ctx, { scene, plane, origin, correctTip }) => {
    addComponentGuides({
      scene,
      plane,
      origin,
      tip: correctTip,
      vector: CORRECT,
      labelDirections: [DOWN, LEFT],
      liveScene: () => ctx.scene,
    });
  },

  probes: (ctx: DragTargetCtx<Record<string, never>>) => ({
    layoutInfo: () => {
      // Measurement aid: label box (world units) + visible dot radius so tests can
      // assert the floating label clears the dot. World units (grid ≈ frame/8).
      const l = ctx.label;
      const d = ctx.dot;
      if (!l || !d) return null;
      const c = l.getCenter();
      return {
        labelCenter: { x: c[0], y: c[1] },
        labelHalfW: l.getWidth() / 2,
        labelHalfH: l.getHeight() / 2,
        dotRadius: d.getRadius(),
      };
    },
  }),
});

/** The DragVector question, addressable by the shell/catalog. */
export const dragVector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-1/drag-vector',
  title: 'Drag the vector to its label',
  // The prose the host renders. Moved out of the shell hardcode and out of the canvas
  // under the content-as-data model: the host renders `prompt` (markdown + LaTeX); the
  // scene keeps only its intrinsic in-canvas vector label, not duplicate prose.
  prompt: 'Drag the vector into the correct position to match its label',
  mount: createDragVector,
});
