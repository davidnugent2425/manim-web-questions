import { expect, test } from '@playwright/test';

const lesson = (id: number) => `linear-algebra/lesson-${id}`;

test.describe('homepage lesson catalogue', () => {
  test('groups chapters beneath the Linear Algebra topic heading', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('[data-test="topic-title-linear-algebra"]')).toHaveText(
      'Linear Algebra',
    );
    await expect(page.locator('[data-test="topic-count-linear-algebra"]')).toHaveText(
      '14 of 16 chapters',
    );
    await expect(page.locator('[data-test="lesson-list-linear-algebra"] > li')).toHaveCount(16);
  });

  test('clicking a covered chapter title starts its quiz', async ({ page }) => {
    await page.goto('/');

    await page.locator(`[data-test="lesson-start-${lesson(1)}"]`).click();

    await expect(page.locator('[data-test="progress"]')).toHaveText('Q 1 of 5');
  });

  test('covered chapter exposes a watch link to its YouTube page', async ({ page }) => {
    await page.goto('/');

    const watchLink = page.locator(`[data-test="lesson-watch-${lesson(1)}"]`);
    await expect(watchLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=fNk_zzaMoSs');
    await expect(watchLink).toHaveAttribute('aria-label', 'Watch Vectors on YouTube');
    await expect(watchLink).toHaveAttribute('target', '_blank');
    await expect(watchLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('an uncovered chapter is present without interactive controls', async ({ page }) => {
    await page.goto('/');

    const row = page.locator(`[data-test="lesson-row-${lesson(5)}"]`);
    await expect(row).toContainText('Three-dimensional linear transformations');
    await expect(row).toContainText('not yet covered');
    await expect(row.locator('a, button, [tabindex]')).toHaveCount(0);
    await expect(row.locator(':focus')).toHaveCount(0);
  });

  test('a failed poster image leaves a sized frame with chapter fallback', async ({ page }) => {
    await page.route('https://i.ytimg.com/**', (route) => route.abort());
    await page.goto('/');

    const frame = page.locator(`[data-test="lesson-poster-${lesson(1)}"]`);
    await expect(frame).toContainText('Chapter 1');
    await expect(frame.locator('img')).toHaveCount(0);

    const box = await frame.boundingBox();
    expect(box?.width).toBe(248);
    expect(box?.height).toBeCloseTo(139.5, 0);
  });
});
