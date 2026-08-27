import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/parallelepiped-volume.webp?no-inline';

const matchPairs = [
  {
    left: '$\\text{Height}$',
    right:
      'Length of projection of $\\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$ onto $\\vec{p}$',
  },
  { left: '$\\text{Base Area}$', right: 'Length of $\\vec{p}$' },
] as const;

export const parallelepipedVolumeMethods = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-11/parallelepiped-volume-methods',
  title: 'Two ways to calculate a parallelepiped volume',
  prompt: [
    'The image shows vectors $\\vec{v}$, $\\vec{w}$ and $\\vec{p}$, where $\\vec{p} = \\vec{v} \\times \\vec{w}$. A parallelepiped is constructed using $\\vec{v}$, $\\vec{w}$ and a third vector $\\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$.',
    'Consider two methods for calculating the volume of the displayed parallelepiped:',
    '**Method A**',
    '$\\text{Volume} = \\text{Base Area} \\times \\text{Height}$',
    '**Method B**',
    '$\\text{Volume} = \\vec{p} \\cdot \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$',
    '$= (\\text{Length of projection of } \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix} \\text{ onto } \\vec{p}) \\times (\\text{Length of } \\vec{p})$',
    'Match the components of the calculation in Method A with their corresponding components in Method B.',
  ].join('\n\n'),
  figure: {
    kind: 'image',
    src: figure,
    alt: 'A parallelepiped built from v, w and a third vector, with p perpendicular to the v-w base',
  },
  explanation: {
    kind: 'text',
    text: [
      'In Method A:',
      [
        '- The base area is the area of the parallelogram formed by $\\vec{v}$ and $\\vec{w}$.',
        '- The height is the perpendicular distance from this base to the opposite face.',
      ].join('\n'),
      'In Method B:',
      [
        '- The length of $\\vec{p}$ is equal to $\\vec{v} \\times \\vec{w}$, which is equal to the area of the parallelogram formed by $\\vec{v}$ and $\\vec{w}$ – the base area.',
        '- The projection of $\\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$ onto $\\vec{p}$ gives the height of the parallelepiped, as $\\vec{p}$ is perpendicular to the base.',
      ].join('\n'),
    ].join('\n\n'),
  },
  matchPairs,
});
