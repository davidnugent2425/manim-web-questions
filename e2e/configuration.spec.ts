// Headless-browser suite for the configuration seams: a custom `FrameConfig` (canvas
// size, plane range, world scale, snap grid) driven through the `drag-custom-frame`
// and `basis-custom-frame` fixtures, and a `setTheme` override driven through
// `drag-themed`.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

test.describe('custom frame (440x440 canvas, ±4 over 8, whole-unit snap)', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'drag-custom-frame');
  });

  test('renders a canvas at the configured size with square unit cells', async ({ page }) => {
    const box = (await page.locator('[data-test="host"] canvas').boundingBox())!;
    expect(box.width).toBeCloseTo(440, 0);
    expect(box.height).toBeCloseTo(440, 0);

    // xLength 8 across a 440px / 8-unit frame: one grid unit is 55px, both ways.
    const origin = (await h.gridToScreen(page, 0, 0))!;
    const right = (await h.gridToScreen(page, 1, 0))!;
    const up = (await h.gridToScreen(page, 0, 1))!;
    expect(Math.abs(right.x - origin.x)).toBeCloseTo(55, 0);
    expect(Math.abs(up.y - origin.y)).toBeCloseTo(55, 0);
  });

  test('drops snap to the configured whole-unit grid, not the default 0.5', async ({ page }) => {
    await h.dragGrid(page, [-1, 1], [1.4, 1.6]);
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(1, 6); // 0.5 snapping would give 1.5
    expect(gy).toBeCloseTo(2, 6);
  });

  test('drops clamp to the configured ±4 range', async ({ page }) => {
    await h.dragGrid(page, [-1, 1], [3.7, -3.7]);
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(4, 6);
    expect(gy).toBeCloseTo(-4, 6);
  });
});

test.describe('basis transform on a custom frame (440x440, ±4 over 8, dragLimit ±2)', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'basis-custom-frame');
  });

  test('draws the basis grid to the extent the frame needs, not the stock extent', async ({
    page,
  }) => {
    const box = (await page.locator('[data-test="host"] canvas').boundingBox())!;
    expect(box.width).toBeCloseTo(440, 0);
    expect(box.height).toBeCloseTo(440, 0);

    // Each grid line runs ±12 grid units at 1 world unit each: enough to cross the
    // square 8-unit frame on its diagonal. The stock extent (run 14) would give 28.
    const size = (await h.transformedSize(page))!;
    expect(size.width).toBeCloseTo(24, 1);
    expect(size.height).toBeCloseTo(24, 1);
  });

  test('drags clamp at the spec dragLimit, not the frame-derived bound', async ({ page }) => {
    await h.dragGrid(page, [1, 0], [3.4, 0]); // past the ±2 limit
    const grid = (await h.basisGrid(page))!;
    expect(grid.i[0]).toBeCloseTo(2, 5);
    expect(grid.i[1]).toBeCloseTo(0, 5);
  });
});

test.describe('theme override', () => {
  test('the dot draws in the overridden vector color', async ({ page }) => {
    await h.openFixture(page, 'drag-themed');
    expect((await h.dotColor(page))!.toUpperCase()).toBe('#FF00AA');
  });

  test('grading reveals in the overridden correct color', async ({ page }) => {
    await h.openFixture(page, 'drag-themed');
    await h.dragGrid(page, [-1, 1], [2, 3]); // wrong on purpose
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#00B3B3');
  });

  test('switching to another fixture restores the default theme', async ({ page }) => {
    await h.openFixture(page, 'drag-themed');
    await page.selectOption('[data-test="question-picker"]', 'drag-target');
    await h.waitScene(page);
    expect((await h.dotColor(page))!.toUpperCase()).toBe('#58C4DD'); // BLUE_C
  });
});
