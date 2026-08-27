import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/what-are-eigenvalues.mp4?no-inline';

const matchPairs = [
  { left: '$\\vec{v}$', right: '$4$' },
  { left: '$\\vec{w}$', right: '$2$' },
] as const;

export const whatAreEigenvalues = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-14/what-are-eigenvalues',
  title: 'Eigenvectors and their eigenvalues',
  prompt:
    'The animation shows a transformation performed on two eigenvectors. Match the eigenvectors with their corresponding eigenvalues.',
  figure: {
    kind: 'video',
    src: figure,
    alt: 'An animated transformation scaling two eigenvectors by different factors',
  },
  explanation: {
    kind: 'text',
    text: [
      'The eigenvalue of an eigenvector is the factor by which it is scaled during the transformation.',
      "**For $\\vec{v}$:** It starts at $\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$ and ends at $\\begin{bmatrix} 4 \\\\ 4 \\end{bmatrix}$. It's scaled by a factor of 4, so its eigenvalue is 4.",
      "**For $\\vec{w}$:** It starts at $\\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix}$ and ends at $\\begin{bmatrix} 2 \\\\ -2 \\end{bmatrix}$. It's scaled by a factor of 2, so its eigenvalue is 2.",
    ].join('\n\n'),
  },
  matchPairs,
});
