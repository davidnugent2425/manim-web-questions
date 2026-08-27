// The masthead's source link: the shell points back at the repository the quizzes come from,
// from the first page and from inside a quiz alike.
import { expect, test } from '@playwright/test';

const REPO_URL = 'https://github.com/davidnugent2425/community-3b1b-quizzes';
const LESSON_ID = 'linear-algebra/lesson-1';

test.describe('masthead source link', () => {
  test('the first page links out to the repository in a new tab', async ({ page }) => {
    await page.goto('/');

    const link = page.locator('[data-test="masthead-source"]');
    await expect(link).toHaveAttribute('href', REPO_URL);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName('View the source of these quizzes on GitHub');
  });

  test('the link stays in the masthead once a quiz is running', async ({ page }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();

    await expect(page.locator('[data-test="progress"]')).toHaveText('Q 1 of 5');
    await expect(page.locator('[data-test="masthead-source"]')).toHaveAttribute('href', REPO_URL);
  });

  test('on a narrow viewport the mark stands alone and clears the title', async ({ page }) => {
    await page.setViewportSize({ width: 380, height: 700 });
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();
    await expect(page.locator('[data-test="progress"]')).toHaveText('Q 1 of 5');

    const link = page.locator('[data-test="masthead-source"]');
    await expect(link.locator('span')).toBeHidden();

    const linkBox = (await link.boundingBox())!;
    const titleBox = (await page.locator('.masthead h1').boundingBox())!;
    expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(linkBox.x);
  });
});
