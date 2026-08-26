// MultipleChoiceQuestion — the lesson-4 "how do you calculate the rightmost column" item.
// Pure data: the host renders the options and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} 1 & 2 \\\\ -2 & -1 \\end{bmatrix}\\begin{bmatrix} -3 \\\\ 4 \\end{bmatrix}$',
    isCorrect: false,
  },
  {
    text: '$\\begin{bmatrix} 1 & 2 \\\\ -2 & -1 \\end{bmatrix}\\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} -3 & 3 \\\\ 4 & 1 \\end{bmatrix}\\begin{bmatrix} 1 \\\\ -2 \\end{bmatrix}$',
    isCorrect: false,
  },
  {
    text: '$\\begin{bmatrix} -3 & 3 \\\\ 4 & 1 \\end{bmatrix}\\begin{bmatrix} 2 \\\\ -1 \\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const rightmostColumn = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-4/rightmost-column',
  title: 'The rightmost column of a product',
  prompt: [
    'How do you calculate the rightmost column of the matrix shown?',
    '$\\begin{bmatrix} 1 & 2 \\\\ -2 & -1 \\end{bmatrix}\\begin{bmatrix} -3 & 3 \\\\ 4 & 1 \\end{bmatrix} = \\begin{bmatrix} ? & ? \\\\ ? & ? \\end{bmatrix}$',
  ].join('\n\n'),
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/XkY2DOUCWMU?start=357&end=420',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
