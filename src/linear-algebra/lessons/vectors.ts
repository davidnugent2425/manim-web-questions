import { defineLesson, type Lesson } from '../../lib/lesson';
import { addVectors } from '@/linear-algebra/lesson-1/add-vectors/question';
import { dragVector } from '@/linear-algebra/lesson-1/drag-vector/question';
import { matching } from '@/linear-algebra/lesson-1/matching/question';
import { scaledVector } from '@/linear-algebra/lesson-1/scaled-vector/question';
import { vectorAddition } from '@/linear-algebra/lesson-1/vector-addition/question';

export const vectors: Lesson = defineLesson({
  id: 'linear-algebra/lesson-1',
  slug: 'vectors',
  title: 'Vectors',
  topic: 'linear-algebra',
  chapter: 1,
  video: { youtubeId: 'fNk_zzaMoSs' },
  questions: [matching, dragVector, vectorAddition, addVectors, scaledVector],
});
