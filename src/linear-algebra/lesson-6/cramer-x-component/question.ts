import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/transformed-vector.webp?no-inline';

const options = [
  {
    text: '$\\frac{\\text{det}\\left(\\begin{bmatrix} 3 & -1 \\\\ 2 & 2 \\end{bmatrix}\\right)}{\\text{det}\\left(\\begin{bmatrix} 2 & -1 \\\\ -2 & 2 \\end{bmatrix}\\right)}$',
    isCorrect: true,
  },
  {
    text: '$\\frac{\\text{det}\\left(\\begin{bmatrix} 2 & 3 \\\\ -2 & 2 \\end{bmatrix}\\right)}{\\text{det}\\left(\\begin{bmatrix} 2 & -1 \\\\ -2 & 2 \\end{bmatrix}\\right)}$',
    isCorrect: false,
  },
] as const;

export const cramerXComponent = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/cramer-x-component',
  title: 'Recovering the x component with determinants',
  prompt:
    'The plot shows a vector $\\vec{v}$ after a transformation by matrix $A = \\begin{bmatrix} 2 & -1 \\\\ -2 & 2 \\end{bmatrix}$. Which of the following is equal to the $x$ component of $\\vec{v}$ before the transformation?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A transformed vector and the basis vectors used to recover its original component',
  },
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/jBsC34PxzoM?start=565&end=618',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
