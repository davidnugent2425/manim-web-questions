// Typed bridge to the question's dev-only `window.__test` hook.
//
// IMPORTANT: every callback handed to page.evaluate / waitForFunction is stringified
// and run IN THE BROWSER. It cannot reference module-scope functions from this file
// (they don't exist there), so each callback inlines its own `window.__test` access.
import { expect, type Page } from '@playwright/test';
import type { Basis } from '../src/lib/basis-transform-scene';
import type { PolygonCorners } from '../src/lib/polygon-drag-scene';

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
  revealedGrid?(): readonly [number, number] | null;
  /** drag-vector only: label box + visible dot radius (world units) for non-overlap checks. */
  layoutInfo?(): {
    labelCenter: Pt;
    labelHalfW: number;
    labelHalfH: number;
    dotRadius: number;
  } | null;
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

/** drag-vector only: label box (center + half-extents) and visible dot radius, world units. */
export const labelLayout = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.layoutInfo?.() ?? null;
  });

export const correctVectorEnd = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.correctVectorEnd();
  });

export const revealedGrid = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: DragVectorHook }).__test;
    if (!t) throw new Error('missing __test');
    return t.revealedGrid?.() ?? null;
  });

export interface PolygonHook {
  corners?(): PolygonCorners | null;
  polygonVisible?(): boolean;
  answerPolygon?(): boolean;
}

const polygonProbe = <K extends keyof PolygonHook>(page: Page, probe: K) =>
  page.evaluate((name) => {
    const t = (window as unknown as { __test?: PolygonHook }).__test;
    if (!t) throw new Error('missing __test');
    return (t[name]?.() ?? null) as ReturnType<NonNullable<PolygonHook[K]>>;
  }, probe);

export const polygonCorners = (page: Page) => polygonProbe(page, 'corners');

export const polygonVisible = (page: Page) => polygonProbe(page, 'polygonVisible') ?? false;

export const answerPolygon = (page: Page) => polygonProbe(page, 'answerPolygon') ?? false;

/** Whether the user's answer vector is still visible (false after a correct answer). */
export const vectorVisible = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: { vectorVisible?: () => boolean } }).__test;
    if (!t) throw new Error('missing __test');
    return t.vectorVisible?.() ?? true;
  });

/** Whether the answer vector's label is on screen (a question can hold it back until the
 * answer is revealed). */
export const labelVisible = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: { labelVisible?: () => boolean } }).__test;
    if (!t) throw new Error('missing __test');
    return t.labelVisible?.() ?? true;
  });

// --- add-vectors-specific probes (share the drag-vector hook shape + extras) ---

export interface InputVectorProbe {
  v: [number, number];
  w: [number, number];
}

export const inputGridVectors = (page: Page) =>
  page.evaluate(() => {
    const t = (
      window as unknown as { __test?: { inputGridVectors?: () => InputVectorProbe | null } }
    ).__test;
    if (!t) throw new Error('missing __test');
    return t.inputGridVectors?.() ?? null;
  });

export const inputVectorColors = (page: Page) =>
  page.evaluate(() => {
    const t = (
      window as unknown as {
        __test?: { inputVectorColors?: () => { v: string; w: string } | null };
      }
    ).__test;
    if (!t) throw new Error('missing __test');
    return t.inputVectorColors?.() ?? null;
  });

export const hintArrowCount = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: { hintArrowCount?: () => number } }).__test;
    if (!t) throw new Error('missing __test');
    return t.hintArrowCount?.() ?? 0;
  });

/** How many component numbers the reveal drew on the answer's dashed guides. */
export const componentLabelCount = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: { componentLabelCount?: () => number } }).__test;
    if (!t) throw new Error('missing __test');
    return t.componentLabelCount?.() ?? 0;
  });

// --- basis-transform probes (the "drag î and ĵ" scenes) ---

/** The scene's own pairing of the two basis vectors, reused here so a probe reading cannot
 * drift from what the scene reports. */
export type BasisProbe<T> = Basis<T>;

