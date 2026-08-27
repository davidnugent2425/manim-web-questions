import { defineLesson, type Lesson } from '../../lib/lesson';
import { basisToStandard } from '@/linear-algebra/lesson-13/basis-to-standard/question';
import { changeOfBasis } from '@/linear-algebra/lesson-13/change-of-basis/question';
import { conjugatedTransformation } from '@/linear-algebra/lesson-13/conjugated-transformation/question';
import { standardToBasis } from '@/linear-algebra/lesson-13/standard-to-basis/question';

export const changeOfBasisLesson: Lesson = defineLesson({
  id: 'linear-algebra/lesson-13',
  slug: 'change-of-basis',
  title: 'Change of basis',
  topic: 'linear-algebra',
  chapter: 13,
  video: { youtubeId: 'P2LTAUO1TdA' },
  questions: [basisToStandard, standardToBasis, changeOfBasis, conjugatedTransformation],
});
