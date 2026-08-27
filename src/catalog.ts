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
import { parallelogramForCrossProduct } from '@/linear-algebra/lesson-10/parallelogram-for-cross-product/question';
import { whatIsCrossProduct } from '@/linear-algebra/lesson-10/what-is-cross-product/question';
import { crossProductOfThree } from '@/linear-algebra/lesson-10/cross-product-of-three/question';
import { crossProductDirection } from '@/linear-algebra/lesson-10/cross-product-direction/question';
import { dotProductGeometricCalculation } from '@/linear-algebra/lesson-11/dot-product-geometric-calculation/question';
import { crossProductOrientation } from '@/linear-algebra/lesson-11/cross-product-orientation/question';
import { crossProductLength } from '@/linear-algebra/lesson-11/cross-product-length/question';
import { parallelepipedVolume } from '@/linear-algebra/lesson-11/parallelepiped-volume/question';
import { parallelepipedVolumeMethods } from '@/linear-algebra/lesson-11/parallelepiped-volume-methods/question';
import { basisToStandard } from '@/linear-algebra/lesson-13/basis-to-standard/question';
import { standardToBasis } from '@/linear-algebra/lesson-13/standard-to-basis/question';
import { changeOfBasis } from '@/linear-algebra/lesson-13/change-of-basis/question';
import { conjugatedTransformation } from '@/linear-algebra/lesson-13/conjugated-transformation/question';
import { whichAreEigenvectors } from '@/linear-algebra/lesson-14/which-are-eigenvectors/question';
import { whatAreEigenvalues } from '@/linear-algebra/lesson-14/what-are-eigenvalues/question';
import { otherEigenvectors } from '@/linear-algebra/lesson-14/other-eigenvectors/question';
import { eigenvectorEquationComponents } from '@/linear-algebra/lesson-14/eigenvector-equation-components/question';
import { rewriteLambdaIV } from '@/linear-algebra/lesson-14/rewrite-lambda-i-v/question';
import { eigenvectorEquationRearranged } from '@/linear-algebra/lesson-14/eigenvector-equation-rearranged/question';
import { eigenvalueDeterminant } from '@/linear-algebra/lesson-14/eigenvalue-determinant/question';
import { jAsEigenvector } from '@/linear-algebra/lesson-14/j-as-eigenvector/question';
import { eigenvalueTrickTerms } from '@/linear-algebra/lesson-15/eigenvalue-trick-terms/question';
import { meanOfEigenvalues } from '@/linear-algebra/lesson-15/mean-of-eigenvalues/question';
import { productOfEigenvalues } from '@/linear-algebra/lesson-15/product-of-eigenvalues/question';
import { vectorSpaceRules } from '@/linear-algebra/lesson-16/vector-space-rules/question';
import { functionToVector } from '@/linear-algebra/lesson-16/function-to-vector/question';

export const TOPIC_TITLES = {
  'linear-algebra': 'Linear Algebra',
} as const;

export const LESSONS = [
  defineLesson({
    id: 'linear-algebra/lesson-1',
    title: 'Vectors',
    topic: 'linear-algebra',
    chapter: 1,
    video: { youtubeId: 'fNk_zzaMoSs' },
    questions: [dragVector, addVectors, matching, vectorAddition, scaledVector],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-2',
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
  }),
  defineLesson({
    id: 'linear-algebra/lesson-3',
    title: 'Linear transformations & matrices',
    topic: 'linear-algebra',
    chapter: 3,
    video: { youtubeId: 'kYB8IZa5AuE' },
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
    chapter: 4,
    video: { youtubeId: 'XkY2DOUCWMU' },
    questions: [compositionOrder, compositionAnimation, rotateAndScale, rightmostColumn],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-5',
    title: 'Three-dimensional linear transformations',
    topic: 'linear-algebra',
    chapter: 5,
    video: { youtubeId: 'rHLEWRxRGiM' },
    questions: [],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-6',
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
  }),
  defineLesson({
    id: 'linear-algebra/lesson-7',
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
  }),
  defineLesson({
    id: 'linear-algebra/lesson-8',
    title: 'Nonsquare matrices as transformations between dimensions',
    topic: 'linear-algebra',
    chapter: 8,
    video: { youtubeId: 'v8VSDg_WQlA' },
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
    chapter: 9,
    video: { youtubeId: 'LyGKycYT2v0' },
    questions: [
      negativeDotProduct,
      zeroDotProduct,
      geometricDotProduct,
      calculateDotProduct,
      dotProductAsMatrixProduct,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-10',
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
  }),
  defineLesson({
    id: 'linear-algebra/lesson-11',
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
  }),
  defineLesson({
    id: 'linear-algebra/lesson-12',
    title: "Cramer's rule, explained geometrically",
    topic: 'linear-algebra',
    chapter: 12,
    video: { youtubeId: 'jBsC34PxzoM' },
    questions: [],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-13',
    title: 'Change of basis',
    topic: 'linear-algebra',
    chapter: 13,
    video: { youtubeId: 'P2LTAUO1TdA' },
    questions: [basisToStandard, standardToBasis, changeOfBasis, conjugatedTransformation],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-14',
    title: 'Eigenvectors and eigenvalues',
    topic: 'linear-algebra',
    chapter: 14,
    video: { youtubeId: 'PFDu9oVAE-g' },
    questions: [
      whichAreEigenvectors,
      whatAreEigenvalues,
      otherEigenvectors,
      eigenvectorEquationComponents,
      rewriteLambdaIV,
      eigenvectorEquationRearranged,
      eigenvalueDeterminant,
      jAsEigenvector,
    ],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-15',
    title: 'A quick trick for computing eigenvalues',
    topic: 'linear-algebra',
    chapter: 15,
    video: { youtubeId: 'e50Bj7jn9IQ' },
    questions: [eigenvalueTrickTerms, meanOfEigenvalues, productOfEigenvalues],
  }),
  defineLesson({
    id: 'linear-algebra/lesson-16',
    title: 'Abstract vector spaces',
    topic: 'linear-algebra',
    chapter: 16,
    video: { youtubeId: 'TgKwz5Ikpc8' },
    questions: [vectorSpaceRules, functionToVector],
  }),
] as const;
