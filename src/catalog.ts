// The single catalogue of shipped lessons, first-class nav/quiz units (see src/lib/lesson.ts).
// The host (shell) navigates this list and quizzes a lesson's questions in order. Adding a
// lesson (or a later topic / solo lesson) is a data-only edit here.
import { defineLesson } from '@/lib/lesson';
import { dragVector } from '@/linear-algebra/lesson-1/drag-vector/question';
import { addVectors } from '@/linear-algebra/lesson-1/add-vectors/question';
import { matching } from '@/linear-algebra/lesson-1/matching/question';
import { vectorAddition } from '@/linear-algebra/lesson-1/vector-addition/question';
import { scaledVector } from '@/linear-algebra/lesson-1/scaled-vector/question';
import { keyTerms } from '@/linear-algebra/lesson-2/key-terms/question';
import { unitVectorCombination } from '@/linear-algebra/lesson-2/unit-vector-combination/question';
import { linearCombinations } from '@/linear-algebra/lesson-2/linear-combinations/question';
import { dragLinearCombination } from '@/linear-algebra/lesson-2/drag-linear-combination/question';
import { spanShapes } from '@/linear-algebra/lesson-2/span-shapes/question';
import { linearIndependence } from '@/linear-algebra/lesson-2/linear-independence/question';
import { transformMatrix } from '@/linear-algebra/lesson-3/transform-matrix/question';
import { transformIAndJ } from '@/linear-algebra/lesson-3/transform-i-and-j/question';
import { nonLinearTransformation } from '@/linear-algebra/lesson-3/non-linear-transformation/question';
import { transformedVector } from '@/linear-algebra/lesson-3/transformed-vector/question';
import { matrixVectorProduct } from '@/linear-algebra/lesson-3/matrix-vector-product/question';
import { collapseToALine } from '@/linear-algebra/lesson-3/collapse-to-a-line/question';
import { compositionOrder } from '@/linear-algebra/lesson-4/composition-order/question';
import { compositionAnimation } from '@/linear-algebra/lesson-4/composition-animation/question';
import { rotateAndScale } from '@/linear-algebra/lesson-4/rotate-and-scale/question';
import { rightmostColumn } from '@/linear-algebra/lesson-4/rightmost-column/question';

export const LESSONS = [
  defineLesson({
    id: 'linear-algebra/lesson-1',
    title: 'Vectors',
    topic: 'linear-algebra',
    questions: [dragVector, addVectors, matching, vectorAddition, scaledVector],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-2',
    title: 'Linear combinations, span, and basis vectors',
    topic: 'linear-algebra',
    questions: [
      keyTerms,
      unitVectorCombination,
      linearCombinations,
      dragLinearCombination,
      spanShapes,
      linearIndependence,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-3',
    title: 'Linear transformations & matrices',
    topic: 'linear-algebra',
    questions: [
      transformMatrix,
      transformIAndJ,
      nonLinearTransformation,
      transformedVector,
      matrixVectorProduct,
      collapseToALine,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-4',
    title: 'Matrix multiplication as composition',
    topic: 'linear-algebra',
    questions: [compositionOrder, compositionAnimation, rotateAndScale, rightmostColumn],
  }),
] as const;
