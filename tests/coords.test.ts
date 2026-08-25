import { describe, expect, it } from 'vitest';
import { screenToWorld, worldToScreen } from '../src/lib/coords';

// Matches the real 700×440 interactive's camera (frameHeight pinned to 8, frameWidth
// derived from aspect) and a plausible canvas rect.
const frame = { frameWidth: 12.73, frameHeight: 8 };
const rect = { left: 100, top: 50, width: 700, height: 440 };

describe('worldToScreen', () => {
  it('maps world origin to the canvas centre (y flipped)', () => {
    const s = worldToScreen({ x: 0, y: 0 }, frame, rect);
    expect(s.x).toBeCloseTo(100 + 700 / 2); // 450
    expect(s.y).toBeCloseTo(50 + 440 / 2); // 270
  });

  it('maps positive (up) world y to a SMALLER screen y, since screen y grows down', () => {
    // world +y is UP, so it should be ABOVE the centre => smaller screen y.
    const upper = worldToScreen({ x: 0, y: 4 }, frame, rect);
    expect(upper.y).toBeCloseTo(50); // top edge, y up is the canvas top
    expect(upper.x).toBeCloseTo(450);
  });
});

describe('screenToWorld', () => {
  it('is the exact inverse of worldToScreen (round-trip)', () => {
    for (const w of [
      { x: 0, y: 0 },
      { x: 3.2, y: -1.7 },
      { x: -6, y: 3.9 },
    ]) {
      const s = worldToScreen(w, frame, rect);
      const back = screenToWorld(s, frame, rect);
      expect(back.x).toBeCloseTo(w.x, 9);
      expect(back.y).toBeCloseTo(w.y, 9);
    }
  });
});
