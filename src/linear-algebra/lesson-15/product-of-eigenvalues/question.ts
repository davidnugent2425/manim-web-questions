import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$7$', isCorrect: true },
  { text: '$1$', isCorrect: false },
  { text: '$-7$', isCorrect: false },
] as const;

export const productOfEigenvalues = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-15/product-of-eigenvalues',
  title: 'The product of the eigenvalues',
  prompt:
    'What is the product, $p$, of the eigenvalues of the transformation $\\begin{bmatrix} 4 & -3 \\\\ 5 & -2 \\end{bmatrix}$?',
  explanation: {
    kind: 'text',
    text: [
      'The product of the eigenvalues, $p$, is equal to the determinant of the matrix.',
      'For a 2x2 matrix $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$, the determinant is $ad - bc$.',
      'In this case: $(4)(-2) - (-3)(5) = -8 - (-15) = -8 + 15 = 7$',
    ].join('\n\n'),
  },
  options,
});
