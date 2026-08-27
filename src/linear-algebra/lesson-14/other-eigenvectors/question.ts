import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/other-eigenvectors.mp4?no-inline';

const options = [
  { text: '$\\begin{bmatrix} -2 \\\\ 2 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} 4 \\\\ -4 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}$', isCorrect: false },
  { text: '$\\begin{bmatrix} 3 \\\\ -2 \\end{bmatrix}$', isCorrect: false },
] as const;

export const otherEigenvectors = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-14/other-eigenvectors',
  title: 'Other eigenvectors of a transformation',
  prompt:
    'The plot shows a transformation performed on one of its eigenvectors. Which of the following are also eigenvectors?',
  selection: 'multiple',
  figure: {
    kind: 'video',
    src: figure,
    alt: 'An animated transformation scaling the eigenvector [1, -1] along its own span',
  },
  explanation: {
    kind: 'text',
    text: [
      'Any vectors that are scalar multiples of an eigenvector are also eigenvectors.',
      '$\\begin{bmatrix} -2 \\\\ 2 \\end{bmatrix}$ and $\\begin{bmatrix} 4 \\\\ -4 \\end{bmatrix}$ are scalar multiples of the eigenvector $\\vec{w}$ ($\\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix}$). Hence, they are also eigenvectors.',
    ].join('\n\n'),
  },
  options,
});
