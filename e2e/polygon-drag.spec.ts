// Headless-browser suite for the polygon-drag scene family:
//   polygon-free:  a free (un-railed) corner drags anywhere; grading consumes a correct
//                  polygon and reveals the green answer polygon either way
//   polygon-rails: a pinned corner projects onto the horizontal/vertical rails through
//                  its pin and clamps to the pin when dragged past it
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const FREE_TARGET = [
  [0, 0],
  [2, 0],
  [3, 1],
  [1, 1],
] as const;

const RAIL_TARGET = [
  [0, 0],
  [1, 0],
  [2, 2],
  [1, 2],
] as const;

test.describe('polygon-free', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'polygon-free');
  });

  test('the free corner drags anywhere, off any rail', async ({ page }) => {
    await h.dragGrid(page, [2, 0.5], [-1, 2.5]);
    await expect
      .poll(async () => h.polygonCorners(page))
      .toEqual([
        [0, 0],
        [2, 0],
        [-1, 2.5],
        [1, 1],
      ]);
  });

  test('the target corner grades Correct! and consumes the user polygon', async ({ page }) => {
    await h.dragGrid(page, [2, 0.5], FREE_TARGET[2]);
    await expect.poll(async () => h.polygonCorners(page)).toEqual(FREE_TARGET);

    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    expect(await h.polygonVisible(page)).toBe(false);
    expect(await h.answerPolygon(page)).toBe(true);
  });

  test('the starting quadrilateral is wrong and reveals the answer polygon', async ({ page }) => {
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect(await h.polygonVisible(page)).toBe(true);
    expect(await h.answerPolygon(page)).toBe(true);
  });

  test('reset restores the starting corners without reloading', async ({ page }) => {
    await h.dragGrid(page, [2, 0.5], [-1, 2.5]);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    await page.locator('[data-test="reset"]').click();
    await h.waitScene(page);
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    await expect
      .poll(async () => h.polygonCorners(page))
      .toEqual([
        [0, 0],
        [2, 0],
        [2, 0.5],
        [1, 1],
      ]);
    expect(await h.answerPolygon(page)).toBe(false);
  });
});

test.describe('polygon-rails', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'polygon-rails');
  });

  test('canonical answer grades Correct! and consumes the user polygon', async ({ page }) => {
    await h.dragGrid(page, [3, 0], RAIL_TARGET[1]);
    await h.dragGrid(page, [3, 2], RAIL_TARGET[2]);
    await expect.poll(async () => h.polygonCorners(page)).toEqual(RAIL_TARGET);

    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    expect(await h.polygonVisible(page)).toBe(false);
    expect(await h.answerPolygon(page)).toBe(true);
  });

  test('the starting quadrilateral is wrong and reveals the answer polygon', async ({ page }) => {
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect(await h.polygonVisible(page)).toBe(true);
    expect(await h.answerPolygon(page)).toBe(true);
  });

  test('projects an interior drag onto the nearest rail', async ({ page }) => {
    await h.dragGrid(page, [3, 0], [2, 1]);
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
    await h.dragGrid(page, [3, 0], [-2, 0]);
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
