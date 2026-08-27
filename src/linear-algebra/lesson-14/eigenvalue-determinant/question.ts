import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\text{det}(A - \\lambda I) = 0$', isCorrect: true },
  { text: '$\\text{det}(A - \\lambda I) \\neq 0$', isCorrect: false },
] as const;

export const eigenvalueDeterminant = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-14/eigenvalue-determinant',
  title: 'The determinant condition for an eigenvalue',
  prompt:
    'If you know that $(A - \\lambda I) \\vec{v} = 0$ and $\\vec{v} \\neq \\vec{0}$, what can you derive about the transformation $(A - \\lambda I)$?',
  explanation: {
    kind: 'text',
    text: [
      'When a non-zero vector $\\vec{v}$ is transformed to the zero vector by a matrix $(A - \\lambda I)$, the transformation squishes space onto a lower dimension.',
      'This squishing of space onto a lower dimension occurs only when the determinant of the matrix is zero.',
      'Therefore, if $(A - \\lambda I) \\vec{v} = 0$ and $\\vec{v} \\neq \\vec{0}$, then $\\text{det}(A - \\lambda I) = 0$.',
    ].join('\n\n'),
  },
  options,
});
