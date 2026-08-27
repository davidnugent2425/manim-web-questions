// MultipleChoiceQuestion — the lesson-3 "why is this not linear" item. Pure data: the host
// renders the options plus the typed figure, and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/non-linear-transformation.mp4?no-inline';

const options = [
  { text: 'The origin moves', isCorrect: true },
  { text: 'The grid lines remain parallel', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const nonLinearTransformation = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-3/non-linear-transformation',
  title: 'Spotting a non-linear transformation',
  prompt:
    'This animation shows a transformation being performed on a 2D plane. How do we know it is not a linear transformation?',
  figure: {
    kind: 'video',
    src: figure,
    // Describes the figure without answering the question it is asked about.
    alt: 'An animated transformation of a 2D grid',
  },
  explanation: {
    kind: 'text',
    text: [
      'For a transformation to be considered linear, the **origin must not move** and the **grid lines must remain parallel**.',
      'In the transformation shown, the grid lines do remain parallel, but the origin moves to the left.',
    ].join('\n\n'),
  },
  options,
});
