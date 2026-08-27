// Headless-browser parity suite for the AddVectors question ("drag the blue sum vector
// to the correct position"), reached through the shell picker. Proves, against the
// real dev build:
//   (A)  renders two fixed input vectors (yellow v̂=(3,1), purple ŵ=(2,-3)) + the blue
//        sum dot at the start grid, sum label non-empty
//   (B)  mid-drag the sum dot is FREE, the sum arrow tip TRACKS it, release SNAPS
//   (C)  Check Answer at the correct sum (5,-2) => green sum + "Correct!", interaction
//        locks, both transparent parallelogram hint arrows appear
//   (D)  Check Answer wrong => red sum, green answer arrow + hint arrows still drawn,
//        sum label migrates to (5,-2) − 0.5y and turns green
//   (E)  the shell picker lists both lesson-1 questions; default is drag-vector and
//        switching mounts add-vectors
//   (G)  reset restores a fresh, interactive scene without reloading
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const ADD_ID = 'linear-algebra/lesson-1/add-vectors';
const DRAG_ID = 'linear-algebra/lesson-1/drag-vector';
const CORRECT = [5, -2] as const;
const START = [0, 2] as const;
const GRID = 0.5;

test.describe('add-vectors', () => {
  test.beforeEach(async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, ADD_ID);
    await h.waitScene(page);
  });

  test('(A) renders the two input vectors, the blue sum dot, and a non-empty sum label', async ({
    page,
  }) => {
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
    expect((await h.labelGlyphs(page))!).toBeGreaterThan(0);

    // The two fixed inputs sit at exactly (3,1) and (2,-3) in grid terms.
    const inputs = (await h.inputGridVectors(page))!;
    expect(inputs.v[0]).toBeCloseTo(3, 5);
    expect(inputs.v[1]).toBeCloseTo(1, 5);
    expect(inputs.w[0]).toBeCloseTo(2, 5);
    expect(inputs.w[1]).toBeCloseTo(-3, 5);

    // v̂ yellow, ŵ purple.
    const colors = (await h.inputVectorColors(page))!;
    expect(colors.v.toUpperCase()).toBe('#FFFF00');
    expect(colors.w.toUpperCase()).toBe('#9A72AC');

    // The blue sum dot starts at (0,2), intentionally wrong.
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(START[0], 5);
    expect(gy).toBeCloseTo(START[1], 5);
  });

  test('(B) free drag -> sum arrow tracks -> snap on release', async ({ page }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const mid = (await h.gridToScreen(page, -2.4, 2.4))!; // off-grid
    const end = (await h.gridToScreen(page, -2.6, 2.6))!; // snaps -> -2.5

    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await h.stepDrag(page, start, mid, 10);
    await page.waitForTimeout(150);

    const midGrid = (await h.readGrid(page))!;
    const offGrid = Math.abs(midGrid[0] - Math.round(midGrid[0] / GRID) * GRID);
    expect(Math.abs(midGrid[0] - -2.4)).toBeLessThan(0.1);
    expect(offGrid).toBeGreaterThan(0.01); // FREE while held

    const dot = (await h.dotPosition(page))!;
    const tip = (await h.arrowTip(page))!;
    expect(Math.hypot(tip.x - dot.x, tip.y - dot.y)).toBeLessThan(0.02); // arrow tracks

    await h.stepDrag(page, mid, end, 8);
    await page.mouse.up();
    await page.waitForTimeout(150);

    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-2.5, 6); // snapped to nearest 0.5
    expect(gy).toBeCloseTo(2.5, 6);
    const dot2 = (await h.dotPosition(page))!;
    const tip2 = (await h.arrowTip(page))!;
    expect(Math.hypot(tip2.x - dot2.x, tip2.y - dot2.y)).toBeLessThan(0.02);
  });

  test('(C) correct sum -> green Correct!, interaction locked, hint arrows drawn', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const target = (await h.gridToScreen(page, CORRECT[0], CORRECT[1]))!;
    await h.dragFromTo(page, start, target);

    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // The user's sum dot + arrow are consumed on a correct answer (faithful to the
    // reference): only the green answer arrow and parallelogram hints remain.
    expect(await h.vectorVisible(page)).toBe(false);
    // The green sum label keeps marking the sum, now at the answer.
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
    // both parallelogram hint arrows are present
    expect(await h.hintArrowCount(page)).toBe(2);
  });

  test('(D) wrong answer -> red sum, green answer overlay, label migrates & turns green', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const wrong = (await h.gridToScreen(page, 2, 3))!;
    await h.dragFromTo(page, start, wrong);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    expect((await h.dotColor(page))!.toUpperCase()).toBe('#FC6255'); // RED_C
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
    expect(await h.hintArrowCount(page)).toBe(2); // hint arrows still drawn on a miss

    // Sum label migrated to below the correct tip (5,-2) − 0.5y, even on a wrong answer.
    const cEnd = (await h.correctVectorEnd(page))!;
    const center = (await h.labelCenter(page))!;
    const err = Math.hypot(center.x - cEnd[0], center.y - (cEnd[1] - 0.5));
    expect(err).toBeLessThan(0.6);
  });

  test('(E) shell picker lists both questions; default mounts drag-vector; switching mounts add-vectors', async ({
    page,
  }) => {
    await h.openSingleQuestion(page); // fresh, no pick
    await h.waitScene(page);

    // Default selection is drag-vector.
    await expect(page.locator('[data-test="question-picker"]')).toHaveValue(DRAG_ID);
    await expect(page.locator('[data-test="prompt"]')).toContainText(
      'Drag the vector into the correct position',
    );
    expect((await h.readGrid(page))![0]).toBeCloseTo(-1, 5); // drag-vector start

    // Switch to add-vectors -> new scene mounts.
    await h.pickQuestion(page, ADD_ID);
    await h.waitScene(page);
    await expect(page.locator('[data-test="prompt"]')).toContainText(
      'Drag the blue sum vector to the correct position',
    );
    expect((await h.readGrid(page))![0]).toBeCloseTo(START[0], 5);
    expect((await h.readGrid(page))![1]).toBeCloseTo(START[1], 5);
  });

  test('(G) reset restores a fresh, interactive scene without reloading', async ({ page }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const target = (await h.gridToScreen(page, CORRECT[0], CORRECT[1]))!;
    await h.dragFromTo(page, start, target);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();

    await page.locator('[data-test="reset"]').click();
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(START[0], 5);
    expect(gy).toBeCloseTo(START[1], 5);
  });
});
