// MultipleChoiceQuestion — the chapter-1 vector-addition item. Pure data: the host
// renders the options and grades against `options[].isCorrect`. No renderer lives here.
import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$\\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} 7 \\\\ 1 \\end{bmatrix}$', isCorrect: false },
] as const;

/** The `MultipleChoiceQuestion` for vector addition, addressable by the shell/catalog. */
export const vectorAddition = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/chapter-1/vector-addition',
  title: 'Adding two vectors',
  prompt:
    'If $\\vec{a} = \\begin{bmatrix} 2 \\\\ 3 \\end{bmatrix}$ and $\\vec{b} = \\begin{bmatrix} 4 \\\\ -1 \\end{bmatrix}$, what is $\\vec{a} + \\vec{b}$?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?start=363&end=415',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
