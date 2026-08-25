// Typed bridge to the question's dev-only `window.__test` hook.
//
// IMPORTANT: every callback handed to page.evaluate / waitForFunction is stringified
// and run IN THE BROWSER. It cannot reference module-scope functions from this file
// (they don't exist there), so each callback inlines its own `window.__test` access.
import type { Page } from '@playwright/test';

export interface Pt {
  x: number;
  y: number;
}

export interface DragVectorHook {
  question: string;
  readGrid(): [number, number] | null;
  gridToScreen(gx: number, gy: number): Pt | null;
  worldToScreen(wx: number, wy: number): Pt | null;
  dotPosition(): Pt | null;
  arrowTip(): Pt | null;
  labelGlyphs(): number | undefined;
  dotColor(): string | null;
  labelColor(): string | null;
  labelCenter(): Pt | null;
  correctVectorEnd(): [number, number, number] | null;
}

/** Wait for the scene to mount and its LaTeX label to finish rendering. */
export const waitScene = (page: Page): Promise<void> =>
  page
    .waitForFunction(() => {
      const t = (window as unknown as { __test?: DragVectorHook }).__test;
      return !!t && (t.labelGlyphs?.() ?? 0) > 0;
    })
    .then(() => undefined);

export const readGrid = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.readGrid();
  });

export const gridToScreen = (page: Page, gx: number, gy: number) =>
  page.evaluate(
    ([x, y]) => {
      const t = (window as unknown as { __test?: DragVectorHook }).__test;
      if (!t) throw new Error('missing __test');
      return t.gridToScreen(x, y);
    },
    [gx, gy] as const,
  );

export const worldToScreen = (page: Page, wx: number, wy: number) =>
  page.evaluate(
    ([x, y]) => {
      const t = (window as unknown as { __test?: DragVectorHook }).__test;
      if (!t) throw new Error('missing __test');
      return t.worldToScreen(x, y);
    },
    [wx, wy] as const,
  );

export const dotPosition = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.dotPosition();
  });

export const arrowTip = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.arrowTip();
  });

export const labelGlyphs = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    return t ? t.labelGlyphs() : 0;
  });

export const dotColor = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.dotColor();
  });

export const labelColor = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.labelColor();
  });

export const labelCenter = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.labelCenter();
  });

export const correctVectorEnd = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.correctVectorEnd();
  });

/** Move the pointer in `steps` increments from `from` to `to` (mouse held via caller). */
export const stepDrag = (page: Page, from: Pt, to: Pt, steps: number): Promise<void> => {
  const moves = Array.from({ length: steps }, (_, i) => i + 1);
  return moves.reduce(
    (acc, i) =>
      acc.then(() =>
        page.mouse.move(
          from.x + ((to.x - from.x) * i) / steps,
          from.y + ((to.y - from.y) * i) / steps,
        ),
      ),
    Promise.resolve(),
  );
};

/** Full drag: move to `from`, press, step to `to`, release. */
export const dragFromTo = async (page: Page, from: Pt, to: Pt): Promise<void> => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await stepDrag(page, from, to, 10);
  await page.mouse.up();
};
