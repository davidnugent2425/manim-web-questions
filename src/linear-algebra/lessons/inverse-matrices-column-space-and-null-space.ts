import { defineLesson, type Lesson } from '../../lib/lesson';
import { determinantAndNullSpace } from '@/linear-algebra/lesson-7/determinant-and-null-space/question';
import { fullRankAnimation } from '@/linear-algebra/lesson-7/full-rank-animation/question';
import { hasAnInverse } from '@/linear-algebra/lesson-7/has-an-inverse/question';
import { identityTransformation } from '@/linear-algebra/lesson-7/identity-transformation/question';
import { rankOneTransformation } from '@/linear-algebra/lesson-7/rank-1-transformation/question';
import { rankAndColumnSpace } from '@/linear-algebra/lesson-7/rank-and-column-space/question';
import { systemAsMatrixEquation } from '@/linear-algebra/lesson-7/system-as-matrix-equation/question';

export const inverseMatricesColumnSpaceAndNullSpace: Lesson = defineLesson({
  id: 'linear-algebra/lesson-7',
  slug: 'inverse-matrices-column-space-and-null-space',
  title: 'Inverse matrices, column space and null space',
  topic: 'linear-algebra',
  chapter: 7,
  video: { youtubeId: 'uQhTuRlWMxw' },
  questions: [
    systemAsMatrixEquation,
    identityTransformation,
    hasAnInverse,
    rankOneTransformation,
    rankAndColumnSpace,
    fullRankAnimation,
    determinantAndNullSpace,
  ],
});
