import { defineLesson, type Lesson } from '../../lib/lesson';
import { cramerXComponent } from '@/linear-algebra/lesson-6/cramer-x-component/question';
import { determinantFormula } from '@/linear-algebra/lesson-6/determinant-formula/question';
import { originalYComponent } from '@/linear-algebra/lesson-6/original-y-component/question';
import { parallelogramArea } from '@/linear-algebra/lesson-6/parallelogram-area/question';
import { parallelogramAsDeterminant } from '@/linear-algebra/lesson-6/parallelogram-as-determinant/question';
import { scaledArea } from '@/linear-algebra/lesson-6/scaled-area/question';
import { signedArea } from '@/linear-algebra/lesson-6/signed-area/question';

export const determinant: Lesson = defineLesson({
  id: 'linear-algebra/lesson-6',
  slug: 'determinant',
  title: 'The determinant',
  topic: 'linear-algebra',
  chapter: 6,
  video: { youtubeId: 'Ip3X9LOh2dk' },
  questions: [
    parallelogramArea,
    determinantFormula,
    scaledArea,
    originalYComponent,
    parallelogramAsDeterminant,
    signedArea,
    cramerXComponent,
  ],
});
