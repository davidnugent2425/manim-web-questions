import { defineLesson, type Lesson } from '../../lib/lesson';
import { eigenvalueTrickTerms } from '@/linear-algebra/lesson-15/eigenvalue-trick-terms/question';
import { meanOfEigenvalues } from '@/linear-algebra/lesson-15/mean-of-eigenvalues/question';
import { productOfEigenvalues } from '@/linear-algebra/lesson-15/product-of-eigenvalues/question';

export const computingEigenvalues: Lesson = defineLesson({
  id: 'linear-algebra/lesson-15',
  slug: 'computing-eigenvalues',
  title: 'A quick trick for computing eigenvalues',
  topic: 'linear-algebra',
  chapter: 15,
  video: { youtubeId: 'e50Bj7jn9IQ' },
  questions: [eigenvalueTrickTerms, meanOfEigenvalues, productOfEigenvalues],
});
