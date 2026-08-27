import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/3d-cross-product.webp?no-inline';

const options = [
  { text: '$\\vec{a}$', isCorrect: true },
  { text: '$\\vec{b}$', isCorrect: false },
] as const;

export const crossProductDirection = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-10/cross-product-direction',
  title: 'The direction of a 3D cross product',
  prompt: 'Which of the vectors $\\vec{a}$ or $\\vec{b}$ represents $\\vec{w} \\times \\vec{v}$?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'Two 3D vectors v and w, with candidate vectors a and b perpendicular to both, pointing in opposite directions',
  },
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/eu6i7WJeinw?start=350&end=365',
    label:
      'The video will begin at the section relevant to the answer. Note that the video shows v × w, while this question asked for w × v:',
  },
  options,
});
