import { defineQuestion } from '@/lib/question';
import figure from '@/assets/figures/which-are-eigenvectors.mp4?no-inline';

const options = [
  { text: '$\\vec{v}$', isCorrect: true },
  { text: '$\\vec{w}$', isCorrect: true },
  { text: '$\\vec{u}$', isCorrect: false },
] as const;

export const whichAreEigenvectors = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-14/which-are-eigenvectors',
  title: 'Which vectors are eigenvectors',
  prompt:
    'The animation shows a transformation performed on 3 vectors, along with the basis vectors. Which of the following vectors are eigenvectors of the transformation?',
  selection: 'multiple',
  figure: {
    kind: 'video',
    src: figure,
    alt: 'An animated transformation of three vectors, two of which stay on their own span',
  },
  explanation: {
    kind: 'text',
    text: [
      'Eigenvectors are vectors that remain on their own span (the line they define) after a transformation, only being scaled.',
      'In the animation, we can see that $\\vec{v}$ and $\\vec{w}$ maintain their direction and are only scaled. This means they stay on their own span, making them eigenvectors.',
      "$\\vec{u}$, on the other hand, changes both its length and direction. It doesn't stay on its own span, so it's not an eigenvector.",
    ].join('\n\n'),
  },
  options,
});
