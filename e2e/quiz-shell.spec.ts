// Headless-browser suite for the quiz shell: the lesson list is the first page (`/`), and
// picking a lesson runs its questions one-at-a-time with a final score. The lesson-1 quiz
// has five questions in order: drag-vector (interactive), add-vectors (interactive),
// matching (text), vector-addition (multiple-choice), scaled-vector (interactive).
//   (HOME)   `/` renders the lesson list (sixteen chapter rows), no question picker on the page
//   (START)  picking the lesson starts Q1 of 5: progress, Check enabled, Next disabled,
//            and NO per-question Reset / no back-nav in quiz mode
//   (SCORE)  a full run grades every question and lands on the score screen with the
//            correct tally + per-question results list
//   (RETAKE) Retake restarts from a fresh Q1 (progress reset, results cleared)
//   (PRES)   presentation: a question page carries no title heading, answer options are not
//            bold, and a prose list is centred as a block (markers beside their items)
//   (GRID)   the plane's grid cells are squares: one grid unit spans the same distance
//            across as it does down
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const LESSON_ID = 'linear-algebra/lesson-1';
const TOTAL = 5;
/** A question whose explanation is prose with a bullet list in it. */
const LIST_EXPLANATION_ID = 'linear-algebra/lesson-8/matrix-shape-2d-to-3d';

const dragCurrentTo = async (page: import('@playwright/test').Page, to: [number, number]) => {
  const cur = (await h.readGrid(page))!;
  const a = (await h.gridToScreen(page, cur[0], cur[1]))!;
  const b = (await h.gridToScreen(page, to[0], to[1]))!;
  await h.dragFromTo(page, a, b);
};

/** Grade the current question (whatever the answer is), then advance to the next. */
const checkAndNext = async (page: import('@playwright/test').Page): Promise<void> => {
  await page.locator('[data-test="check"]').click();
  await expect(page.locator('[data-test="next"]')).toBeEnabled();
  await page.locator('[data-test="next"]').click();
};

/** Complete the MC question (vector-addition): pick the correct option, check, next. */
const answerMcqCorrect = async (page: import('@playwright/test').Page): Promise<void> => {
  await page.locator('[data-test="option-correct"]').click();
  await checkAndNext(page);
};

/** Complete the matching question: pair the three left/right tiles correctly. */
const answerMatchingCorrect = async (page: import('@playwright/test').Page): Promise<void> => {
  const pairs = [
    ['Physics student', 'Arrows in space, defined by length and direction'],
    ['Computer science student', 'Ordered lists of numbers'],
    ['Mathematician', 'Anything that is apt for vector addition and multiplication'],
  ] as const;
  for (const [left, right] of pairs) {
    await h.pairTiles(page, left, right);
  }
  await checkAndNext(page);
};

