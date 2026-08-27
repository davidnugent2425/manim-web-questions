import { defineLesson, type Lesson } from '../../lib/lesson';
import { dimensionChangeOfAColumnVector } from '@/linear-algebra/lesson-8/dimension-change-of-a-column-vector/question';
import { dimensionChangeOfAMatrix } from '@/linear-algebra/lesson-8/dimension-change-of-a-matrix/question';
import { matrixShape2dTo3d } from '@/linear-algebra/lesson-8/matrix-shape-2d-to-3d/question';
import { matrixShape3dTo1d } from '@/linear-algebra/lesson-8/matrix-shape-3d-to-1d/question';

export const nonsquareMatrices: Lesson = defineLesson({
  id: 'linear-algebra/lesson-8',
  slug: 'nonsquare-matrices',
  title: 'Nonsquare matrices as transformations between dimensions',
  topic: 'linear-algebra',
  chapter: 8,
  video: { youtubeId: 'v8VSDg_WQlA' },
  questions: [
    dimensionChangeOfAMatrix,
    dimensionChangeOfAColumnVector,
    matrixShape2dTo3d,
    matrixShape3dTo1d,
  ],
});
