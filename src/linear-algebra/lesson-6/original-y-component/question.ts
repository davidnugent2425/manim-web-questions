import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/transformed-parallelogram.webp?no-inline';

const options = [
  {
    text: '$\\frac{\\text{Area of parallelogram}}{ \\text{det}(A)}$',
    isCorrect: true,
  },
  {
    text: '$\\frac{\\text{det}(A)}{\\text{Area of parallelogram}}$',
    isCorrect: false,
  },
] as const;

export const originalYComponent = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-6/original-y-component',
  title: 'Recovering a component before a transformation',
  prompt:
    'The plot shows $\\hat{\\imath}$, $\\hat{\\jmath}$ and a vector $\\vec{v}$ after a transformation $A$ was applied. Considering the parallelogram shown, which of the following equals the $y$ component of $\\vec{v}$ before the transformation?',
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A transformed parallelogram spanned by the transformed unit horizontal vector and a transformed vector',
  },
  explanation: {
    kind: 'text',
    text: [
      'Before the transformation, the area of the parallelogram spanned by $\\hat{\\imath}$ and $\\vec{v}$ is $y$.',
      'The determinant of a transformation corresponds to how much it scales space.',
      'Hence, to find the original area (which equals $y$), we divide the area of the parallelogram after the transformation by the determinant of the transformation.',
    ].join('\n\n'),
  },
  options,
});
