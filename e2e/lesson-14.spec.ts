// Headless-browser suite for lesson-14 ("eigenvectors and eigenvalues").
// Proves the open-ended eigenvector item accepts any transformation that leaves ĵ on the
// y-axis, and that its select-all sibling grades all-or-nothing against its figure.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const EIGENVECTOR_ID = 'linear-algebra/lesson-14/j-as-eigenvector';
const SELECT_ALL_ID = 'linear-algebra/lesson-14/which-are-eigenvectors';

test.describe('lesson-14', () => {
  test.describe('j-as-eigenvector', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, EIGENVECTOR_ID);
      await h.waitScene(page);
    });

    test('accepts a sheared î with ĵ scaled up the y-axis', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [2, -1]);
      await h.dragBasis(page, [0, 1], [0, 3]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedMatrix(page)).toEqual([
        [2, 0],
        [-1, 3],
      ]);
    });

    test('rejects a ĵ pulled off the y-axis and reveals the example', async ({ page }) => {
      await h.dragBasis(page, [0, 1], [2, 1]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.revealedMatrix(page)).toEqual([
        [1, 0],
        [1, 2],
      ]);
      await expect(page.locator('[data-test="explanation"]')).toContainText('on its own span');
    });
  });

  test('the select-all eigenvector item is all-or-nothing, and its figure renders', async ({
    page,
  }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, SELECT_ALL_ID);

    await h.expectFigureRenders(page);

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
