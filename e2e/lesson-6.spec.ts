// Headless-browser suite for lesson-6 ("the determinant").
// Proves the rail-constrained polygon interactive and the lesson's committed figure asset.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const POLYGON_ID = 'linear-algebra/lesson-6/parallelogram-area';
const FIGURE_ID = 'linear-algebra/lesson-6/scaled-area';
const TARGET = [
  [0, 0],
  [1, 0],
  [2, 2],
  [1, 2],
] as const;

const dragCorner = async (
  page: import('@playwright/test').Page,
  from: readonly [number, number],
  to: readonly [number, number],
): Promise<void> => {
  await h.dragFromTo(
    page,
    (await h.gridToScreen(page, from[0], from[1]))!,
    (await h.gridToScreen(page, to[0], to[1]))!,
  );
};

test.describe('lesson-6', () => {
  test.describe('parallelogram-area', () => {
    test.beforeEach(async ({ page }) => {
      await h.openSingleQuestion(page);
      await h.pickQuestion(page, POLYGON_ID);
      await h.waitScene(page);
    });

    test('canonical answer grades Correct! and consumes the user polygon', async ({ page }) => {
      await dragCorner(page, [3, 0], TARGET[1]);
      await dragCorner(page, [3, 2], TARGET[2]);
      await expect.poll(async () => h.polygonCorners(page)).toEqual(TARGET);

      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
      expect(await h.polygonVisible(page)).toBe(false);
      expect(await h.answerPolygon(page)).toBe(true);
    });

    test('starting quadrilateral is wrong and reveals the answer polygon', async ({ page }) => {
      await page.locator('[data-test="check"]').click();

      await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
      expect(await h.polygonVisible(page)).toBe(true);
      expect(await h.answerPolygon(page)).toBe(true);
    });

    test('projects an interior drag onto the nearest rail', async ({ page }) => {
      await dragCorner(page, [3, 0], [2, 1]);
      await expect
        .poll(async () => h.polygonCorners(page))
        .toEqual([
          [0, 0],
          [0, 1],
          [3, 2],
          [1, 2],
        ]);
    });

    test('clamps a drag past the pin to the pin', async ({ page }) => {
      await dragCorner(page, [3, 0], [-2, 0]);
      await expect
        .poll(async () => h.polygonCorners(page))
        .toEqual([
          [0, 0],
          [0, 0],
          [3, 2],
          [1, 2],
        ]);
    });
  });

  test('a lesson-6 figure renders its committed image', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, FIGURE_ID);

    const figure = page.locator('[data-test="figure"]');
    await expect(figure).toBeVisible();
    await expect
      .poll(async () => figure.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  });
});
