// MultipleChoiceQuestion — the lesson-3 "where does a transformed vector land" item. Pure
// data: the host renders the options and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: '$a (\\text{Transformed } \\hat{\\imath}) + b (\\text{Transformed } \\hat{\\jmath})$',
    isCorrect: true,
  },
  {
    text: '$a (\\text{Transformed } \\hat{\\jmath}) + b (\\text{Transformed } \\hat{\\imath})$',
    isCorrect: false,
  },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const transformedVector = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-3/transformed-vector',
  title: 'Where a transformed vector lands',
  prompt:
    'A transformation is performed on a vector $\\vec{v} = \\begin{bmatrix} a \\\\ b \\end{bmatrix}$. Which of the following equals $\\vec{v}$ after the transformation, where $\\hat{\\imath}$ and $\\hat{\\jmath}$ are the basis vectors?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/kYB8IZa5AuE?start=228&end=281',
    label: 'The video will automatically play the section relevant to the answer:',
  },
  options,
});
