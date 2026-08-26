// Headless-browser suite for the shell's data-rendered text questions: the lesson-1
// multiple-choice ("vector addition") and matching ("three characters") items. Proves,
// against the real dev build, that the shell hosts text questions interchangeably with
// interactives and grades them against their content data:
//   (MCQ-A)  the vector-addition option renders from data (math shown in the DOM)
//   (MCQ-B)  selecting the correct option + Check => "Correct!", interaction locks
//   (MCQ-C)  selecting a wrong option + Check => bad verdict
//   (MCQ-D)  Rewatch (Reset) clears the selection + verdict without reloading
//   (M-A)    the matching question renders its pairs; completing all + Check => ok
//   (M-B)    an incomplete/incorrect matching + Check => bad, all-or-nothing
//   (M-C)    Reset clears the pairings + verdict
//   (PICK)   the picker lists all four lesson-1 questions (interactive + text)
//   (NAV)    switching text -> interactive re-mounts the canvas (regression: a v-if'd
//            canvas host is removed on a text question, so the interactive must remount
//            on the way back)
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const MCQ_ID = 'linear-algebra/lesson-1/vector-addition';
const MATCH_ID = 'linear-algebra/lesson-1/matching';
const DRAG_ID = 'linear-algebra/lesson-1/drag-vector';
const ADD_ID = 'linear-algebra/lesson-1/add-vectors';

