import { defineLesson, type Lesson } from '../../lib/lesson';
import { eigenvalueDeterminant } from '@/linear-algebra/lesson-14/eigenvalue-determinant/question';
import { eigenvectorEquationComponents } from '@/linear-algebra/lesson-14/eigenvector-equation-components/question';
import { eigenvectorEquationRearranged } from '@/linear-algebra/lesson-14/eigenvector-equation-rearranged/question';
import { jAsEigenvector } from '@/linear-algebra/lesson-14/j-as-eigenvector/question';
import { otherEigenvectors } from '@/linear-algebra/lesson-14/other-eigenvectors/question';
import { rewriteLambdaIV } from '@/linear-algebra/lesson-14/rewrite-lambda-i-v/question';
import { whatAreEigenvalues } from '@/linear-algebra/lesson-14/what-are-eigenvalues/question';
import { whichAreEigenvectors } from '@/linear-algebra/lesson-14/which-are-eigenvectors/question';

export const eigenvectorsAndEigenvalues: Lesson = defineLesson({
  id: 'linear-algebra/lesson-14',
  slug: 'eigenvectors-and-eigenvalues',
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
});
