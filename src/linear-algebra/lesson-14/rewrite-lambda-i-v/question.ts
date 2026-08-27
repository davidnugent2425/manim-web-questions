import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} \\lambda & 0 \\\\ 0 & \\lambda \\end{bmatrix}\\vec{v}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} 0 & \\lambda \\\\ \\lambda & 0 \\end{bmatrix}\\vec{v}$',
    isCorrect: false,
  },
] as const;

export const rewriteLambdaIV = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-14/rewrite-lambda-i-v',
  title: 'Rewriting the scaled identity',
  prompt:
    'Which of the following is the correct way of re-writing $\\lambda I \\vec{v}$, where $\\vec{v}$ is a 2D vector?',
  explanation: {
    kind: 'text',
    text: [
      'The identity matrix $I$ in 2D is $\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$.',
      'When we multiply this by $\\lambda$, we get $\\begin{bmatrix} \\lambda & 0 \\\\ 0 & \\lambda \\end{bmatrix}$.',
    ].join('\n\n'),
  },
  options,
});
