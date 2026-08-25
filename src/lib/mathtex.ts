import { MathTex, type MathTexOptions } from 'manim-web';

/**
 * Create a MathTex and await its async glyph render before returning. MathTex renders
 * lazily via MathJax, so awaiting waitForRender() avoids empty text on the first frame.
 */
export const renderMathTex = async (opts: MathTexOptions): Promise<MathTex> => {
  const m = new MathTex(opts);
  await m.waitForRender();
  return m;
};
