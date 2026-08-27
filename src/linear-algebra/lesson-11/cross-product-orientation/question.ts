import { defineQuestion } from '@/lib/question';

const options = [
  { text: 'Perpendicular to both', isCorrect: true },
  { text: 'Parallel to both', isCorrect: false },
] as const;

export const crossProductOrientation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-11/cross-product-orientation',
  title: 'How a 3D cross product is oriented',
  prompt:
    'How is the 3D cross product $\\vec{p} = \\vec{v} \\times \\vec{w}$ positioned relative to $\\vec{v}$ and $\\vec{w}$?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/eu6i7WJeinw?start=350&end=365',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
