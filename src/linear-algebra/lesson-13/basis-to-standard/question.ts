import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\begin{bmatrix} -2 & 5 \\\\ 3 & 4 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} 5 & -2 \\\\ 4 & 3 \\end{bmatrix}$', isCorrect: false },
] as const;

export const basisToStandard = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-13/basis-to-standard',
  title: 'Translating into the standard basis',
  prompt:
    'The basis vectors of a coordinate system are $b_0 = \\begin{bmatrix} -2 \\\\ 3 \\end{bmatrix}$ and $b_1 = \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$. To translate a vector from this system into the standard basis of $\\hat{\\imath}$ and $\\hat{\\jmath}$, which transformation should be performed?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/P2LTAUO1TdA?start=252&end=420',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
