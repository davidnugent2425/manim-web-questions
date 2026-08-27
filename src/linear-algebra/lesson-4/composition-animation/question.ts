// MultipleChoiceQuestion — the lesson-4 "which composition is this animation" item. Pure
// data: the host renders the options plus the typed figure, and grades against
// `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';
import twoTransformations from '@/assets/figures/two-transformations.mp4?no-inline';

const options = [
  {
    text: '$\\begin{bmatrix} 1 & -2 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} 0 & 2 \\\\ 1 & 0 \\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} 0 & 2 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} 1 & -2 \\\\ 1 & 0 \\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const compositionAnimation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-4/composition-animation',
  title: 'The composition behind two transformations',
  prompt: 'Which of the transformations correctly represents the animation shown?',
  figure: {
    kind: 'video',
    src: twoTransformations,
    // Describes the figure without answering the question it is asked about.
    alt: 'A 2D grid animated through two transformations, one after the other',
  },
  explanation: {
    kind: 'text',
    text: [
      '$\\hat{\\imath}$ lands at the position $\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$ after the first transformation, meaning the first transformation must be of the form $\\begin{bmatrix} 0 & ? \\\\ 1 & ? \\end{bmatrix}$.',
      'In composite transformations of the form $AB$, $B$ is the first transformation, so the answer must be of the form $\\begin{bmatrix} ? & ? \\\\ ? & ? \\end{bmatrix}\\begin{bmatrix} 0 & ? \\\\ 1 & ? \\end{bmatrix}$.',
      'Of the possible answers, $\\begin{bmatrix} 1 & -2 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} 0 & 2 \\\\ 1 & 0 \\end{bmatrix}$ fits this form.',
    ].join('\n\n'),
  },
  options,
});
