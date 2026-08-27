import { defineLesson, type Lesson } from '../../lib/lesson';
import { calculateDotProduct } from '@/linear-algebra/lesson-9/calculate-dot-product/question';
import { dotProductAsMatrixProduct } from '@/linear-algebra/lesson-9/dot-product-as-matrix-product/question';
import { geometricDotProduct } from '@/linear-algebra/lesson-9/geometric-dot-product/question';
import { negativeDotProduct } from '@/linear-algebra/lesson-9/negative-dot-product/question';
import { zeroDotProduct } from '@/linear-algebra/lesson-9/zero-dot-product/question';

export const dotProductsAndDuality: Lesson = defineLesson({
  id: 'linear-algebra/lesson-9',
  slug: 'dot-products-and-duality',
  title: 'Dot products and duality',
  topic: 'linear-algebra',
  chapter: 9,
  video: { youtubeId: 'LyGKycYT2v0' },
  questions: [
    negativeDotProduct,
    zeroDotProduct,
    geometricDotProduct,
    calculateDotProduct,
    dotProductAsMatrixProduct,
  ],
});
