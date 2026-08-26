// Headless-browser suite for lesson-4 ("matrix multiplication as composition").
// Proves, against the real dev build:
//   (CT-A)  the composition interactive grades the composed target (-2,0) & (0,-2)
//   (CT-B)  a wrong pair leaves both vectors red and still reveals both answer arrows
//   (VID)   a video-explanation question builds the embed only once graded
//   (FIG)   the composition figure question renders its committed image
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const COMPOSE_ID = 'linear-algebra/lesson-4/rotate-and-scale';
const VIDEO_ID = 'linear-algebra/lesson-4/composition-order';
const FIGURE_ID = 'linear-algebra/lesson-4/composition-animation';
const TARGET_I = [-2, 0] as const;
const TARGET_J = [0, -2] as const;
const RED = '#FC6255';

test.describe('lesson-4', () => {
  test.describe('rotate-and-scale', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, COMPOSE_ID);
      await h.waitScene(page);
    });

    test('(CT-A) the composed target -> Correct!, both consumed', async ({ page }) => {
      await h.dragBasis(page, [1, 0], TARGET_I);
      await h.dragBasis(page, [0, 1], TARGET_J);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.basisVisible(page)).toEqual({ i: false, j: false });
      expect(await h.hintArrowCount(page)).toBe(2);
    });

    test('(CT-B) a wrong pair -> both red, both answers still revealed', async ({ page }) => {
      // Scaled by 2 but not rotated: the right magnitude, the wrong direction.
      await h.dragBasis(page, [1, 0], [2, 0]);
      await h.dragBasis(page, [0, 1], [0, 2]);
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.basisVisible(page)).toEqual({ i: true, j: true });
      const colors = (await h.basisColors(page))!;
      expect(colors.i.toUpperCase()).toBe(RED);
      expect(colors.j.toUpperCase()).toBe(RED);
      expect(await h.hintArrowCount(page)).toBe(2);
    });
  });

  test.describe('data questions', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
    });

    test('(VID) the video explanation embed appears only once graded', async ({ page }) => {
      await h.pickQuestion(page, VIDEO_ID);
      await expect(page.locator('[data-test="video-explanation"]')).toHaveCount(0);

      await page.locator('[data-test="option-correct"]').click();
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      const embed = page.locator('[data-test="video-explanation"]');
      await expect(embed).toBeVisible();
      await expect(embed).toHaveAttribute(
        'src',
        'https://www.youtube.com/embed/XkY2DOUCWMU?start=181&end=268',
      );
    });

    test('(FIG) the composition figure question renders its committed image', async ({ page }) => {
      await h.pickQuestion(page, FIGURE_ID);
      const figure = page.locator('[data-test="figure"]');
      await expect(figure).toBeVisible();
      await expect
        .poll(async () => figure.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    });
  });
});
