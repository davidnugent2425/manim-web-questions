import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/transformed-parallelogram-numbered.webp?no-inline';

const options = [
  {
    text: '$\\text{det}\\left(\\begin{bmatrix} 2 & 3 \\\\ -2 & 2 \\end{bmatrix}\\right)$',
    isCorrect: true,
  },
  {
    text: '$\\text{det}\\left(\\begin{bmatrix} -1 & 3 \\\\ 2 & 2 \\end{bmatrix}\\right)$',
    isCorrect: false,
  },
] as const;

export const parallelogramAsDeterminant = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/parallelogram-as-determinant',
  title: 'The area of a transformed parallelogram',
  prompt:
    'The plot shows $\\hat{\\imath}$, $\\hat{\\jmath}$ and a vector $\\vec{v}$ after a transformation $A$ was applied. Which of the following is equal to the area of the parallelogram shown?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A transformed parallelogram with numbered coordinate lines',
  },
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/jBsC34PxzoM?start=530&end=550',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
