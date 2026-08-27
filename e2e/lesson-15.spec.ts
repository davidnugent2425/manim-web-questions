// Headless-browser suite for lesson-15 ("a quick trick for computing eigenvalues"): its
// questions are all data, so this covers the three-row matching item and one of the
// multiple-choice items rendering and grading in the shell.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const MATCH_ID = 'linear-algebra/lesson-15/eigenvalue-trick-terms';
const CHOICE_ID = 'linear-algebra/lesson-15/mean-of-eigenvalues';

test.describe('lesson-15', () => {
  test('the eigenvalue-trick matching item grades its three rows', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, MATCH_ID);

    // The tiles are LaTeX-rendered, so pair them by their pair index (a correct pairing is
    // the same index on both sides) rather than by text.
    await expect(page.locator('[data-test="matching-left"] button')).toHaveCount(3);
    for (const pair of [0, 1, 2]) {
      await page.locator(`[data-test="match-left-${pair}"]`).click();
      await page.locator(`[data-test="match-right-${pair}"]`).click();
    }
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
  });

  test('the mean-of-eigenvalues item grades and explains', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, CHOICE_ID);

    await page.locator('[data-test="option-wrong"]').first().click();
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    await page.locator('[data-test="reset"]').click();
    await page.locator('[data-test="option-correct"]').first().click();
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="explanation"]')).toContainText('half the trace');
  });
});
