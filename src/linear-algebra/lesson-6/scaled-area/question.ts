import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/parallelogram-area-x.webp?no-inline';

const options = [
  { text: '$3x$', isCorrect: true },
  { text: '$-3x$', isCorrect: false },
  { text: '$3y$', isCorrect: false },
  { text: '$-3y$', isCorrect: false },
] as const;

export const scaledArea = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/scaled-area',
  title: 'Area after a transformation',
  prompt: [
    'Consider the parallelogram shown. What would its area be after the following transformation is applied:',
    '$\\begin{bmatrix} 3 & 0 \\\\ 0 & 1 \\end{bmatrix}$',
  ].join('\n\n'),
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A parallelogram spanned by the unit vertical vector and a vector with vertical component y',
  },
  explanation: {
    kind: 'text',
    text: [
      'The area of a parallelogram after a transformation is equal to the original area multiplied by the determinant of the transformation matrix.',
      'The determinant of a 2x2 matrix $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$ is given by $ad - bc$. For the given matrix $\\begin{bmatrix} 3 & 0 \\\\ 0 & 1 \\end{bmatrix}$, the determinant is $(3 \\times 1) - (0 \\times 0) = 3$.',
      'The original area of the parallelogram is the $x$, as its base is $\\hat{\\jmath}$ (with length 1) and its height is $x$.',
      'Therefore, after the transformation, the new area will be 3 times the original area: $3 \\times x = 3x$.',
    ].join('\n\n'),
  },
  options,
});
