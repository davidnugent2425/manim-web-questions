import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$3$', isCorrect: true },
  { text: '$2.5$', isCorrect: false },
  { text: '$-22$', isCorrect: false },
] as const;

export const meanOfEigenvalues = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-15/mean-of-eigenvalues',
  title: 'The mean of the eigenvalues',
  prompt:
    'What is the mean, $m$, of the eigenvalues of the transformation $\\begin{bmatrix} -2 & 3 \\\\ 2 & 8 \\end{bmatrix}$?',
  explanation: {
    kind: 'text',
    text: [
      'The mean of the eigenvalues, $m$, is equal to half the trace of the matrix.',
      'The trace is the sum of the diagonal elements: $-2 + 8 = 6$',
      'Therefore, $m = \\frac{6}{2} = 3$',
    ].join('\n\n'),
  },
  options,
});
