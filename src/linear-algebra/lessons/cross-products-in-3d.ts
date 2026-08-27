import { defineLesson, type Lesson } from '../../lib/lesson';
import { crossProductLength } from '@/linear-algebra/lesson-11/cross-product-length/question';
import { crossProductOrientation } from '@/linear-algebra/lesson-11/cross-product-orientation/question';
import { dotProductGeometricCalculation } from '@/linear-algebra/lesson-11/dot-product-geometric-calculation/question';
import { parallelepipedVolumeMethods } from '@/linear-algebra/lesson-11/parallelepiped-volume-methods/question';
import { parallelepipedVolume } from '@/linear-algebra/lesson-11/parallelepiped-volume/question';

export const crossProductsIn3d: Lesson = defineLesson({
  id: 'linear-algebra/lesson-11',
  slug: 'cross-products-in-3d',
  title: 'Cross products in the light of 3D transformations',
  topic: 'linear-algebra',
  chapter: 11,
  video: { youtubeId: 'BaM7OCEm3G0' },
  questions: [
    dotProductGeometricCalculation,
    crossProductOrientation,
    crossProductLength,
    parallelepipedVolume,
    parallelepipedVolumeMethods,
  ],
});
