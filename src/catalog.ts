// The single catalog of shipped questions, grouped flat for chapter-1 (a
// series/chapter nav is future scope). The shell renders whichever entry is selected,
// branching on the question's `type`. First entry is the default page — keep
// drag-vector first so the existing page and its e2e stay backward-compatible.
import { dragVector } from '@/linear-algebra/chapter-1/drag-vector/question';
import { addVectors } from '@/linear-algebra/chapter-1/add-vectors/question';
import { matching } from '@/linear-algebra/chapter-1/matching/question';
import { vectorAddition } from '@/linear-algebra/chapter-1/vector-addition/question';
import { scaledVector } from '@/linear-algebra/chapter-1/scaled-vector/question';

export const CATALOG = [dragVector, addVectors, matching, vectorAddition, scaledVector] as const;