test.describe('lesson-first quiz shell', () => {
  test('(HOME) `/` renders the lesson list (sixteen chapters), no question picker', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('[data-test="lesson-list-linear-algebra"] li')).toHaveCount(16);
    await expect(page.locator(`[data-test="lesson-${LESSON_ID}"]`)).toContainText('Vectors');
    await expect(page.locator('[data-test="lesson-linear-algebra/lesson-2"]')).toContainText(
      'Linear combinations, span, and basis vectors',
    );
    await expect(page.locator('[data-test="lesson-linear-algebra/lesson-3"]')).toContainText(
      'Linear transformations & matrices',
    );
    await expect(page.locator('[data-test="lesson-linear-algebra/lesson-4"]')).toContainText(
      'Matrix multiplication as composition',
    );
    await expect(page.locator('[data-test="lesson-linear-algebra/lesson-16"]')).toContainText(
      'Abstract vector spaces',
    );
    await expect(page.locator('[data-test="lesson-row-linear-algebra/lesson-12"]')).toContainText(
      'not yet covered',
    );
    // The quiz shell has no question picker on the first page (only the dev-only control).
    await expect(page.locator('[data-test="question-picker"]')).toHaveCount(0);
    await expect(page.locator('[data-test="dev-browse"]')).toBeVisible(); // dev e2e server
  });

  test('(START) picking the lesson starts Q1 of 5 with Check enabled, Next disabled, no Reset', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();

    await expect(page.locator('[data-test="progress"]')).toHaveText(`Q 1 of ${TOTAL}`);
    // Q1 is drag-vector (interactive): the scene decides answerability, so Check is enabled.
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    // Next is gated on grading; nothing is graded yet.
    await expect(page.locator('[data-test="next"]')).toBeDisabled();
    // No per-question Reset in quiz mode.
    await expect(page.locator('[data-test="reset"]')).toHaveCount(0);
  });

  test('(PRES) no title heading, unbold options, and a centred prose list', async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, LIST_EXPLANATION_ID);

    // The question's own name is metadata, not something the page shows.
    await expect(page.locator('[data-test="question-title"]')).toHaveCount(0);
    await expect(page.locator('h2')).toHaveCount(0);

    const option = page.locator('[data-test="options"] button').first();
    expect(await option.evaluate((el) => getComputedStyle(el).fontWeight)).toBe('400');

    await page.locator('[data-test="option-correct"]').click();
    await page.locator('[data-test="check"]').click();

    const list = page.locator('[data-test="text-explanation"] ul');
    await expect(list).toBeVisible();
    const box = (await list.boundingBox())!;
    const around = (await page.locator('[data-test="text-explanation"]').boundingBox())!;
    // The list is its own centred block, not a full-width one with markers stranded at the
    // far left of the centred prose around it.
    expect(box.width).toBeLessThan(around.width);
    const leftGap = box.x - around.x;
    const rightGap = around.x + around.width - (box.x + box.width);
    expect(Math.abs(leftGap - rightGap)).toBeLessThan(2);
  });

  test('(GRID) one grid unit is the same distance across as down (square cells)', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();
    await h.waitScene(page);

    const origin = (await h.gridToScreen(page, 0, 0))!;
    const right = (await h.gridToScreen(page, 1, 0))!;
    const up = (await h.gridToScreen(page, 0, 1))!;
    expect(Math.abs(right.x - origin.x)).toBeCloseTo(Math.abs(up.y - origin.y), 1);
  });

  test('(ADVANCE) grading Q1 (initially wrong) unlocks Next and moves to Q2, never backward', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();
    await h.waitScene(page);

    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="next"]')).toBeEnabled();
    await page.locator('[data-test="next"]').click();
    // Only forward: Q2 of 5, no way back to Q1 and no per-question reset.
    await expect(page.locator('[data-test="progress"]')).toHaveText(`Q 2 of ${TOTAL}`);
    await expect(page.locator('[data-test="reset"]')).toHaveCount(0);
  });

  test('(SCORE) a full run lands on the results screen with the correct tally', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();

    // Q1 drag-vector — answer CORRECT (-3,-3) to prove interactive-ok flows through the quiz.
    await h.waitScene(page);
    await dragCurrentTo(page, [-3, -3]);
    await checkAndNext(page);

    // Q2 add-vectors — answer wrong (leave the dot on its incorrect start), still counts.
    await h.waitScene(page);
    await checkAndNext(page);

    // Q3 matching — correct pairing => ok.
    await answerMatchingCorrect(page);

    // Q4 vector-addition (multiple-choice) — correct option => ok.
    await answerMcqCorrect(page);

    // Q5 scaled-vector — answer wrong (leave the dot), still counts.
    await h.waitScene(page);
    await checkAndNext(page);

    // Results: Q1/Q3/Q4 correct, Q2/Q5 wrong => 3 of 5.
    await expect(page.locator('[data-test="results"]')).toBeVisible();
    await expect(page.locator('[data-test="score"]')).toContainText(`3 of ${TOTAL} correct`);
    await expect(page.locator(`[data-test="result-0"]`)).toContainText('✓');
    await expect(page.locator(`[data-test="result-1"]`)).toContainText('✗');
    await expect(page.locator(`[data-test="result-2"]`)).toContainText('✓');
    await expect(page.locator(`[data-test="result-3"]`)).toContainText('✓');
    await expect(page.locator(`[data-test="result-4"]`)).toContainText('✗');
    await expect(page.locator('[data-test="retake"]')).toBeVisible();
  });

  test('(RETAKE) Retake restarts a fresh quiz at Q1 (score cleared, verified fresh)', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator(`[data-test="lesson-start-${LESSON_ID}"]`).click();

    // Grade just Q1, then advance to Q2 so a retake has something to clear.
    await h.waitScene(page);
    await checkAndNext(page);
    await expect(page.locator('[data-test="progress"]')).toHaveText(`Q 2 of ${TOTAL}`);

    // There's no way to finish without grading the rest on this path; retake is only on the
    // results screen. Instead grade through Q2 wrong + Q3/Q4 correct + Q5 wrong to reach it.
    await checkAndNext(page); // Q2 wrong
    await answerMatchingCorrect(page); // Q3
    await answerMcqCorrect(page); // Q4
    await h.waitScene(page);
    await checkAndNext(page); // Q5 wrong -> results

    await expect(page.locator('[data-test="results"]')).toBeVisible();
    await page.locator('[data-test="retake"]').click();

    // Back to a fresh Q1, ungraded (Next disabled), earlier results cleared.
    await expect(page.locator('[data-test="progress"]')).toHaveText(`Q 1 of ${TOTAL}`);
    await expect(page.locator('[data-test="results"]')).toHaveCount(0);
    await expect(page.locator('[data-test="next"]')).toBeDisabled();
  });
});
