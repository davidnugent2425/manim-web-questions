import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}$', isCorrect: false },
] as const;

export const identityTransformation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-7/identity-transformation',
  title: 'The identity transformation',
  prompt: 'Which of the following is the identity transformation?',
  explanation: {
    kind: 'text',
    text: [
      'The identity transformation is represented by the identity matrix.',
      'In 2D, this is a 2x2 matrix with 1s on the main diagonal and 0s elsewhere:',
      '$\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$',
    ].join('\n\n'),
  },
  options,
});
