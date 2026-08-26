import { describe, expect, it } from 'vitest';
import { projectToRail } from '../src/lib/rails';

describe('projectToRail', () => {
  it('uses the horizontal rail when the pointer is near the pin height', () => {
    expect(projectToRail([0, 0], [2, 0.2], 6)).toEqual([2, 0]);
  });

  it('uses the vertical rail when the pointer is away from the pin height', () => {
    expect(projectToRail([1, 2], [2, 3], 6)).toEqual([1, 3]);
  });

  it('clamps horizontal movement below the pin', () => {
    expect(projectToRail([1, 2], [-2, 2.1], 6)).toEqual([1, 2]);
  });

  it('clamps vertical movement below the pin', () => {
    expect(projectToRail([1, 2], [1.1, 0], 6)).toEqual([1, 2]);
  });

  it('clamps movement to the plane range', () => {
    expect(projectToRail([1, 2], [9, 2], 6)).toEqual([6, 2]);
  });
});
