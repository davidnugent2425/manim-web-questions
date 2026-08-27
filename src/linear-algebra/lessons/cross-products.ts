import { defineLesson, type Lesson } from '../../lib/lesson';
import { crossProductDirection } from '@/linear-algebra/lesson-10/cross-product-direction/question';
import { crossProductOfThree } from '@/linear-algebra/lesson-10/cross-product-of-three/question';
import { parallelogramForCrossProduct } from '@/linear-algebra/lesson-10/parallelogram-for-cross-product/question';
import { whatIsCrossProduct } from '@/linear-algebra/lesson-10/what-is-cross-product/question';

export const crossProducts: Lesson = defineLesson({
  id: 'linear-algebra/lesson-10',
  slug: 'cross-products',
  title: 'Cross products',
  topic: 'linear-algebra',
  chapter: 10,
  video: { youtubeId: 'eu6i7WJeinw' },
  questions: [
    parallelogramForCrossProduct,
    whatIsCrossProduct,
    crossProductOfThree,
    crossProductDirection,
  ],
});
