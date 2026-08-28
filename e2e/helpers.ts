// Typed bridge to a scene's dev-only `window.__test` hook.
//
// IMPORTANT: every callback handed to page.evaluate / waitForFunction is stringified
// and run IN THE BROWSER. It cannot reference module-scope functions from this file
// (they don't exist there), so each callback inlines its own `window.__test` access.
import type { Page } from '@playwright/test';
import type { Basis, PolygonCorners } from '../src/index';

export interface Pt {
  x: number;
  y: number;
}

/**
 * Everything a fixture scene's `devHook` may expose. The coordinate mappers are common
 * to all families; the rest is per-family, so those members are optional — but reading
 * an absent probe THROWS (see `probe`) rather than defaulting, so an assertion can never
 * pass vacuously against a renamed-away probe.
 */
export interface TestHook {
  question: string;
  gridToScreen(gx: number, gy: number): Pt | null;
  worldToScreen(wx: number, wy: number): Pt | null;
  // drag-target family
  readGrid?(): [number, number] | null;
  dotPosition?(): Pt | null;
  arrowTip?(): Pt | null;
  labelGlyphs?(): number | undefined;
  dotColor?(): string | null;
  labelColor?(): string | null;
  labelCenter?(): Pt | null;
  correctVectorEnd?(): [number, number, number] | null;
  revealedGrid?(): readonly [number, number] | null;
  vectorVisible?(): boolean;
  // basis-transform family
  basisGrid?(): Basis<[number, number]> | null;
  revealedMatrix?(): readonly [readonly [number, number], readonly [number, number]] | null;
  basisColors?(): Basis<string> | null;
  basisVisible?(): Basis<boolean> | null;
  labelColors?(): Basis<string> | null;
  transformedSize?(): { width: number; height: number } | null;
  spanGrid?(): [number, number][] | null;
  spanColor?(): string | null;
  componentLabelGrids?(): [number, number][] | null;
  axisLabelCount?(): number;
  hintArrowCount?(): number;
  componentLabelCount?(): number;
  // polygon-drag family
  corners?(): PolygonCorners | null;
  polygonVisible?(): boolean;
  answerPolygon?(): boolean;
}

type ProbeName = Exclude<keyof TestHook, 'question' | 'gridToScreen' | 'worldToScreen'>;

/** Read one zero-argument probe by name, throwing when the hook or the probe is absent. */
const probe = <K extends ProbeName>(page: Page, name: K) =>
  page.evaluate((n) => {
    const t = (window as unknown as { __test?: TestHook }).__test;
    if (!t) throw new Error('missing __test');
    const fn = t[n] as (() => unknown) | undefined;
    if (typeof fn !== 'function') throw new Error(`missing __test probe: ${n}`);
    return fn() as ReturnType<NonNullable<TestHook[K]>>;
  }, name);

/** Open the harness page and mount a fixture scene by id. */
export const openFixture = async (page: Page, id: string): Promise<void> => {
  await page.goto('/');
  await page.selectOption('[data-test="question-picker"]', id);
  await waitScene(page);
};

/** Wait for the scene to mount and its LaTeX label to finish rendering. */
export const waitScene = (page: Page): Promise<void> =>
  page
    .waitForFunction(() => {
      const t = (window as unknown as { __test?: TestHook }).__test;
      return !!t && (t.labelGlyphs?.() ?? 0) > 0;
    })
    .then(() => undefined);

export const gridToScreen = (page: Page, gx: number, gy: number) =>
  page.evaluate(
    ([x, y]) => {
      const t = (window as unknown as { __test?: TestHook }).__test;
      if (!t) throw new Error('missing __test');
      return t.gridToScreen(x, y);
    },
    [gx, gy] as const,
  );

export const worldToScreen = (page: Page, wx: number, wy: number) =>
  page.evaluate(
    ([x, y]) => {
      const t = (window as unknown as { __test?: TestHook }).__test;
      if (!t) throw new Error('missing __test');
      return t.worldToScreen(x, y);
    },
    [wx, wy] as const,
  );

// drag-target probes
export const readGrid = (page: Page) => probe(page, 'readGrid');
export const dotPosition = (page: Page) => probe(page, 'dotPosition');
export const arrowTip = (page: Page) => probe(page, 'arrowTip');
export const labelGlyphs = (page: Page) => probe(page, 'labelGlyphs');
export const dotColor = (page: Page) => probe(page, 'dotColor');
export const labelColor = (page: Page) => probe(page, 'labelColor');
export const labelCenter = (page: Page) => probe(page, 'labelCenter');
export const correctVectorEnd = (page: Page) => probe(page, 'correctVectorEnd');
export const revealedGrid = (page: Page) => probe(page, 'revealedGrid');
/** Whether the user's answer vector is still visible (false after a correct answer). */
export const vectorVisible = (page: Page) => probe(page, 'vectorVisible');

// basis-transform probes
export const basisGrid = (page: Page) => probe(page, 'basisGrid');
export const revealedMatrix = (page: Page) => probe(page, 'revealedMatrix');
export const basisColors = (page: Page) => probe(page, 'basisColors');
export const basisVisible = (page: Page) => probe(page, 'basisVisible');
export const labelColors = (page: Page) => probe(page, 'labelColors');
export const transformedSize = (page: Page) => probe(page, 'transformedSize');
/** The corners of the parallelogram the basis pair spans, in grid units. */
export const spanGrid = (page: Page) => probe(page, 'spanGrid');
/** The span parallelogram's fill color, which grading turns green or red. */
export const spanColor = (page: Page) => probe(page, 'spanColor');
/** Where the reveal put each component number, in grid units. */
export const componentLabelGrids = (page: Page) => probe(page, 'componentLabelGrids');
/** How many integer labels the scene drew along its axes. */
export const axisLabelCount = (page: Page) => probe(page, 'axisLabelCount');
export const hintArrowCount = (page: Page) => probe(page, 'hintArrowCount');
/** How many component numbers the reveal drew on the answer's dashed guides. */
export const componentLabelCount = (page: Page) => probe(page, 'componentLabelCount');

// polygon-drag probes
export const polygonCorners = (page: Page) => probe(page, 'corners');
export const polygonVisible = (page: Page) => probe(page, 'polygonVisible');
export const answerPolygon = (page: Page) => probe(page, 'answerPolygon');

/** Drag from one grid position to another (both in grid units). */
export const dragGrid = async (
  page: Page,
  from: readonly [number, number],
  to: readonly [number, number],
): Promise<void> => {
  await dragFromTo(
    page,
    (await gridToScreen(page, from[0], from[1]))!,
    (await gridToScreen(page, to[0], to[1]))!,
  );
};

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
