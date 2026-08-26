// MultipleChoiceQuestion (select all that apply) — the lesson-2 "which are linear
// combinations" item. Pure data: the host renders the options and grades the chosen set
// against every `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$a\\vec{v} + b\\vec{w}$', isCorrect: true },
  { text: '$\\vec{v} + \\vec{w}$', isCorrect: true },
  { text: '$a\\vec{v} \\times b\\vec{w}$', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const linearCombinations = defineQuestion({
  type: 'multiple-choice',
  selection: 'multiple',
  id: 'linear-algebra/lesson-2/linear-combinations',
  title: 'Which are linear combinations',
  prompt:
    'Which of the following are linear combinations of the vectors $\\vec{v}$ and $\\vec{w}$?',
  explanation: {
    kind: 'text',
    text: [
      'A linear combination is a sum of scaled vectors, so each option comes down to whether the two vectors are scaled and **added**.',
      '$a\\vec{v} + b\\vec{w}$: $\\vec{v}$ is scaled by $a$, $\\vec{w}$ is scaled by $b$, and they are added together.',
      '$\\vec{v} + \\vec{w}$: both vectors are scaled by $1$, and they are added together.',
      '$a\\vec{v} \\times b\\vec{w}$: $\\vec{v}$ is scaled by $a$ and $\\vec{w}$ by $b$, but they are **multiplied** rather than added.',
    ].join('\n\n'),
  },
  options,
});
