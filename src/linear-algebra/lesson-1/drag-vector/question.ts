// DragVector — "drag the blue dot to match its vector label". The draggable answer, the
// grading, and the reveal choreography come from the shared drag-target scene; what is
// left here is this question's parameters and its green dashed component guides.
import { DashedLine, DOWN, LEFT, type Vector3Tuple } from 'manim-web';
import { FONT, PALETTE } from '@/lib/theme';
import type { Point2 } from '@/lib/coords';
import { renderMathTex } from '@/lib/mathtex';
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
const COMP_BUFF = 0.25; // clearance between a component label and its dashed guide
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
    // Green dashed component guides, with their component labels beside them (rendered
    // async, popped in shortly).
    const dashX = new DashedLine({ start: origin, end: plane.c2p(CORRECT[0], 0) }).setColor(
      PALETTE.correct,
    );
    const dashY = new DashedLine({ start: plane.c2p(CORRECT[0], 0), end: correctTip }).setColor(
      PALETTE.correct,
    );
    scene.add(dashX, dashY);

    const guides: [DashedLine, typeof DOWN, number][] = [
      [dashX, DOWN, CORRECT[0]],
      [dashY, LEFT, CORRECT[1]],
    ];
    for (const [guide, direction, component] of guides) {
      void renderMathTex({
        latex: String(component),
        color: PALETTE.correct,
        fontSize: FONT.component,
      }).then((label) => {
        label.nextTo(guide, direction, COMP_BUFF);
        ctx.scene?.add(label);
        ctx.scene?.render();
      });
    }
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
