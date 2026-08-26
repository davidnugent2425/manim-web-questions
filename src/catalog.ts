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
import { determinantFormula } from '@/linear-algebra/lesson-6/determinant-formula/question';
import { parallelogramArea } from '@/linear-algebra/lesson-6/parallelogram-area/question';
import { scaledArea } from '@/linear-algebra/lesson-6/scaled-area/question';
import { originalYComponent } from '@/linear-algebra/lesson-6/original-y-component/question';
import { parallelogramAsDeterminant } from '@/linear-algebra/lesson-6/parallelogram-as-determinant/question';
import { signedArea } from '@/linear-algebra/lesson-6/signed-area/question';
import { cramerXComponent } from '@/linear-algebra/lesson-6/cramer-x-component/question';
import { systemAsMatrixEquation } from '@/linear-algebra/lesson-7/system-as-matrix-equation/question';
import { identityTransformation } from '@/linear-algebra/lesson-7/identity-transformation/question';
import { hasAnInverse } from '@/linear-algebra/lesson-7/has-an-inverse/question';
import { rankOneTransformation } from '@/linear-algebra/lesson-7/rank-1-transformation/question';
import { rankAndColumnSpace } from '@/linear-algebra/lesson-7/rank-and-column-space/question';
import { fullRankAnimation } from '@/linear-algebra/lesson-7/full-rank-animation/question';
import { determinantAndNullSpace } from '@/linear-algebra/lesson-7/determinant-and-null-space/question';
import { dimensionChangeOfAMatrix } from '@/linear-algebra/lesson-8/dimension-change-of-a-matrix/question';
import { dimensionChangeOfAColumnVector } from '@/linear-algebra/lesson-8/dimension-change-of-a-column-vector/question';
import { matrixShape2dTo3d } from '@/linear-algebra/lesson-8/matrix-shape-2d-to-3d/question';
import { matrixShape3dTo1d } from '@/linear-algebra/lesson-8/matrix-shape-3d-to-1d/question';
import { negativeDotProduct } from '@/linear-algebra/lesson-9/negative-dot-product/question';
import { zeroDotProduct } from '@/linear-algebra/lesson-9/zero-dot-product/question';
import { geometricDotProduct } from '@/linear-algebra/lesson-9/geometric-dot-product/question';
import { calculateDotProduct } from '@/linear-algebra/lesson-9/calculate-dot-product/question';
import { dotProductAsMatrixProduct } from '@/linear-algebra/lesson-9/dot-product-as-matrix-product/question';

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
  defineLesson({
    id: 'linear-algebra/lesson-6',
    title: 'The determinant',
    topic: 'linear-algebra',
    questions: [
      parallelogramArea,
      determinantFormula,
      scaledArea,
      originalYComponent,
      parallelogramAsDeterminant,
      signedArea,
      cramerXComponent,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-7',
    title: 'Inverse matrices, column space and null space',
    topic: 'linear-algebra',
    questions: [
      systemAsMatrixEquation,
      identityTransformation,
      hasAnInverse,
      rankOneTransformation,
      rankAndColumnSpace,
      fullRankAnimation,
      determinantAndNullSpace,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-8',
    title: 'Nonsquare matrices as transformations between dimensions',
    topic: 'linear-algebra',
    questions: [
      dimensionChangeOfAMatrix,
      dimensionChangeOfAColumnVector,
      matrixShape2dTo3d,
      matrixShape3dTo1d,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-9',
    title: 'Dot products and duality',
    topic: 'linear-algebra',
    questions: [
      negativeDotProduct,
      zeroDotProduct,
      geometricDotProduct,
      calculateDotProduct,
      dotProductAsMatrixProduct,
    ],
  }),
] as const;
