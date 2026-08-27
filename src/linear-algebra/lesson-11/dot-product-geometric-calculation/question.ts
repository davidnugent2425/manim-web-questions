import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$(\\text{Length of } \\vec{w} \\text{ projected onto } \\vec{v})\\times(\\text{Length of } \\vec{v})$',
    isCorrect: true,
  },
  {
    text: '$(\\text{Length of } \\vec{v} \\text{ projected onto } \\vec{w})\\times(\\text{Length of } \\vec{w})$',
    isCorrect: false,
  },
] as const;

export const dotProductGeometricCalculation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-11/dot-product-geometric-calculation',
  title: 'The geometric calculation of a dot product',
  prompt:
    'Which of the following is the correct geometric calculation of $\\vec{v} \\cdot \\vec{w}$?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/LyGKycYT2v0?start=84&end=113',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
