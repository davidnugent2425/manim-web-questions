import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/signed-area-parallelogram.webp?no-inline';

const options = [
  {
    text: '$\\text{det}\\left(\\begin{bmatrix} -1 & 3 \\\\ 2 & 2 \\end{bmatrix}\\right)$',
    isCorrect: false,
  },
  {
    text: '$\\text{det}\\left(\\begin{bmatrix} 3 & -1 \\\\ 2 & 2 \\end{bmatrix}\\right)$',
    isCorrect: true,
  },
] as const;

export const signedArea = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/signed-area',
  title: 'The signed area of a transformed parallelogram',
  prompt:
    'The plot shows $\\hat{\\imath}$, $\\hat{\\jmath}$ and a vector $\\vec{v}$ after a transformation $A$ was applied. Which of the following is equal to the signed area of the parallelogram shown?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A transformed parallelogram with coordinate lines showing orientation',
  },
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/jBsC34PxzoM?start=593&end=605',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
