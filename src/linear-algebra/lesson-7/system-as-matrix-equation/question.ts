import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} 2 & 3 & 2 \\\\ 4 & -3 & 1 \\\\ 9 & 1 & -1 \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix} = \\begin{bmatrix} 10 \\\\ 5 \\\\ 8 \\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} 2 & 3 & 2 \\\\ 4 & -3 & 1 \\\\ 9 & 1 & -1 \\end{bmatrix}\\begin{bmatrix} 10 \\\\ 5 \\\\ 8 \\end{bmatrix} = \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

export const systemAsMatrixEquation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-7/system-as-matrix-equation',
  title: 'A system of equations as a matrix equation',
  prompt: [
    "Here's a linear system of equations:",
    '$2x + 3y + 2z = 10$',
    '$4x - 3y + z = 5$',
    '$9x + y - z = 8$',
    'Which matrix-based equation is an equivalent way of writing this system?',
  ].join('\n\n'),
  explanation: {
    kind: 'text',
    text: [
      'To convert a system of linear equations to matrix form, we follow these steps:',
      [
        '1. The coefficients of x, y, and z form the columns of the matrix on the left.',
        '2. The variables x, y, and z form a column vector on the right of this matrix.',
        '3. The constants on the right side of the equations form a column vector on the right side of the equation.',
      ].join('\n'),
      'This results in the matrix equation $A\\vec{x} = \\vec{b}$, where A is the coefficient matrix, $\\vec{x}$ is the variable vector, and $\\vec{b}$ is the constant vector.',
    ].join('\n\n'),
  },
  options,
});
