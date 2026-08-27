// Headless-browser suite for lesson-13 ("change of basis").
// Proves the basis scene carries a fixed vector through the user's transformation: it
// follows the pair while dragging, and grading reveals where the answer sends it.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const CHANGE_ID = 'linear-algebra/lesson-13/change-of-basis';
const MCQ_ID = 'linear-algebra/lesson-13/basis-to-standard';

test.describe('lesson-13', () => {
  test.describe('change-of-basis', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, CHANGE_ID);
      await h.waitScene(page);
    });

    test('the tracked vector starts on its untransformed coordinates', async ({ page }) => {
      expect(await h.trackedGrid(page)).toEqual([1, 2]);
    });

    test('the tracked vector follows the pair while they move', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [-3, 0]);
      // î at (-3,0), ĵ still at (0,1): 1·(-3,0) + 2·(0,1).
      await expect.poll(async () => h.trackedGrid(page)).toEqual([-3, 2]);
    });

    test('the target basis grades Correct! and lands the tracked vector', async ({ page }) => {
      await h.dragBasis(page, [1, 0], [-3, 0]);
      await h.dragBasis(page, [0, 1], [3, -1]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.trackedGrid(page)).toEqual([3, -2]);
      expect(await h.trackedVisible(page)).toBe(false);
      expect(await h.basisVisible(page)).toEqual({ i: false, j: false });
    });

    test('the identity is wrong and reveals the answer with its components', async ({ page }) => {
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.revealedMatrix(page)).toEqual([
        [-3, 3],
        [0, -1],
      ]);
      expect(await h.trackedVisible(page)).toBe(true);
      expect(await h.componentLabelCount(page)).toBeGreaterThan(0);
    });

    test("the ĵ column's component number sits clear of the ĵ label", async ({ page }) => {
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      // ĵ lands at (3, -1) and parks its own label right of that tip, so the -1 on the
      // vertical guide sits left of the guide with clearance from the label.
      const labels = (await h.componentLabelGrids(page))!;
      const vertical = labels.filter(([x]) => Math.abs(x - 3) < 1);
      expect(vertical).toHaveLength(1);
      expect(vertical[0][0]).toBeLessThan(2.9);
    });
  });

  test('a lesson-13 multiple-choice question embeds its video explanation', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, MCQ_ID);
    await page.locator('[data-test="option-correct"]').click();
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="video-explanation"]')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/P2LTAUO1TdA?start=252&end=420',
    );
  });
});
