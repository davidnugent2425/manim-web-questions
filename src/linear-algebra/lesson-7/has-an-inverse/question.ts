import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/transform-animation.mp4?no-inline';

const options = [
  { text: 'Yes', isCorrect: false },
  { text: 'No', isCorrect: true },
] as const;

export const hasAnInverse = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-7/has-an-inverse',
  title: 'Whether a transformation has an inverse',
  prompt: 'Does the transformation shown have an inverse?',
  figure: {
    kind: 'video',
    src: figure,
    alt: 'An animated transformation that squashes a plane onto a line',
  },
  explanation: {
    kind: 'text',
    text: [
      "A transformation has an inverse if it's reversible, i.e., if you can undo its effects using a transformation.",
      'The animation shows a transformation that squashes the 2D plane onto a single line. This loses information about the second dimension, making it impossible to reverse.',
      'Therefore, this transformation does not have an inverse.',
    ].join('\n\n'),
  },
  options,
});
