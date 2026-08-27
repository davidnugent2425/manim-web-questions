import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/what-is-cross-product.webp?no-inline';

const options = [
  { text: '$4$', isCorrect: true },
  { text: '$-4$', isCorrect: false },
  { text: '$2$', isCorrect: false },
  { text: '$-2$', isCorrect: false },
] as const;

export const whatIsCrossProduct = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-10/what-is-cross-product',
  title: 'The value of a cross product',
  prompt: 'What is $\\vec{v} \\times \\vec{w}$?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'Two vectors spanning a 2 by 2 parallelogram, with v to the right of w',
  },
  explanation: {
    kind: 'text',
    text: [
      'The magnitude of $\\vec{v} \\times \\vec{w}$ is equal to the area of the parallelogram spanned by $\\vec{v}$ and $\\vec{w}$.',
      'The area of this parallelogram is $2 \\times 2 = 4$.',
      "The sign is positive because $\\vec{v}$ is to the right of $\\vec{w}$. Remember, $\\vec{v} \\times \\vec{w}$ is positive when $\\vec{v}$ is to the right of $\\vec{w}$, and negative when it's to the left.",
      'Therefore, $\\vec{v} \\times \\vec{w} = 4$.',
    ].join('\n\n'),
  },
  options,
});
