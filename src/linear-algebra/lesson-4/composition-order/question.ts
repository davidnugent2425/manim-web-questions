// MultipleChoiceQuestion — the lesson-4 "what does ABv mean geometrically" item. Pure
// data: the host renders the options and grades against `options[].isCorrect`.
import { defineQuestion } from '@/lib/question';

const options = [
  {
    text: 'Transform $\\vec{v}$ by the matrix $B$, then transform the result by the matrix $A$',
    isCorrect: true,
  },
  {
    text: 'Transform $\\vec{v}$ by the matrix $A$, then transform the result by the matrix $B$',
    isCorrect: false,
  },
] as const;

/** The `MultipleChoiceQuestion`, addressable by the shell/catalog. */
export const compositionOrder = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-4/composition-order',
  title: 'What a composition means geometrically',
  prompt:
    'What does $AB\\vec{v}$ mean geometrically, where $A$ and $B$ are matrices and $\\vec{v}$ is a vector?',
  explanation: {
    kind: 'video',
    videoUrl: 'https://www.youtube.com/embed/XkY2DOUCWMU?start=181&end=268',
    label: 'The video will begin at the section relevant to the answer:',
  },
  options,
});
