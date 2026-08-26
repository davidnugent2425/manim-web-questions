import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$ad - bc$', isCorrect: true },
  { text: '$ab - cd$', isCorrect: false },
] as const;

export const determinantFormula = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/determinant-formula',
  title: 'The determinant formula',
  prompt:
    'Which is the correct formula for calculating the determinant of a matrix $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$?',
  options,
});
