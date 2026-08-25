import { describe, expect, it } from 'vitest';
import { createBuildEpoch } from '../src/lib/epoch';

describe('createBuildEpoch', () => {
  it("a begun build's token stays current until superseded", () => {
    const epoch = createBuildEpoch();
    const token = epoch.begin();
    expect(epoch.isCurrent(token)).toBe(true);
    epoch.supersede();
    expect(epoch.isCurrent(token)).toBe(false);
  });

  it('remove: begin() after supersede() yields a fresh current token', () => {
    const epoch = createBuildEpoch();
    const first = epoch.begin();
    epoch.supersede();
    expect(epoch.isCurrent(first)).toBe(false);
    const second = epoch.begin();
    expect(epoch.isCurrent(second)).toBe(true);
    // the pre-supersede token never becomes current again
    expect(epoch.isCurrent(first)).toBe(false);
  });

  it('a superseded build is stale even without a new begin()', () => {
    const epoch = createBuildEpoch();
    const token = epoch.begin();
    epoch.supersede();
    expect(epoch.isCurrent(token)).toBe(false); // reset without rebuild
  });

  it('is isolated per instance', () => {
    const a = createBuildEpoch();
    const b = createBuildEpoch();
    const tokenB = b.begin();
    a.supersede(); // superseding A must not affect B
    expect(b.isCurrent(tokenB)).toBe(true);
    expect(b.isCurrent(b.begin())).toBe(true);
  });
});
