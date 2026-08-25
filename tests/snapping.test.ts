import { describe, expect, it } from 'vitest';
import { clamp, gridError, snapCoord, snapPoint } from '../src/lib/snapping';

const half = { grid: 0.5, range: 6 };

describe('snapCoord', () => {
  it('rounds a free coordinate to the nearest grid step', () => {
    expect(snapCoord(2.6, half)).toBe(2.5);
    expect(snapCoord(-2.6, half)).toBe(-2.5);
    expect(snapCoord(1.0, half)).toBe(1.0); // exact stays put
  });

  it('clamps to ±range', () => {
    expect(snapCoord(9.2, half)).toBe(6);
    expect(snapCoord(-9.2, half)).toBe(-6);
  });

  it('rounds .5 ties up', () => {
    expect(snapCoord(2.5, half)).toBe(2.5);
    expect(snapCoord(0.4, half)).toBe(0.5);
  });
});

describe('gridError', () => {
  it('is 0 exactly on a grid line and positive off it', () => {
    expect(gridError(2.5, 0.5)).toBe(0);
    expect(gridError(2.4, 0.5)).toBeCloseTo(0.1);
    expect(gridError(-2.6, 0.5)).toBeCloseTo(0.1);
  });
});

describe('snapPoint', () => {
  it('snaps both axes', () => {
    expect(snapPoint(2.6, -3.1, half)).toEqual([2.5, -3.0]);
  });
});

describe('clamp', () => {
  it('bounds within [min, max]', () => {
    expect(clamp(5, -6, 6)).toBe(5);
    expect(clamp(9, -6, 6)).toBe(6);
    expect(clamp(-9, -6, 6)).toBe(-6);
  });
});
