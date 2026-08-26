import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\begin{bmatrix} 2 \\\\ 3 \\end{bmatrix} \\cdot \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$',
    isCorrect: true,
  },
  {
    text: '$\\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix} \\cdot \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$',
    isCorrect: false,
  },
] as const;

export const dotProductAsMatrixProduct = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-9/dot-product-as-matrix-product',
  title: 'A dot product as a matrix product',
  prompt: [
    'Which of the following is the dot-product equivalent of the matrix-vector product shown?',
    '$\\begin{bmatrix} 2 & 3 \\end{bmatrix} \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$',
  ].join('\n\n'),
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/LyGKycYT2v0?start=709&end=727',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
