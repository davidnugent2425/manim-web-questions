import { defineLesson, type Lesson } from '../../lib/lesson';
import { functionToVector } from '@/linear-algebra/lesson-16/function-to-vector/question';
import { vectorSpaceRules } from '@/linear-algebra/lesson-16/vector-space-rules/question';

export const abstractVectorSpaces: Lesson = defineLesson({
  id: 'linear-algebra/lesson-16',
  slug: 'abstract-vector-spaces',
  title: 'Abstract vector spaces',
  topic: 'linear-algebra',
  chapter: 16,
  video: { youtubeId: 'TgKwz5Ikpc8' },
  questions: [vectorSpaceRules, functionToVector],
});
