import { defineQuestion } from '@/lib/question';

const matchPairs = [
  { left: '$A$', right: 'Transformation Matrix' },
  { left: '$\\lambda$', right: 'Eigenvalue' },
  { left: '$I$', right: 'Identity matrix' },
  { left: '$\\vec{v}$', right: 'Eigenvector' },
] as const;

export const eigenvectorEquationComponents = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-14/eigenvector-equation-components',
  title: 'The parts of the eigenvector equation',
  prompt:
    'Match the components of the eigenvector equation $A\\vec{v} = \\lambda I \\vec{v}$ with their description',
  matchPairs,
});
