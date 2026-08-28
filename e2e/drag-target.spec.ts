// Headless-browser suite for the drag-target scene family's core mechanics, driven
// through the harness's `drag-target` fixture (target (-3,-3), margin 0.6, start (-1,1)):
// rendering, square grid geometry, free drag / arrow tracking / snap-on-release,
// margin grading, grade-locking, wrong-answer recoloring + label migration, grab
// forgiveness, and reset without a page reload.
import { expect, test } from '@playwright/test';
import * as h from './helpers';

const GRID = 0.5;

test.describe('drag-target', () => {
  test.beforeEach(async ({ page }) => {
    await h.openFixture(page, 'drag-target');
  });

  test('renders to a canvas with a non-empty vector label at the start grid', async ({ page }) => {
    await expect(page.locator('[data-test="host"] canvas')).toHaveCount(1);
    const glyphs = await h.labelGlyphs(page);
    expect(glyphs!).toBeGreaterThan(0);
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-1, 5);
    expect(gy).toBeCloseTo(1, 5);
  });

  test('one grid unit is the same distance across as down (square cells)', async ({ page }) => {
    const origin = (await h.gridToScreen(page, 0, 0))!;
    const right = (await h.gridToScreen(page, 1, 0))!;
    const up = (await h.gridToScreen(page, 0, 1))!;
    expect(Math.abs(right.x - origin.x)).toBeCloseTo(Math.abs(up.y - origin.y), 1);
  });

  test('free drag -> arrow tracks -> snap on release', async ({ page }) => {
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

  test('correct answer -> Correct!, interaction locked', async ({ page }) => {
    const start = (await h.gridToScreen(page, -1, 1))!;
    const target = (await h.gridToScreen(page, -3, -3))!;
    await h.dragFromTo(page, start, target);

    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
    // check button disabled once graded
    await expect(page.locator('[data-test="check"]')).toBeDisabled();
    // The user's dot + arrow are consumed on a correct answer: only the green answer
    // arrow remains.
    expect(await h.vectorVisible(page)).toBe(false);
  });

  test('a drop within the margin, off the exact target, still grades correct', async ({ page }) => {
    // (-3, -2.5) is 0.5 from the target: inside the 0.6 margin, outside exactness.
    await h.dragGrid(page, [-1, 1], [-3, -2.5]);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="verdict"]')).toContainText('Correct');
  });

  test('wrong answer -> red dot, green overlay, label migrates, dot drag-locked', async ({
    page,
  }) => {
    const start = (await h.gridToScreen(page, -1, 1))!;
    const wrong = (await h.gridToScreen(page, 2, 3))!;
    await h.dragFromTo(page, start, wrong);
    await page.locator('[data-test="check"]').click();

    await expect(page.locator('[data-test="verdict"]')).toContainText('Not quite');

    expect((await h.dotColor(page))!.toUpperCase()).toBe('#FC6255'); // RED_C
    expect((await h.labelColor(page))!.toUpperCase()).toBe('#83C167'); // GREEN_C

    // Label migrated to the fixture's gradedLabelPoint: correct tip + (-1.0, +0.5).
    const cEnd = (await h.correctVectorEnd(page))!;
    const center = (await h.labelCenter(page))!;
    const err = Math.hypot(center.x - (cEnd[0] - 1.0), center.y - (cEnd[1] + 0.5));
    expect(err).toBeLessThan(0.6);

    // Grading locks the dragger: dragging the (red) dot must not move it.
    await h.dragGrid(page, [2, 3], [0, 0]);
    const locked = (await h.readGrid(page))!;
    expect(locked[0]).toBeCloseTo(2, 6);
    expect(locked[1]).toBeCloseTo(3, 6);
  });

  test('grab forgiveness: near grab drags, far grab does not', async ({ page }) => {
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

    // 0.8 world right: beyond the hit radius (~0.68) — must NOT start a drag.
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

  test('reset restores a fresh, interactive scene without reloading', async ({ page }) => {
    // grade once
    const start = (await h.gridToScreen(page, -1, 1))!;
    const target = (await h.gridToScreen(page, -3, -3))!;
    await h.dragFromTo(page, start, target);
    await page.locator('[data-test="check"]').click();
    await expect(page.locator('[data-test="check"]')).toBeDisabled();

    // reset (no reload)
    await page.locator('[data-test="reset"]').click();
    await h.waitScene(page);
    await expect(page.locator('[data-test="check"]')).toBeEnabled();
    await expect(page.locator('[data-test="verdict"]')).toHaveText('');
    const [gx, gy] = (await h.readGrid(page))!;
    expect(gx).toBeCloseTo(-1, 5);
    expect(gy).toBeCloseTo(1, 5);
  });
});
