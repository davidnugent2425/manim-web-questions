import { describe, expect, it } from 'vitest';
import { createStateMachine } from '../src/lib/state';

describe('createStateMachine', () => {
  it('starts in the initial state and reads it back', () => {
    const m = createStateMachine<number>(0);
    expect(m.getState()).toBe(0);
  });

  it('notifies listeners on setState', () => {
    const m = createStateMachine<number>(0);
    const seen: number[] = [];
    m.onState((s) => seen.push(s));
    m.setState(1);
    m.setState(2);
    expect(seen).toEqual([1, 2]);
    expect(m.getState()).toBe(2);
  });

  it('unsubscribe stops further notifications', () => {
    const m = createStateMachine<number>(0);
    const seen: number[] = [];
    const off = m.onState((s) => seen.push(s));
    m.setState(1);
    off();
    m.setState(2);
    expect(seen).toEqual([1]);
  });

  it('supports multiple listeners and keeps them isolated', () => {
    const m = createStateMachine<number>(0);
    const a: number[] = [];
    const b: number[] = [];
    m.onState((s) => a.push(s));
    m.onState((s) => b.push(s));
    m.setState(5);
    expect(a).toEqual([5]);
    expect(b).toEqual([5]);
  });
});
