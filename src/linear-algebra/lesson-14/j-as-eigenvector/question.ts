import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import { basisOf, type Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

/** One answer: î sheared anywhere, ĵ scaled but still on the y-axis. */
const TARGET: Matrix2 = [
  [1, 0],
  [1, 2],
];

const createJAsEigenvector = createBasisTransformScene({
  question: 'j-as-eigenvector',
  target: TARGET,
  accept: (m) => basisOf(m).j[0] === 0,
  wrongFeedback: [
    'Not quite.',
    'The green arrows show one answer: any transformation leaving $\\hat{\\jmath}$ on the y-axis works.',
  ],
});

export const jAsEigenvector = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-14/j-as-eigenvector',
  title: 'A transformation with ĵ as an eigenvector',
  prompt: 'Perform a transformation on the grid which has $\\hat{\\jmath}$ as an eigenvector',
  explanation: {
    kind: 'text',
    text: [
      'To make $\\hat{\\jmath}$ an eigenvector, it must remain on its own span after the transformation. This means it should only be scaled, not rotated or sheared.',
      'To achieve this:',
      [
        '- Keep $\\hat{\\jmath}$ on the y-axis. You can change its position, but it must stay on the y-axis.',
        "- You can move $\\hat{\\imath}$ freely, as it doesn't affect whether $\\hat{\\jmath}$ is an eigenvector.",
      ].join('\n'),
    ].join('\n\n'),
  },
  mount: createJAsEigenvector,
});
