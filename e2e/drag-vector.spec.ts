// Headless-browser parity suite for the DragVector question. Proves, against the real
// dev build:
//   (A)  the scene renders + the LaTeX vector label is not empty
//   (B)  mid-drag the dot is FREE, the arrow tip TRACKS it, and release SNAPS to grid
//   (C)  Check Answer at the correct grid => green "Correct!" + interaction locks
//   (D)  Check Answer at a wrong grid => red dot/arrow, green overlay, label migrates
//   (F)  grab forgiveness: a grab just off the dot starts a drag; a far one does not
//   (G)  reset restores a fresh, interactive scene without reloading
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const DRAG_ID = 'linear-algebra/lesson-1/drag-vector';
const GRID = 0.5;

test.describe('drag-vector', () => {
  test.beforeEach(async ({ page }) => {
    await h.openSingleQuestion(page);
    await h.pickQuestion(page, DRAG_ID);
    await h.waitScene(page);
  });

  test('(A) renders to a canvas with a non-empty vector label at the start grid', async ({
    page,
  }) => {
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
    const glyphs = await h.labelGlyphs(page);
    expect(glyphs!).toBeGreaterThan(0);
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-1, 5);
    expect(gy).toBeCloseTo(1, 5);

    // Floating label must clear the visible dot (it overlaps at the legacy offset — we
    // enforce a positive gap on both axes in world units). Only the visible dot counts,
    // not its invisible drag-forgiveness hit circle.
    const li = (await h.labelLayout(page))!;
    const d = (await h.dotPosition(page))!;
    const gapY = li.labelCenter.y - li.labelHalfH - (d.y + li.dotRadius); // labelBottom - dotTop
    const gapX = d.x - li.dotRadius - (li.labelCenter.x + li.labelHalfW); // dotLeft - labelRight
    expect(gapY).toBeGreaterThan(0.05);
    expect(gapX).toBeGreaterThan(0.05);
  });

  test('(B) free drag -> arrow tracks -> snap on release', async ({ page }) => {
    const start = (await h.gridToScreen(page, -1, 1))!;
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
    const tipErr = Math.hypot(tip.x - dot.x, tip.y - dot.y);
    expect(tipErr).toBeLessThan(0.02); // arrow tracks the live dot

    await h.stepDrag(page, mid, end, 8);
    await page.mouse.up();
    await page.waitForTimeout(150);

    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-2.5, 6); // snapped to nearest 0.5
    expect(gy).toBeCloseTo(2.5, 6);
    // arrow follows the snap
    const dot2 = (await h.dotPosition(page))!;
    const tip2 = (await h.arrowTip(page))!;
    expect(Math.hypot(tip2.x - dot2.x, tip2.y - dot2.y)).toBeLessThan(0.02);
  });

  test('(C) correct answer -> green Correct!, interaction locked', async ({ page }) => {
    const start = (await h.gridToScreen(page, -1, 1))!;
    const target = (await h.gridToScreen(page, -3, -3))!;
    await h.dragFromTo(page, start, target);

    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    // check button disabled once graded
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // The user's dot + arrow are consumed on a correct answer (faithful to the reference):
    // only the green answer arrow and dashed guides remain.
    expect(await h.vectorVisible(page)).toBe(false);
  });

  test('(D) wrong answer -> red dot, green overlay, label migrates to correct arrow', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, -1, 1))!;
    const wrong = (await h.gridToScreen(page, 2, 3))!;
    await h.dragFromTo(page, start, wrong);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    expect((await h.dotColor(page))!.toUpperCase()).toBe('#FC6255'); // RED_C
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C

    // Label migrated to the correct green arrow tip + (-1.0, +0.5), even on a wrong answer.
    const cEnd = (await h.correctVectorEnd(page))!;
    const center = (await h.labelCenter(page))!;
    const err = Math.hypot(center.x - (cEnd[0] - 1.0), center.y - (cEnd[1] + 0.5));
    expect(err).toBeLessThan(0.6);
  });

  test('(F) grab forgiveness: near grab drags, far grab does not', async ({ page }) => {
    const dotStart = (await h.dotPosition(page))!;
    const target = (await h.gridToScreen(page, -2.6, 2.6))!;

    // 0.35 world right of the dot: just outside the visible dot, inside forgiveness.
    const near = (await h.worldToScreen(page, dotStart.x + 0.35, dotStart.y))!;
    await page.mouse.move(near.x, near.y);
    await page.mouse.down();
    await h.stepDrag(page, near, target, 10);
    await page.mouse.up();
    await page.waitForTimeout(150);
    const moved = (await h.readGrid(page))!;
    expect(Math.abs(moved[0] - -2.5)).toBeLessThan(1e-6); // dragged away

    // 0.8 world right: beyond the hit radius (~0.68) — must NOT start a drag. Reset to a
    // fresh, un-graded scene via the dev Reset button (page.reload() would leave the
    // browser — the single-question view is in-memory shell state, not a URL route).
    await page.locator('[data-test="reset"]').click();
    await h.waitScene(page);
    const dotStart2 = (await h.dotPosition(page))!;
    const far = (await h.worldToScreen(page, dotStart2.x + 0.8, dotStart2.y))!;
    await page.mouse.move(far.x, far.y);
    await page.mouse.down();
    await h.stepDrag(page, far, target, 5);
    await page.mouse.up();
    await page.waitForTimeout(150);
    const stayed = (await h.readGrid(page))!;
    expect(stayed[0]).toBeCloseTo(-1, 6);
    expect(stayed[1]).toBeCloseTo(1, 6);
  });

  test('(G) reset restores a fresh, interactive scene without reloading', async ({ page }) => {
    // grade once
    const start = (await h.gridToScreen(page, -1, 1))!;
    const target = (await h.gridToScreen(page, -3, -3))!;
    await h.dragFromTo(page, start, target);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();

    // reset (no reload)
    await page.locator('[data-test="reset"]').click();
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-1, 5);
    expect(gy).toBeCloseTo(1, 5);
  });
});
