import { defineLesson, type Lesson } from '../../lib/lesson';
import { dragLinearCombination } from '@/linear-algebra/lesson-2/drag-linear-combination/question';
import { keyTerms } from '@/linear-algebra/lesson-2/key-terms/question';
import { linearCombinations } from '@/linear-algebra/lesson-2/linear-combinations/question';
import { linearIndependence } from '@/linear-algebra/lesson-2/linear-independence/question';
import { spanShapes } from '@/linear-algebra/lesson-2/span-shapes/question';
import { unitVectorCombination } from '@/linear-algebra/lesson-2/unit-vector-combination/question';

export const linearCombinationsSpanAndBasis: Lesson = defineLesson({
  id: 'linear-algebra/lesson-2',
  slug: 'linear-combinations-span-and-basis',
  title: 'Linear combinations, span, and basis vectors',
  topic: 'linear-algebra',
  chapter: 2,
  video: { youtubeId: 'k7RM-ot2NWY' },
  questions: [
    keyTerms,
    unitVectorCombination,
    linearCombinations,
    dragLinearCombination,
    spanShapes,
    linearIndependence,
  ],
});
