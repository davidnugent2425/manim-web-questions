import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import type { Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

/** î lands at (-3,0) and ĵ at (3,-1): the other system's basis vectors, read in the
 * standard basis. */
const TARGET: Matrix2 = [
  [-3, 3],
  [0, -1],
];
/** The vector's coordinates in the other system, carried along by the transformation. */
const V: [number, number] = [1, 2];

const createChangeOfBasis = createBasisTransformScene({
  question: 'change-of-basis',
  target: TARGET,
  revealComponents: true,
  trackVector: { grid: V, latex: '\\vec{v}' },
  wrongFeedback: [
    'Not quite.',
    'The green arrows show the two basis vectors and where $\\vec{v}$ lands once they are in place.',
  ],
});

export const changeOfBasis = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-13/change-of-basis',
  title: 'A change of basis',
  prompt:
    'In a co-ordinate system which has the basis vectors $\\begin{bmatrix} -3 \\\\ 0 \\end{bmatrix}$ and $\\begin{bmatrix} 3 \\\\ -1 \\end{bmatrix}$, the vector $\\vec{v}$ equals $\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$. The plot shows $\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$ in the standard basis of $\\hat{\\imath}$ and $\\hat{\\jmath}$. Move the basis vectors to perform a transformation which shows what $\\vec{v}$ would look like in the standard basis.',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/P2LTAUO1TdA?start=340&end=435',
    label: 'The video will begin at the section relevant to the answer:',
  },
  mount: createChangeOfBasis,
});
