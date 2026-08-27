// MultipleChoiceQuestion — the lesson-3 "which matrix is this animation" item. Pure data:
// the host renders the options plus the typed figure, and grades against
// `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';
import transformAnimation from '@/assets/figures/transform-animation.mp4?no-inline';

const options = [
  { text: '$\\begin{bmatrix}2 & -2 \\\\ -2 & 2 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix}-2 & 2 \\\\ 2 & -2 \\end{bmatrix}$', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const transformMatrix = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-3/transform-matrix',
  title: 'The matrix behind a transformation',
  prompt: 'Which of these matrices represents the transformation shown in the animation?',
  figure: {
    kind: 'video',
    src: transformAnimation,
    // Describes the figure without answering the question it is asked about.
    alt: 'An animated transformation of a 2D grid',
  },
  explanation: {
    kind: 'text',
    text: [
      'The first column of a 2D transformation matrix is the place where $\\hat{\\imath}$ lands and the second column is the place where $\\hat{\\jmath}$ lands.',
      'In the transformation shown, $\\hat{\\imath}$ lands at $\\begin{bmatrix} 2 \\\\ -2 \\end{bmatrix}$ and $\\hat{\\jmath}$ lands at $\\begin{bmatrix} -2 \\\\ 2 \\end{bmatrix}$.',
      'So the transformation is $\\begin{bmatrix}2 & -2 \\\\ -2 & 2 \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  options,
});
