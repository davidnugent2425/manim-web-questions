// MultipleChoiceQuestion (select all that apply) — the lesson-3 "which transformations
// collapse space onto a line" item. Pure data: the host renders the options and grades the
// chosen set against every `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\begin{bmatrix}2 & 4 \\\\ 2 & 4\\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix}4 & -4 \\\\ 2 & -2\\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix}4 & 4 \\\\ 2 & -2\\end{bmatrix}$', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const collapseToALine = defineQuestion({
  type: 'multiple-choice',
  selection: 'multiple',
  id: 'linear-algebra/lesson-3/collapse-to-a-line',
  title: 'Transformations that collapse space onto a line',
  prompt:
    'Given the basis vectors $\\hat{\\imath} = \\begin{bmatrix}1 \\\\ 0\\end{bmatrix}$ and $\\hat{\\jmath} = \\begin{bmatrix}0 \\\\ 1\\end{bmatrix}$, which of the following transformations will place every vector on one line?',
  explanation: {
    kind: 'text',
    text: [
      'The transformation $\\begin{bmatrix}2 & 4 \\\\ 2 & 4\\end{bmatrix}$ places the basis vectors $\\hat{\\imath}$ and $\\hat{\\jmath}$ in a co-linear position. Any transformed vector is a combination of these co-linear vectors, and hence will also be on the same line.',
      'The transformation $\\begin{bmatrix}4 & -4 \\\\ 2 & -2\\end{bmatrix}$ has the same effect, but results in a different line.',
    ].join('\n\n'),
  },
  options,
});
