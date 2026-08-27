// Headless-browser suite for lesson-11 ("cross products in the light of 3D
// transformations"): its questions are all data, so this covers the matching item that
// carries a figure.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const MATCH_ID = 'linear-algebra/lesson-11/parallelepiped-volume-methods';

test.describe('lesson-11', () => {
  test('the parallelepiped matching item pairs both rows against its figure', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, MATCH_ID);

    await h.expectFigureRenders(page);

    await h.pairTiles(page, 'Height', 'Length of projection');
    // Both right tiles start "Length of", so the base-area one is the leftover.
    await page.locator('[data-test="matching-left"] button', { hasText: 'Base Area' }).click();
    await page.locator('[data-test="matching-right"] button:not(.matched)').click();
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
  });
});
