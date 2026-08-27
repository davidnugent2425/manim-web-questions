import { defineQuestion } from '@/lib/question';

const matchPairs = [
  { left: '$\\frac{a + d}{2}$', right: '$m$' },
  { left: '$ad - bc$', right: '$p$' },
  { left: '$\\lambda_1$, $\\lambda_2$', right: '$m \\pm \\sqrt{m^2 - p}$' },
] as const;

export const eigenvalueTrickTerms = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-15/eigenvalue-trick-terms',
  title: 'The terms of the eigenvalue trick',
  prompt:
    '$\\lambda_1$, $\\lambda_2$ are the eigenvalues of a transformation $A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$, $m$ is the mean of the eigenvalues and $p$ is their product. Match the items on the left with their equivalent on the right',
  matchPairs,
});
