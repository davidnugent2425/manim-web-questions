// Headless-browser suite for lesson-3 ("linear transformations & matrices").
// Proves, against the real dev build:
//   (BT-A)  the transform interactive starts with î at (1,0) purple and ĵ at (0,1) yellow
//   (BT-B)  dragging a basis vector snaps it to whole grid units and stretches the live grid
//   (BT-C)  the correct pair (-3,0) & (3,-2) => "Correct!", both vectors consumed, two
//           green answer arrows with their component numbers, both labels green
//   (BT-D)  one right + one wrong => "Not quite", only the wrong vector stays, in red
//   (FIG)   a figure question plays its committed animation, described for a screen reader
//   (MS)    the select-all item grades the exact set of collapsing transformations
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const TRANSFORM_ID = 'linear-algebra/lesson-3/transform-i-and-j';
const FIGURE_ID = 'linear-algebra/lesson-3/transform-matrix';
const MULTI_ID = 'linear-algebra/lesson-3/collapse-to-a-line';
const TARGET_I = [-3, 0] as const;
const TARGET_J = [3, -2] as const;
const PURPLE = '#9A72AC';
const YELLOW = '#FFFF00';
const GREEN = '#83C167';
const RED = '#FC6255';

test.describe('lesson-3', () => {
  test.describe('transform-i-and-j', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, TRANSFORM_ID);
      await h.waitScene(page);
    });

    test('(BT-A) starts with î and ĵ on the untransformed basis', async ({ page }) => {
      await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);

      const grid = (await h.basisGrid(page))!;
      expect(grid.i[0]).toBeCloseTo(1, 5);
      expect(grid.i[1]).toBeCloseTo(0, 5);
      expect(grid.j[0]).toBeCloseTo(0, 5);
      expect(grid.j[1]).toBeCloseTo(1, 5);

      const colors = (await h.basisColors(page))!;
      expect(colors.i.toUpperCase()).toBe(PURPLE);
      expect(colors.j.toUpperCase()).toBe(YELLOW);
    });

    test('(BT-B) a drag snaps to the grid and the live grid follows', async ({ page }) => {
      const before = (await h.transformedSize(page))!;

      // Aim past (3,0) by more than a half unit: the drop still snaps back to (3,0),
      // because this scene reads a transformation off whole grid units.
      const from = (await h.gridToScreen(page, 1, 0))!;
      const to = (await h.gridToScreen(page, 3.4, 0))!;
      await h.dragFromTo(page, from, to);

      const grid = (await h.basisGrid(page))!;
      expect(grid.i[0]).toBeCloseTo(3, 5);
      expect(grid.i[1]).toBeCloseTo(0, 5);

      // î tripled along x, so the transformed grid is three times as wide, same height.
      const after = (await h.transformedSize(page))!;
      expect(after.width / before.width).toBeCloseTo(3, 1);
      expect(after.height).toBeCloseTo(before.height, 1);
    });

    test('(BT-C) the correct pair -> Correct!, both consumed, two green answer arrows', async ({
      page,
    }) => {
      await h.dragBasis(page, [1, 0], TARGET_I);
      await h.dragBasis(page, [0, 1], TARGET_J);

      const dropped = (await h.basisGrid(page))!;
      expect(dropped.i[0]).toBeCloseTo(TARGET_I[0], 5);
      expect(dropped.i[1]).toBeCloseTo(TARGET_I[1], 5);
      expect(dropped.j[0]).toBeCloseTo(TARGET_J[0], 5);
      expect(dropped.j[1]).toBeCloseTo(TARGET_J[1], 5);

      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      await expect(page.locator('[data-test="check"]')).toBeDisabled();
      expect(await h.basisVisible(page)).toEqual({ i: false, j: false });
      expect(await h.hintArrowCount(page)).toBe(2);
      // One number per non-zero component of the answer: -3 for î, and 3 and -2 for ĵ.
      expect(await h.componentLabelCount(page)).toBe(3);
      // ĵ's -2 goes left of its vertical guide at x = 3, clear of ĵ's own label right of it.
      const components = (await h.componentLabelGrids(page))!;
      const vertical = components.filter(([x]) => Math.abs(x - 3) < 1);
      expect(vertical).toHaveLength(1);
      expect(vertical[0][0]).toBeLessThan(2.9);

      const labels = (await h.labelColors(page))!;
      expect(labels.i.toUpperCase()).toBe(GREEN);
      expect(labels.j.toUpperCase()).toBe(GREEN);
    });

    test('(BT-D) one right, one wrong -> Not quite, only the wrong vector stays (red)', async ({
      page,
    }) => {
      await h.dragBasis(page, [1, 0], TARGET_I);
      await h.dragBasis(page, [0, 1], [2, 2]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.basisVisible(page)).toEqual({ i: false, j: true });
      expect((await h.basisColors(page))!.j.toUpperCase()).toBe(RED);
      expect(await h.hintArrowCount(page)).toBe(2);
    });
  });

  test.describe('data questions', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
    });

    test('(FIG) the figure question plays its committed animation', async ({ page }) => {
      await h.pickQuestion(page, FIGURE_ID);
      const figure = page.locator('[data-test="figure"]');
      await expect(figure).toBeVisible();
      // An animated figure is a muted, looping video rather than a GIF, and carries its
      // description for a screen reader (a <video> has no alt).
      await expect(figure).toHaveJSProperty('tagName', 'VIDEO');
      await expect(figure).toHaveAttribute('aria-label', /transformation of a 2D grid/);
      await expect(figure).toHaveJSProperty('loop', true);
      await expect(figure).toHaveJSProperty('muted', true);
      // The asset resolves, and plays unprompted.
      await h.expectFigureRenders(page);
      await expect
        .poll(async () => figure.evaluate((video) => (video as HTMLVideoElement).currentTime))
        .toBeGreaterThan(0);
    });

    test('(MS) select-all: the exact set of collapsing transformations is correct', async ({
      page,
    }) => {
      await h.pickQuestion(page, MULTI_ID);
      await expect(page.locator('[data-test="options-hint"]')).toBeVisible();
      await expect(page.locator('[data-test="options"] button')).toHaveCount(3);

      await page.locator('[data-test="option-correct"]').first().click();
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

      await page.locator('[data-test="reset"]').click();
      await page.locator('[data-test="option-correct"]').first().click();
      await page.locator('[data-test="option-correct"]').nth(1).click();
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    });
  });
});
