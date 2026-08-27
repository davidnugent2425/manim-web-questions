import { defineLesson, type Lesson } from '../../lib/lesson';
import { collapseToALine } from '@/linear-algebra/lesson-3/collapse-to-a-line/question';
import { matrixVectorProduct } from '@/linear-algebra/lesson-3/matrix-vector-product/question';
import { nonLinearTransformation } from '@/linear-algebra/lesson-3/non-linear-transformation/question';
import { transformIAndJ } from '@/linear-algebra/lesson-3/transform-i-and-j/question';
import { transformMatrix } from '@/linear-algebra/lesson-3/transform-matrix/question';
import { transformedVector } from '@/linear-algebra/lesson-3/transformed-vector/question';

export const linearTransformationsAndMatrices: Lesson = defineLesson({
  id: 'linear-algebra/lesson-3',
  slug: 'linear-transformations-and-matrices',
  title: 'Linear transformations & matrices',
  topic: 'linear-algebra',
  chapter: 3,
  video: { youtubeId: 'kYB8IZa5AuE' },
  questions: [
    transformMatrix,
    transformIAndJ,
    nonLinearTransformation,
    transformedVector,
    matrixVectorProduct,
    collapseToALine,
  ],
});
