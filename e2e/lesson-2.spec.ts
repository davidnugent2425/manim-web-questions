// Headless-browser suite for lesson-2 ("linear combinations, span, and basis vectors").
// Proves, against the real dev build:
//   (LC-A)  the linear-combination interactive renders v=(-2,-1) yellow, w=(2,-1) purple
//           and the blue combination dot at the start grid (0,1.5)
//   (LC-B)  the correct drop (-2,3) => "Correct!", the user's vector is consumed, the
//           label turns green and the three faded chain hints are drawn
//   (LC-C)  a wrong drop => red dot, green answer arrow + chain hints, label migrates
//   (MS-A)  "which are linear combinations" is a select-all item: a partial selection is
//           graded wrong, the full set is graded correct
//   (MQ)    matching tiles render their column-vector labels as maths (KaTeX in the DOM)
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const COMBO_ID = 'linear-algebra/lesson-2/drag-linear-combination';
const MULTI_ID = 'linear-algebra/lesson-2/linear-combinations';
const SPAN_ID = 'linear-algebra/lesson-2/span-shapes';
const CORRECT = [-2, 3] as const;
const START = [0, 1.5] as const;

test.describe('lesson-2', () => {
  test.describe('drag-linear-combination', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, COMBO_ID);
      await h.waitScene(page);
    });

    test('(LC-A) renders the two input vectors and the blue combination dot at the start', async ({
      page,
    }) => {
      await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
      expect((await h.labelGlyphs(page))!).toBeGreaterThan(0);

      const inputs = (await h.inputGridVectors(page))!;
      expect(inputs.v[0]).toBeCloseTo(-2, 5);
      expect(inputs.v[1]).toBeCloseTo(-1, 5);
      expect(inputs.w[0]).toBeCloseTo(2, 5);
      expect(inputs.w[1]).toBeCloseTo(-1, 5);

      const colors = (await h.inputVectorColors(page))!;
      expect(colors.v.toUpperCase()).toBe('#FFFF00');
      expect(colors.w.toUpperCase()).toBe('#9A72AC');

      const [gx, gy] = (await h.readGrid(page))!;
      expect(gx).toBeCloseTo(START[0], 5);
      expect(gy).toBeCloseTo(START[1], 5);
    });

    test('(LC-B) correct drop -> Correct!, vector consumed, three chain hints', async ({
      page,
    }) => {
      const start = (await h.gridToScreen(page, START[0], START[1]))!;
      const target = (await h.gridToScreen(page, CORRECT[0], CORRECT[1]))!;
      await h.dragFromTo(page, start, target);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      await expect(page.locator('[data-test="check"]')).toBeDisabled();
      expect(await h.vectorVisible(page)).toBe(false);
      expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
      expect(await h.hintArrowCount(page)).toBe(3); // -v, then -w twice
    });

    test('(LC-C) wrong drop -> red dot, chain hints, label migrates & turns green', async ({
      page,
    }) => {
      const start = (await h.gridToScreen(page, START[0], START[1]))!;
      const wrong = (await h.gridToScreen(page, 2, 3))!;
      await h.dragFromTo(page, start, wrong);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect((await h.dotColor(page))!.toUpperCase()).toBe('#FC6255'); // RED_C
      expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
      expect(await h.hintArrowCount(page)).toBe(3);

      // The label migrated to just left of the correct tip (-2,3), even on a miss.
      const cEnd = (await h.correctVectorEnd(page))!;
      const center = (await h.labelCenter(page))!;
      expect(Math.hypot(center.x - (cEnd[0] - 1.1), center.y - cEnd[1])).toBeLessThan(0.6);
    });
  });

  test.describe('text questions', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
    });

    test('(MS-A) select-all item: a partial selection is wrong, the full set is correct', async ({
      page,
    }) => {
      await h.pickQuestion(page, MULTI_ID);
      await expect(page.locator('[data-test="options-hint"]')).toBeVisible();
      await expect(page.locator('[data-test="options"] button')).toHaveCount(3);

      // One of the two correct options only: not enough for an exact-set grade.
      await page.locator('[data-test="option-correct"]').first().click();
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

      await page.locator('[data-test="reset"]').click();
      await expect(page.locator('[data-test="verdict"]')).toHaveText('');

      await page.locator('[data-test="option-correct"]').first().click();
      await page.locator('[data-test="option-correct"]').nth(1).click();
      await page.locator('[data-test="check"]').click();
      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    });

    test('(MQ) matching tiles render their column vectors as maths', async ({ page }) => {
      await h.pickQuestion(page, SPAN_ID);
      await expect(page.locator('[data-test="matching-left"] button')).toHaveCount(3);
      await expect(page.locator('[data-test="matching-left"] .katex').first()).toBeVisible();
      await expect(
        page.locator('[data-test="matching-right"] button', { hasText: 'A line' }),
      ).toBeVisible();
    });
  });
});
