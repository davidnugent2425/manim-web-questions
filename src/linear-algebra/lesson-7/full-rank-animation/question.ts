import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/is-it-full-rank.mp4?no-inline';

const options = [
  { text: 'Yes', isCorrect: true },
  { text: 'No', isCorrect: false },
] as const;

export const fullRankAnimation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-7/full-rank-animation',
  title: 'Whether a transformation is full rank',
  prompt: 'Is the transformation shown in the animation full rank?',
  figure: {
    kind: 'video',
    src: figure,
    alt: 'An animated transformation preserving the two-dimensional nature of a plane',
  },
  explanation: {
    kind: 'text',
    text: [
      'The animation shows the transformation preserving the 2D nature of the space, not collapsing it to a lower dimension.',
      'This indicates that the transformation is indeed full rank (rank 2).',
    ].join('\n\n'),
  },
  options,
});
