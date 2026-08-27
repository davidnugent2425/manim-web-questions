import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$(A - \\lambda I) \\vec{v} = 0$', isCorrect: true },
  { text: '$(A + \\lambda I) \\vec{v} = 0$', isCorrect: false },
] as const;

export const eigenvectorEquationRearranged = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-14/eigenvector-equation-rearranged',
  title: 'Rearranging the eigenvector equation',
  prompt: 'Which of the following is equal to $A\\vec{v} = \\lambda I \\vec{v}$?',
  explanation: {
    kind: 'text',
    text: [
      'To get from $A\\vec{v} = \\lambda I \\vec{v}$ to $(A - \\lambda I) \\vec{v} = 0$:',
      'Subtract $\\lambda I \\vec{v}$ from both sides of $A\\vec{v} = \\lambda I \\vec{v}$:',
      '$A\\vec{v} - \\lambda I \\vec{v} = 0$',
      'Factor out $\\vec{v}$:',
      '$(A - \\lambda I) \\vec{v} = 0$',
    ].join('\n\n'),
  },
  options,
});
