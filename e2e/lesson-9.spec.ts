// Headless-browser suite for lesson-9 ("dot products and duality").
// Proves predicate grading accepts non-example answers, wrong answers reveal examples,
// and the scalar dot-product answer remains constrained to the x-axis.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const NEGATIVE_ID = 'linear-algebra/lesson-9/negative-dot-product';
const ZERO_ID = 'linear-algebra/lesson-9/zero-dot-product';
const CALCULATE_ID = 'linear-algebra/lesson-9/calculate-dot-product';

test.describe('lesson-9', () => {
  test.describe('negative-dot-product', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, NEGATIVE_ID);
      await h.waitScene(page);
    });

    test('accepts a negative-dot-product answer different from the example', async ({ page }) => {
      await h.dragFromTo(
        page,
        (await h.gridToScreen(page, 1.5, 2))!,
        (await h.gridToScreen(page, -1, 0))!,
      );
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedGrid(page)).toEqual([-1, 0]);
    });

    test('wrong answer reveals the example', async ({ page }) => {
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.revealedGrid(page)).toEqual([-2, -1]);
      await expect(page.locator('[data-test="explanation"]')).toContainText(
        'The dot product of two vectors is negative',
      );
    });
  });

  test.describe('zero-dot-product', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, ZERO_ID);
      await h.waitScene(page);
    });

    test('accepts a non-example perpendicular answer', async ({ page }) => {
      await h.dragFromTo(
        page,
        (await h.gridToScreen(page, 1.5, 1.5))!,
        (await h.gridToScreen(page, -3, 0))!,
      );
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedGrid(page)).toEqual([-3, 0]);
    });

    test('rejects the initial non-perpendicular answer and reveals the example', async ({
      page,
    }) => {
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.revealedGrid(page)).toEqual([3, 0]);
      await expect(page.locator('[data-test="explanation"]')).toContainText(
        'The dot product of two vectors is zero',
      );
    });
  });

  test.describe('calculate-dot-product', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, CALCULATE_ID);
      await h.waitScene(page);
    });

    test('keeps the answer dot on the x-axis', async ({ page }) => {
      const from = (await h.gridToScreen(page, 2.5, 0))!;
      const to = (await h.gridToScreen(page, 2.5, 2))!;
      await h.dragFromTo(page, from, to);
      const position = (await h.readGrid(page))!;
      expect(position[1]).toBeCloseTo(0, 5);
    });

    test('grades -2 correctly', async ({ page }) => {
      await h.dragFromTo(
        page,
        (await h.gridToScreen(page, 2.5, 0))!,
        (await h.gridToScreen(page, -2, 0))!,
      );
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    });
  });
});
