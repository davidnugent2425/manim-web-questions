import { defineLesson, type Lesson } from '../../lib/lesson';
import { compositionAnimation } from '@/linear-algebra/lesson-4/composition-animation/question';
import { compositionOrder } from '@/linear-algebra/lesson-4/composition-order/question';
import { rightmostColumn } from '@/linear-algebra/lesson-4/rightmost-column/question';
import { rotateAndScale } from '@/linear-algebra/lesson-4/rotate-and-scale/question';

export const matrixMultiplicationAsComposition: Lesson = defineLesson({
  id: 'linear-algebra/lesson-4',
  slug: 'matrix-multiplication-as-composition',
  title: 'Matrix multiplication as composition',
  topic: 'linear-algebra',
  chapter: 4,
  video: { youtubeId: 'XkY2DOUCWMU' },
  questions: [compositionOrder, compositionAnimation, rotateAndScale, rightmostColumn],
});
