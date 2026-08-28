// Headless-browser suite for the drag-target family's grading/constraint variants:
//   drag-predicate: `accept` grading takes any v with v·w < 0, and a wrong answer
//                   reveals the fixture's example target
//   drag-axis:      the answer dot is confined to the x-axis rail (axis: 'x')
import { expect, test } from '@playwright/test';
import * as h from './helpers';

test.describe('drag-predicate', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'drag-predicate');
  });

  test('accepts a non-example answer that satisfies the predicate', async ({ page }) => {
    // (-1, 0)·(2, 1) = -2 < 0: right, without being the example target (-2, -1).
    await h.dragFromTo(
      page,
      (await h.gridToScreen(page, 1.5, 2))!,
      (await h.gridToScreen(page, -1, 0))!,
    );
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    expect(await h.revealedGrid(page)).toEqual([-1, 0]);
  });

  test('rejects the starting answer and reveals the example', async ({ page }) => {
    // (1.5, 2)·(2, 1) = 5 > 0: wrong, so the reveal shows the example target.
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect(await h.revealedGrid(page)).toEqual([-2, -1]);
  });
});

test.describe('drag-axis', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'drag-axis');
  });

  test('keeps the answer dot on the x-axis', async ({ page }) => {
    const from = (await h.gridToScreen(page, 2.5, 0))!;
    const to = (await h.gridToScreen(page, 2.5, 2))!;
    await h.dragFromTo(page, from, to);
    const position = (await h.readGrid(page))!;
    expect(position[1]).toBeCloseTo(0, 5);
  });

  test('grades the target correctly', async ({ page }) => {
    await h.dragFromTo(
      page,
      (await h.gridToScreen(page, 2.5, 0))!,
      (await h.gridToScreen(page, -2, 0))!,
    );
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
  });
});
