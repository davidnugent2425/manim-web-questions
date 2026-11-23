// Resolves the built package through its own `exports`, the way a NodeNext consumer does.
import type {
  GradeResult,
  QuestionMount,
  SceneApi,
  SceneState,
} from '@davidnugent2425/manim-web-questions';

const verdict: GradeResult = { ok: true, correct: [1, 0] };
const state: SceneState = { kind: 'graded', result: verdict };

export type { QuestionMount, SceneApi };
export { state, verdict };
