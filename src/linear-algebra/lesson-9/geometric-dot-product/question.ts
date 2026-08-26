import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$\\text{Length of } (\\vec{w} \\text{ projected onto } \\vec{v})\\times\\text{Length of } \\vec{v}$',
    isCorrect: true,
  },
  {
    text: '$\\text{Length of } (\\vec{w} \\text{ projected onto } \\vec{v})\\times\\text{Length of } \\vec{w}$',
    isCorrect: false,
  },
] as const;

export const geometricDotProduct = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-9/geometric-dot-product',
  title: 'The geometric dot product',
  prompt:
    'Which of the following is the correct geometric calculation of $\\vec{v} \\cdot \\vec{w}$?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/LyGKycYT2v0?start=84&end=113',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
