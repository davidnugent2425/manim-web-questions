// Headless-browser suite for the basis-transform scene family:
//   basis-transform: exact-matrix grading with a live grid and component reveal
//   basis-span: predicate grading over a shaded span, no live grid, numbered axes
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const TARGET_I = [-3, 0] as const;
const TARGET_J = [3, -2] as const;

const PURPLE = '#9A72AC';
const YELLOW = '#FFFF00';
const GREEN = '#83C167';
const RED = '#FC6255';

test.describe('basis-transform', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'basis-transform');
  });

  test('starts with î and ĵ on the untransformed basis', async ({ page }) => {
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

  test('a drag snaps to the grid and the live grid follows', async ({ page }) => {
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

  test('the correct pair -> Correct!, both consumed, two green answer arrows', async ({ page }) => {
    await h.dragGrid(page, [1, 0], TARGET_I);
    await h.dragGrid(page, [0, 1], TARGET_J);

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

  test('one right, one wrong -> Not quite, only the wrong vector stays (red)', async ({ page }) => {
    await h.dragGrid(page, [1, 0], TARGET_I);
    await h.dragGrid(page, [0, 1], [2, 2]);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect(await h.basisVisible(page)).toEqual({ i: false, j: true });
    expect((await h.basisColors(page))!.j.toUpperCase()).toBe(RED);
    expect(await h.hintArrowCount(page)).toBe(2);
  });

  test('reset restores the untransformed basis without reloading', async ({ page }) => {
    await h.dragGrid(page, [1, 0], [2, 2]);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    await page.locator('[data-test="reset"]').click();
    await h.waitScene(page);
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    const grid = (await h.basisGrid(page))!;
    expect(grid.i[0]).toBeCloseTo(1, 5);
    expect(grid.i[1]).toBeCloseTo(0, 5);
    expect(grid.j[0]).toBeCloseTo(0, 5);
    expect(grid.j[1]).toBeCloseTo(1, 5);
  });
});

test.describe('basis-span', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'basis-span');
  });

  test('numbers both axes, skipping the origin', async ({ page }) => {
    // ±5 columns and ±3 rows are the whole units the camera frame shows, 0 unlabelled.
    expect(await h.axisLabelCount(page)).toBe(16);
  });

  test('the shaded span follows the pair', async ({ page }) => {
    await h.dragGrid(page, [1, 0], [-3, 0]);
    await expect
      .poll(async () => h.spanGrid(page))
      .toEqual([
        [0, 0],
        [0, 1],
        [-3, 1],
        [-3, 0],
      ]);
  });

  test('accepts a pair satisfying the predicate other than the revealed example', async ({
    page,
  }) => {
    // v x w = 3 with w at (0, 3) and v at (1, 0): area 3, v to the right of w.
    await h.dragGrid(page, [1, 0], [0, 3]);
    await h.dragGrid(page, [0, 1], [1, 0]);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    expect(await h.revealedMatrix(page)).toEqual([
      [0, 1],
      [3, 0],
    ]);
    expect((await h.spanColor(page))!.toUpperCase()).toBe(GREEN);
  });

  test('a pair failing the predicate is wrong and reveals the example', async ({ page }) => {
    await h.dragGrid(page, [1, 0], [3, 0]);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect(await h.revealedMatrix(page)).toEqual([
      [-3, 0],
      [0, 1],
    ]);
    expect(await h.componentLabelCount(page)).toBe(0);
    expect((await h.spanColor(page))!.toUpperCase()).toBe(RED);
  });
});
