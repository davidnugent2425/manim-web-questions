import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: 'The base area of the parallelogram joining $\\vec{v}$ and $\\vec{w}$',
    isCorrect: true,
  },
  { text: 'The sum of the lengths of $\\vec{v}$ and $\\vec{w}$', isCorrect: false },
] as const;

export const crossProductLength = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-11/cross-product-length',
  title: 'The length of a 3D cross product',
  prompt:
    'Which of the following equals the length of the 3D cross product $\\vec{p} = \\vec{v} \\times \\vec{w}$?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/eu6i7WJeinw?start=311&end=336',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
