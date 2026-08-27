import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} 1 & 3 \\\\ 4 & 2 \\end{bmatrix}^{-1}\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}\\begin{bmatrix} 1 & 3 \\\\ 4 & 2 \\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} 1 & 3 \\\\ 4 & 2 \\end{bmatrix}\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}\\begin{bmatrix} 1 & 3 \\\\ 4 & 2 \\end{bmatrix}^{-1}$',
    isCorrect: false,
  },
] as const;

export const conjugatedTransformation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-13/conjugated-transformation',
  title: 'A transformation in another basis',
  prompt:
    'The matrix $\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ performs a transformation of 180 degrees in the standard basis of $\\hat{\\imath}$ and $\\hat{\\jmath}$. Which of the following performs a 180 degree transformation in a co-ordinate system which has the basis vectors $\\begin{bmatrix} 1 \\\\ 4 \\end{bmatrix}$ and $\\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix}$?',
  explanation: {
    kind: 'text',
    text: [
      'To translate a transformation matrix from one basis to another, we use the formula $A^{-1}MA$, where:',
      [
        '- $A$ is the change of basis matrix ($\\begin{bmatrix} 1 & 3 \\\\ 4 & 2 \\end{bmatrix}$)',
        '- $M$ is the transformation matrix in the standard basis ($\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$)',
        '- $A^{-1}$ is the inverse change of basis matrix',
      ].join('\n'),
      'This formula first changes to the standard basis, applies the transformation, then changes back to the new basis.',
    ].join('\n\n'),
  },
  options,
});
