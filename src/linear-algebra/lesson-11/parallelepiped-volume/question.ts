import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\text{Volume} = \\text{Base Area} \\times \\text{Height}$', isCorrect: true },
  {
    text: '$\\text{Volume} = \\text{Base Area} \\times \\text{Length of Diagonal}$',
    isCorrect: false,
  },
] as const;

export const parallelepipedVolume = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-11/parallelepiped-volume',
  title: 'The volume of a parallelepiped',
  prompt: 'How is the volume of a parallelepiped calculated?',
  options,
});