interface BasisHook {
  basisGrid?: () => Basis<[number, number]> | null;
  revealedMatrix?: () => readonly [readonly [number, number], readonly [number, number]] | null;
  basisColors?: () => Basis<string> | null;
  basisVisible?: () => Basis<boolean> | null;
  labelColors?: () => Basis<string> | null;
  transformedSize?: () => { width: number; height: number } | null;
  trackedGrid?: () => [number, number] | null;
  trackedVisible?: () => boolean | null;
  spanGrid?: () => [number, number][] | null;
  spanColor?: () => string | null;
  componentLabelGrids?: () => [number, number][] | null;
}

/** Read one basis probe by name. Each reader below pins the return type, and `BasisHook`
 * keeps the names honest. */
const basisProbe = <K extends keyof BasisHook>(page: Page, probe: K) =>
  page.evaluate((name) => {
    const t = (window as unknown as { __test?: BasisHook }).__test;
    if (!t) throw new Error('missing __test');
    return (t[name]?.() ?? null) as ReturnType<NonNullable<BasisHook[K]>>;
  }, probe);

export const basisGrid = (page: Page) => basisProbe(page, 'basisGrid');

export const revealedMatrix = (page: Page) => basisProbe(page, 'revealedMatrix');

export const basisColors = (page: Page) => basisProbe(page, 'basisColors');

export const basisVisible = (page: Page) => basisProbe(page, 'basisVisible');

export const labelColors = (page: Page) => basisProbe(page, 'labelColors');

export const transformedSize = (page: Page) => basisProbe(page, 'transformedSize');

/** Where the question's carried-along vector currently lands, in grid units. */
export const trackedGrid = (page: Page) => basisProbe(page, 'trackedGrid');

export const trackedVisible = (page: Page) => basisProbe(page, 'trackedVisible');

/** The corners of the parallelogram the basis pair spans, in grid units. */
export const spanGrid = (page: Page) => basisProbe(page, 'spanGrid');

/** The span parallelogram's fill color, which grading turns green or red. */
export const spanColor = (page: Page) => basisProbe(page, 'spanColor');

/** Where the reveal put each component number, in grid units. */
export const componentLabelGrids = (page: Page) => basisProbe(page, 'componentLabelGrids');

/** How many integer labels the scene drew along its axes. */
export const axisLabelCount = (page: Page) =>
  page.evaluate(() => {
    const t = (window as unknown as { __test?: { axisLabelCount?: () => number } }).__test;
    if (!t) throw new Error('missing __test');
    return t.axisLabelCount?.() ?? 0;
  });

/** Drag a basis vector from one grid position to another (both in grid units). */
export const dragBasis = async (
  page: Page,
  from: readonly [number, number],
  to: readonly [number, number],
): Promise<void> => {
  const start = (await gridToScreen(page, from[0], from[1]))!;
  const end = (await gridToScreen(page, to[0], to[1]))!;
  await dragFromTo(page, start, end);
};

/** Drag a polygon corner from one grid position to another (both in grid units). */
export const dragCorner = async (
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

/** Assert the current question's figure is on screen and its committed asset decoded (a
 * broken src decodes to zero width), whether it is a still image or an animation. */
export const expectFigureRenders = async (page: Page): Promise<void> => {
  const figure = page.locator('[data-test="figure"]');
  await expect(figure).toBeVisible();
  await expect
    .poll(async () =>
      figure.evaluate((element) =>
        element instanceof HTMLVideoElement
          ? element.videoWidth
          : (element as HTMLImageElement).naturalWidth,
      ),
    )
    .toBeGreaterThan(0);
};

/** Select a question in the shell picker; question id must be present in the catalog. */
export const pickQuestion = async (page: Page, id: string): Promise<void> => {
  await page.selectOption('[data-test="question-picker"]', id);
};

/** Click a left matching tile then the right tile to form a pairing (tiles are shuffled, so
 * locators match by text content, not position). */
export const pairTiles = async (page: Page, left: string, right: string): Promise<void> => {
  await page.locator('[data-test="matching-left"] button', { hasText: left }).click();
  await page.locator('[data-test="matching-right"] button', { hasText: right }).click();
};

/** Enter the dev single-question browser from the lesson list (`/`). The dev-only
 * "Browse questions" control is stripped from production builds, so this is the e2e
 * path into a single, resettable question (the shell's first page is the lesson list). */
export const openSingleQuestion = async (page: Page): Promise<void> => {
  await page.goto('/');
  await page.locator('[data-test="dev-browse"]').click();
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
