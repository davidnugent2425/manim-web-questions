// Headless-browser suite for lesson-7 ("inverse matrices, column space and null space").
// Proves predicate grading accepts a valid rank-1 transformation other than the example,
// while wrong answers still reveal the example (with no component numbers on it, since it
// is one answer of many), alongside the lesson's data questions.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const RANK_ID = 'linear-algebra/lesson-7/rank-1-transformation';
const MATCH_ID = 'linear-algebra/lesson-7/rank-and-column-space';
const FIGURE_ID = 'linear-algebra/lesson-7/full-rank-animation';
const RED = '#FC6255';

test.describe('lesson-7', () => {
  test.describe('rank-1-transformation', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, RANK_ID);
      await h.waitScene(page);
    });

    test('accepts a collinear pair different from the revealed example', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [1, 0]);
      await h.dragBasis(page, [0, 1], [2, 0]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.revealedMatrix(page)).toEqual([
        [1, 2],
        [0, 0],
      ]);
      expect(await h.basisVisible(page)).toEqual({ i: false, j: false });
      expect(await h.hintArrowCount(page)).toBe(2);
      expect(await h.componentLabelCount(page)).toBe(0);
    });

    test('reddens the identity and reveals the example answer', async ({ page }) => {
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.basisVisible(page)).toEqual({ i: true, j: true });
      const colors = (await h.basisColors(page))!;
      expect(colors.i.toUpperCase()).toBe(RED);
      expect(colors.j.toUpperCase()).toBe(RED);
      expect(await h.revealedMatrix(page)).toEqual([
        [1, 2],
        [1, 2],
      ]);
      expect(await h.hintArrowCount(page)).toBe(2);
      expect(await h.componentLabelCount(page)).toBe(0);
    });
  });

  test.describe('data questions', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
    });

    test('matching is all-or-nothing', async ({ page }) => {
      await h.pickQuestion(page, MATCH_ID);
      await page.locator('[data-test="match-left-0"]').click();
      await page.locator('[data-test="match-right-1"]').click();
      await page.locator('[data-test="match-left-1"]').click();
      await page.locator('[data-test="match-right-0"]').click();
      await page.locator('[data-test="match-left-2"]').click();
      await page.locator('[data-test="match-right-2"]').click();
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    });

    test('full-rank figure renders', async ({ page }) => {
      await h.pickQuestion(page, FIGURE_ID);
      const figure = page.locator('[data-test="figure"]');
      await expect(figure).toBeVisible();
      await expect
        .poll(async () => figure.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    });
  });
});
