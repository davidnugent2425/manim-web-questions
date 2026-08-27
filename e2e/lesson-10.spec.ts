// Headless-browser suite for lesson-10 ("cross products").
// Proves the polygon interactive with a single free (un-railed) corner, and the pair-of-
// vectors variant of the basis scene: no live grid, a shaded span, predicate grading.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const POLYGON_ID = 'linear-algebra/lesson-10/parallelogram-for-cross-product';
const CROSS_ID = 'linear-algebra/lesson-10/cross-product-of-three';
const FIGURE_ID = 'linear-algebra/lesson-10/what-is-cross-product';
const GREEN = '#83C167';
const RED = '#FC6255';
const TARGET = [
  [0, 0],
  [2, 0],
  [3, 1],
  [1, 1],
] as const;

test.describe('lesson-10', () => {
  test.describe('parallelogram-for-cross-product', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, POLYGON_ID);
      await h.waitScene(page);
    });

    test('the free corner drags anywhere, off any rail', async ({ page }) => {
      await h.dragCorner(page, [2, 0.5], [-1, 2.5]);
      await expect
        .poll(async () => h.polygonCorners(page))
        .toEqual([
          [0, 0],
          [2, 0],
          [-1, 2.5],
          [1, 1],
        ]);
    });

    test('the summed corner grades Correct! and consumes the user polygon', async ({ page }) => {
      await h.dragCorner(page, [2, 0.5], TARGET[2]);
      await expect.poll(async () => h.polygonCorners(page)).toEqual(TARGET);

      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.polygonVisible(page)).toBe(false);
      expect(await h.answerPolygon(page)).toBe(true);
    });

    test('the starting quadrilateral is wrong and reveals the answer polygon', async ({ page }) => {
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.polygonVisible(page)).toBe(true);
      expect(await h.answerPolygon(page)).toBe(true);
    });
  });

  test.describe('cross-product-of-three', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, CROSS_ID);
      await h.waitScene(page);
    });

    test('the fixed plane numbers both axes, skipping the origin', async ({ page }) => {
      // ±5 columns and ±3 rows are the whole units the camera frame shows, 0 unlabelled.
      expect(await h.axisLabelCount(page)).toBe(16);
    });

    test('the shaded span follows the pair', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [-3, 0]);
      await expect
        .poll(async () => h.spanGrid(page))
        .toEqual([
          [0, 0],
          [0, 1],
          [-3, 1],
          [-3, 0],
        ]);
    });

    test('accepts a pair spanning 3 other than the revealed example', async ({ page }) => {
      // v x w = 3 with v at (1, 0) and w at (0, 3): area 3, v to the right of w.
      await h.dragBasis(page, [1, 0], [0, 3]);
      await h.dragBasis(page, [0, 1], [1, 0]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedMatrix(page)).toEqual([
        [0, 1],
        [3, 0],
      ]);
      expect((await h.spanColor(page))!.toUpperCase()).toBe(GREEN);
    });

    test('a pair spanning -3 is wrong and reveals the example', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [3, 0]);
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

  test('a lesson-10 figure renders its committed image', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, FIGURE_ID);

    await h.expectFigureRenders(page);
  });
});
