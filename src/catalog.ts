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
] as const;
