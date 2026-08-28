import { beforeEach, describe, expect, it } from 'vitest';
import { defaultTheme, setTheme, theme } from '../src/theme';

describe('theme', () => {
  beforeEach(() => {
    setTheme({});
  });

  it('starts as the 3b1b default theme', () => {
    expect(theme()).toEqual(defaultTheme);
    // Known-good spot checks of the faithful palette and sizing.
    expect(theme().palette.vector).toBe('#58C4DD'); // manim BLUE_C
    expect(theme().palette.correct).toBe('#83C167'); // manim GREEN_C
    expect(theme().font.vector).toBe(50);
    expect(theme().arrow.tipLength).toBe(0.35);
  });

  it('merges an override into the defaults per section', () => {
    setTheme({ palette: { vector: '#FF00AA' }, font: { axis: 30 } });
    expect(theme().palette.vector).toBe('#FF00AA');
    expect(theme().font.axis).toBe(30);
    // Untouched keys in an overridden section keep their defaults.
    expect(theme().palette.grid).toBe(defaultTheme.palette.grid);
    expect(theme().font.vector).toBe(defaultTheme.font.vector);
    // Untouched sections keep their defaults.
    expect(theme().arrow).toEqual(defaultTheme.arrow);
  });

  it('applies each call over the defaults, not the previous override', () => {
    setTheme({ palette: { vector: '#FF00AA' } });
    setTheme({ font: { axis: 30 } });
    expect(theme().palette.vector).toBe(defaultTheme.palette.vector);
    expect(theme().font.axis).toBe(30);
  });

  it('never mutates the exported defaults', () => {
    setTheme({ palette: { vector: '#FF00AA' } });
    expect(defaultTheme.palette.vector).toBe('#58C4DD');
  });
});
