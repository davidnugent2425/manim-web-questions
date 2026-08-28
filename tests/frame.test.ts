import { describe, expect, it } from 'vitest';
import { DEFAULT_FRAME, frameMetrics } from '../src/frame';

describe('frameMetrics', () => {
  it('derives the default frame geometry (700x440 canvas, 8-unit frame, ±6 over 13)', () => {
    const m = frameMetrics(DEFAULT_FRAME);
    // Known-good values: the constants the original quiz canvas hardcoded.
    expect(m.frameWidth).toBeCloseTo(12.7272727, 6);
    expect(m.unit).toBeCloseTo(1.0833333, 6);
    expect(m.yRange).toBe(4); // rows to overrun the 8-unit frame
    expect(m.plotYRange).toBeCloseTo(3.7, 6); // rows a uniform plane needs to cover it
    expect(m.yLabelRange).toBe(3); // rows the frame shows whole
    expect(m.xLabelRange).toBe(5); // columns the frame shows whole
  });

  it('derives a square custom frame (400x400 canvas, 8-unit frame, ±4 over 10)', () => {
    const m = frameMetrics({ width: 400, height: 400, frameHeight: 8, xRange: 4, xLength: 10 });
    expect(m.frameWidth).toBe(8);
    expect(m.unit).toBe(1.25);
    expect(m.yRange).toBe(4);
    expect(m.plotYRange).toBeCloseTo(3.2, 6);
    expect(m.yLabelRange).toBe(3);
    expect(m.xLabelRange).toBe(3);
  });
});
