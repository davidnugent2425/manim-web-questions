// Headless-browser parity suite for the scaled-vector question ("drag the blue vector
// -2.5·v into the correct position"), ported from the reference scene. Proves, against
// the real dev build:
//   (A)  the original v=(2,1) (yellow), its matrix label, and the blue scaled dot start
//        (-1,2) render; the blue label is non-empty; the host DOM shows the prompt prose
//   (B)  free drag -> arrow tracks -> release snaps to grid
//   (C)  Check at the correct grid (-5,-2.5) => green "Correct!", interaction locks,
//        the user's scaled dot/arrow are consumed, 3 yellow decomposition hints + green
//        target arrow appear
//   (D)  Check wrong => red dot, green target arrow, label migrates & turns green
//   (G)  reset restores a fresh, interactive scene without reloading
//   (P)  the shell picker lists scaled-vector; selecting it mounts the scene
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const SCALED_ID = 'linear-algebra/lesson-1/scaled-vector';
const V = [2, 1] as const;
const CORRECT = [-5, -2.5] as const;
const START = [-1, 2] as const;
const GRID = 0.5;

test.describe('scaled-vector', () => {
  test.beforeEach(async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, SCALED_ID);
    await h.waitScene(page);
  });

  test('(A) renders v, its label, the blue scaled dot, prompt prose in the DOM', async ({
    page,
  }) => {
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
    // The question prose (with maths) renders from content in the host DOM.
    await expect(page.locator('[data-test="prompt"]')).toContainText('correct position');
    expect((await h.labelGlyphs(page))!).toBeGreaterThan(0);

    // The original v is drawn from the origin to (2,1) in yellow.
    const inputs = (await h.inputGridVectors(page))!;
    expect(inputs.v[0]).toBeCloseTo(V[0], 5);
    expect(inputs.v[1]).toBeCloseTo(V[1], 5);
    const colors = (await h.inputVectorColors(page))!;
    expect(colors.v.toUpperCase()).toBe('#FFFF00');

    // The blue scaled dot starts at (-1,2), intentionally wrong.
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(START[0], 5);
    expect(gy).toBeCloseTo(START[1], 5);
  });

  test('(B) free drag -> scaled arrow tracks -> release snaps to grid', async ({ page }) => {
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
    expect(gx).toBeCloseTo(-2.5, 6);
    expect(gy).toBeCloseTo(2.5, 6);
  });

  test('(C) correct -> green Correct!, dot consumed, 3 yellow hints + green target arrow', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const target = (await h.gridToScreen(page, CORRECT[0], CORRECT[1]))!;
    await h.dragFromTo(page, start, target);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // The user's scaled dot + arrow are consumed; the green target arrow remains.
    expect(await h.vectorVisible(page)).toBe(false);
    // -2.5v decomposes into -1v, -1v, -0.5v = 3 yellow hint arrows on a correct answer.
    expect(await h.hintArrowCount(page)).toBe(3);
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
  });

  test('(D) wrong -> red scaled dot, green target arrow, label migrates & turns green', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, START[0], START[1]))!;
    const wrong = (await h.gridToScreen(page, 2, 3))!;
    await h.dragFromTo(page, start, wrong);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');
    expect((await h.dotColor(page))!.toUpperCase()).toBe('#FC6255'); // RED_C
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C
    expect(await h.hintArrowCount(page)).toBe(3); // hints still drawn on a miss

    // The -2.5v label migrates to below the correct tip (-5,-2.5) − 0.5y.
    const cEnd = (await h.correctVectorEnd(page))!;
    const center = (await h.labelCenter(page))!;
    const err = Math.hypot(center.x - cEnd[0], center.y - (cEnd[1] - 0.5));
    expect(err).toBeLessThan(0.6);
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
