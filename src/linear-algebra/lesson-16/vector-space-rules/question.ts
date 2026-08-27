import { defineQuestion } from '@/lib/question';

const matchPairs = [
  {
    left: '$\\vec{u} + (\\vec{v} + \\vec{w}) = (\\vec{u} + \\vec{v}) + \\vec{w}$',
    right: 'The addition of three vectors can be done in any order to obtain the same result',
  },
  {
    left: '$\\vec{v} + \\vec{w} = \\vec{w} + \\vec{v}$',
    right: 'The addition of two vectors can be done in any order to obtain the same result',
  },
  {
    left: 'There is a vector $\\vec{0}$ such that $\\vec{0} + \\vec{v} = \\vec{v}$ for all $\\vec{v}$',
    right: 'There is a vector that can be added to any other vector and leave it unchanged',
  },
  {
    left: 'For every vector $\\vec{v}$ there is a vector $-\\vec{v}$ so that $\\vec{v} + (-\\vec{v}) = \\vec{0}$',
    right:
      'For every vector there is another vector which can be added to it to produce the zero vector',
  },
  {
    left: '$a(b\\vec{v}) = (ab)\\vec{v}$',
    right: 'Scaling a vector twice is the same as scaling it once using the product of the scalars',
  },
  {
    left: '$1\\vec{v} = \\vec{v}$',
    right: 'Scaling a vector by one results in the same vector',
  },
  {
    left: '$a(\\vec{v} + \\vec{w}) = a\\vec{v} + a\\vec{w}$',
    right:
      'Scaling two vectors by the same scalar and then adding them is the same as first adding them and then scaling the result',
  },
  {
    left: '$(a + b)\\vec{v} = a\\vec{v} + b\\vec{v}$',
    right:
      'Scaling the same vector by two scalars and adding the results is the same as scaling the vector by the sum of the two scalars',
  },
] as const;

export const vectorSpaceRules = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-16/vector-space-rules',
  title: 'The rules of a vector space',
  prompt:
    'Match the definitions of the rules for vector addition and scaling with their descriptions',
  matchPairs,
});