test.describe('shell text questions', () => {
  test.beforeEach(async ({ page }) => {
    await h.openSingleQuestion(page);
  });

  test('(MCQ-A) multiple-choice prompt + options render from data (math in DOM)', async ({
    page,
  }) => {
    await h.pickQuestion(page, MCQ_ID);
    await expect(page.locator('h2')).toHaveText('Adding two vectors');
    // The prompt is rendered markdown+math in the host DOM.
    await expect(page.locator('[data-test="prompt"]')).toContainText('what is');
    await expect(page.locator('[data-test="options"] button')).toHaveCount(2);
    await expect(page.locator('[data-test="prompt"] .katex').first()).toBeVisible();
  });

  test('(MCQ-B) correct option -> Correct!, interaction locks', async ({ page }) => {
    await h.pickQuestion(page, MCQ_ID);
    // The correct option is not the first in DOM order, to prove the user must select it.
    await page.locator('[data-test="option-correct"]').click();
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // The explanation is a typed video the shell embeds after the grade (no iframe in data).
    await expect(page.locator('[data-test="explanation"]')).toContainText('video will begin');
    await expect(page.locator('[data-test="video-explanation"]')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/fNk_zzaMoSs?start=363&end=415',
    );
  });

  test('(MCQ-C) wrong option -> bad verdict', async ({ page }) => {
    await h.pickQuestion(page, MCQ_ID);
    await page.locator('[data-test="option-wrong"]').click();
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
  });

  test('(MCQ-D) Rewatch clears selection + verdict without reloading', async ({ page }) => {
    await h.pickQuestion(page, MCQ_ID);
    await page.locator('[data-test="option-correct"]').click();
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    await expect(page.locator('[data-test="explanation"]')).toContainText('video will begin');
    await page.locator('[data-test="reset"]').click();
    // Rewatch returns to an un-graded, unanswered state: verdict + explanation clear, and
    // Check is disabled again until the user picks an option.
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    await expect(page.locator('[data-test="explanation"]')).toHaveCount(0);
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    await page.locator('[data-test="option-correct"]').click();
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
  });

  test('(M-0) matching renders two shuffled tile columns; Check is gated until all are paired', async ({
    page,
  }) => {
    await h.pickQuestion(page, MATCH_ID);
    // Two columns, each with the three tiles (shuffled — located by text, not position).
    await expect(page.locator('[data-test="matching-left"] button')).toHaveCount(3);
    await expect(page.locator('[data-test="matching-right"] button')).toHaveCount(3);
    await expect(
      page.locator('[data-test="matching-left"] button', { hasText: 'Physics student' }),
    ).toBeVisible();
    // Nothing paired yet => Check is disabled.
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
  });

  test('(M-A) matching: complete all pairings correctly + Check => all-or-nothing ok', async ({
    page,
  }) => {
    await h.pickQuestion(page, MATCH_ID);
    await h.pairTiles(page, 'Physics student', 'Arrows in space, defined by length and direction');
    await h.pairTiles(page, 'Computer science student', 'Ordered lists of numbers');
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // Grading locks the tiles as well as the Check (the widget disables all of them).
    await expect(page.locator('[data-test="matching-left"] button').first()).toBeDisabled();
  });

  test('(M-E) matched tiles use a neutral blue accent, not green (no correctness implication)', async ({
    page,
  }) => {
    await h.pickQuestion(page, MATCH_ID);
    // Pairing a left + right turns both into the "matched" (committed) style. It must be the
    // blue accent — green would imply the pairing is correct before it's even graded.
    await h.pairTiles(page, 'Physics student', 'Arrows in space, defined by length and direction');
    await expect(
      page.locator('[data-test="matching-left"] button', { hasText: 'Physics student' }),
    ).toHaveCSS('background-color', 'rgb(36, 87, 255)');
    await expect(
      page.locator('[data-test="matching-right"] button', {
        hasText: 'Arrows in space, defined by length and direction',
      }),
    ).toHaveCSS('background-color', 'rgb(36, 87, 255)');
  });

  test('(M-B) matching: any wrong pairing => bad all-or-nothing verdict', async ({ page }) => {
    await h.pickQuestion(page, MATCH_ID);
    // Deliberately one wrong pairing (Physics student -> Ordered lists).
    await h.pairTiles(page, 'Physics student', 'Ordered lists of numbers');
    await h.pairTiles(
      page,
      'Computer science student',
      'Arrows in space, defined by length and direction',
    );
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
  });

  test('(M-D) clicking an already-matched left tile again un-pairs it before grading', async ({
    page,
  }) => {
    await h.pickQuestion(page, MATCH_ID);
    await h.pairTiles(page, 'Physics student', 'Arrows in space, defined by length and direction');
    await h.pairTiles(page, 'Computer science student', 'Ordered lists of numbers');
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await expect(page.locator('[data-test="check"]')).toBeEnabled();

    // Click the paired left tile for the Mathematician: it un-pairs and re-selects it.
    await page.locator('[data-test="matching-left"] button', { hasText: 'Mathematician' }).click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();

    // Re-pair it: Check is enabled again.
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
  });

  test('(M-C) matching Reset clears pairings + verdict', async ({ page }) => {
    await h.pickQuestion(page, MATCH_ID);
    await h.pairTiles(page, 'Physics student', 'Arrows in space, defined by length and direction');
    await h.pairTiles(page, 'Computer science student', 'Ordered lists of numbers');
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await page.locator('[data-test="reset"]').click();
    // Un-graded and un-paired again: verdict clears, Check disabled until refilled.
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    await h.pairTiles(page, 'Physics student', 'Arrows in space, defined by length and direction');
    await h.pairTiles(page, 'Computer science student', 'Ordered lists of numbers');
    await h.pairTiles(
      page,
      'Mathematician',
      'Anything that is apt for vector addition and multiplication',
    );
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
  });

  test('(PICK) picker lists all four lesson-1 questions (interactive + text)', async ({ page }) => {
    for (const id of [DRAG_ID, ADD_ID, MATCH_ID, MCQ_ID]) {
      await expect(page.locator(`[data-test="question-picker"] option[value="${id}"]`)).toHaveCount(
        1,
      );
    }
  });

  test('(NAV) switching text -> interactive re-mounts the canvas (regression)', async ({
    page,
  }) => {
    // Land on an interactive (drag-vector is the default) and give it time to mount.
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);

    // Go to a text question: the v-if'd canvas host is removed from the DOM.
    await h.pickQuestion(page, MATCH_ID);
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(0);

    // Come BACK to an interactive: the canvas host must be recreated and the scene must
    // actually mount (not a blank panel). Regression for the text->interactive remount bug.
    await h.pickQuestion(page, DRAG_ID);
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
    await h.waitScene(page);

    // It is interactive, not blank: grid coordinates map to a real screen position.
    const start = (await h.gridToScreen(page, -1, 1))!;
    expect(start.x).toBeGreaterThan(0);
  });
});
