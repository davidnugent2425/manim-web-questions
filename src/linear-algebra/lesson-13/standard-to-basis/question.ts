import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\begin{bmatrix} 5 & -2 \\\\ 4 & 3 \\end{bmatrix}$', isCorrect: false },
  { text: '$\\begin{bmatrix} -2 & 5 \\\\ 3 & 4 \\end{bmatrix}^{-1}$', isCorrect: true },
] as const;

export const standardToBasis = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-13/standard-to-basis',
  title: 'Translating out of the standard basis',
  prompt:
    'The basis vectors of a coordinate system are $b_0 = \\begin{bmatrix} -2 \\\\ 3 \\end{bmatrix}$ and $b_1 = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$. To translate a vector from the standard basis of $\\hat{\\imath}$ and $\\hat{\\jmath}$ into this system, which transformation should be performed?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/P2LTAUO1TdA?start=435&end=506',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
