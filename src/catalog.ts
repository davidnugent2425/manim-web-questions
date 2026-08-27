// The ordered catalogue of shipped lessons. Canonical lesson definitions live in
// semantic modules under src/linear-algebra/lessons.
import type { Lesson } from './lib/lesson';
import { abstractVectorSpaces } from '@/linear-algebra/lessons/abstract-vector-spaces';
import { changeOfBasisLesson } from '@/linear-algebra/lessons/change-of-basis';
import { computingEigenvalues } from '@/linear-algebra/lessons/computing-eigenvalues';
import { cramersRule } from '@/linear-algebra/lessons/cramers-rule';
import { crossProductsIn3d } from '@/linear-algebra/lessons/cross-products-in-3d';
import { crossProducts } from '@/linear-algebra/lessons/cross-products';
import { determinant } from '@/linear-algebra/lessons/determinant';
import { dotProductsAndDuality } from '@/linear-algebra/lessons/dot-products-and-duality';
import { eigenvectorsAndEigenvalues } from '@/linear-algebra/lessons/eigenvectors-and-eigenvalues';
import { inverseMatricesColumnSpaceAndNullSpace } from '@/linear-algebra/lessons/inverse-matrices-column-space-and-null-space';
import { linearCombinationsSpanAndBasis } from '@/linear-algebra/lessons/linear-combinations-span-and-basis';
import { linearTransformationsAndMatrices } from '@/linear-algebra/lessons/linear-transformations-and-matrices';
import { matrixMultiplicationAsComposition } from '@/linear-algebra/lessons/matrix-multiplication-as-composition';
import { nonsquareMatrices } from '@/linear-algebra/lessons/nonsquare-matrices';
import { threeDimensionalLinearTransformations } from '@/linear-algebra/lessons/three-dimensional-linear-transformations';
import { vectors } from '@/linear-algebra/lessons/vectors';

export const TOPIC_TITLES = {
  'linear-algebra': 'Linear Algebra',
} as const;

export const LESSONS: readonly Lesson[] = [
  vectors,
  linearCombinationsSpanAndBasis,
  linearTransformationsAndMatrices,
  matrixMultiplicationAsComposition,
  threeDimensionalLinearTransformations,
  determinant,
  inverseMatricesColumnSpaceAndNullSpace,
  nonsquareMatrices,
  dotProductsAndDuality,
  crossProducts,
  crossProductsIn3d,
  cramersRule,
  changeOfBasisLesson,
  eigenvectorsAndEigenvalues,
  computingEigenvalues,
  abstractVectorSpaces,
] as const;
