// Headless-browser suite for lesson-16 ("abstract vector spaces").
// Proves the function-as-a-vector item reads the polynomial's coefficients off the plane,
// and that the eight vector-space rules render as a matching item.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const VECTOR_ID = 'linear-algebra/lesson-16/function-to-vector';
const RULES_ID = 'linear-algebra/lesson-16/vector-space-rules';

test.describe('lesson-16', () => {
  test.describe('function-to-vector', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, VECTOR_ID);
      await h.waitScene(page);
    });

    test('the vector label is held back until the answer is revealed', async ({ page }) => {
      expect(await h.labelVisible(page)).toBe(false);

      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.labelVisible(page)).toBe(true);
    });

    test("the function's coefficients grade Correct! and consume the arrow", async ({ page }) => {
      await h.dragFromTo(
        page,
        (await h.gridToScreen(page, 1, -1))!,
        (await h.gridToScreen(page, 2, -3))!,
      );
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedGrid(page)).toEqual([2, -3]);
      expect(await h.vectorVisible(page)).toBe(false);
    });

    test('a swapped pair of coefficients is wrong and reveals the components', async ({ page }) => {
      await h.dragFromTo(
        page,
        (await h.gridToScreen(page, 1, -1))!,
        (await h.gridToScreen(page, -3, 2))!,
      );
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.revealedGrid(page)).toEqual([2, -3]);
      await expect(page.locator('[data-test="explanation"]')).toContainText('basis functions');
    });
  });

  test('the vector-space rules render as eight matching pairs', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, RULES_ID);

    await expect(page.locator('[data-test="matching-left"] button')).toHaveCount(8);
    await expect(page.locator('[data-test="matching-right"] button')).toHaveCount(8);
    await expect(page.locator('[data-test="matching-left"] .katex').first()).toBeVisible();
  });
});
