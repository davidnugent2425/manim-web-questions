// Dev/test probe helpers for vector scenes, factored out of the shared interactive scene
// factory (src/lib/interactive-scene.ts). The factory is lifecycle-only and framework-agnostic;
// these probes are the vector-specific surface browser e2e consumes via the dev-only
// `window.__test` hook.
import type { NumberPlane, Scene } from 'manim-web';
import { sceneWorldToScreen } from './coords';

/** Best-effort color reader used by the dev hooks (getColor() or a raw _color). */
export const colorOf = (m: unknown): unknown => {
  const o = m as { getColor?: () => unknown; _color?: unknown };
  if (typeof o.getColor === 'function') return o.getColor();
  return o._color;
};

/** The dev-hook surface shared by every vector scene's e2e probes (a strict superset of
 * what `e2e/helpers.ts` consumes). A scene adds its own `question` name and any probes
 * specific to it (hints, consumed-vector visibility, layout measurements). */
export interface VectorProbe {
  readGrid(): [number, number] | null;
  gridToScreen(gx: number, gy: number): { x: number; y: number } | null;
  worldToScreen(wx: number, wy: number): { x: number; y: number } | null;
  dotPosition(): { x: number; y: number } | null;
  arrowTip(): { x: number; y: number } | null;
  labelGlyphs(): number | undefined;
  dotColor(): string | null;
  labelColor(): string | null;
  labelCenter(): { x: number; y: number } | null;
  correctVectorEnd(): [number, number, number] | null;
}

/** The scene slices a vector scene must hand in to build the standard probe set. */
export interface VectorProbeSource {
  plane: NumberPlane | null;
  scene: Scene | null;
  /** The user's draggable answer dot. */
  dot: { position: { x: number; y: number } } | null;
  /** The vector arrow tailing the dot. */
  arrow: { getEnd(): [number, number, number] } | null;
  /** The vector's floating label (MathTex). */
  label: { children: unknown[]; getCenter(): [number, number, number] } | null;
  /** The correct answer tip's world point, or null when the plane isn't built yet. */
  correctEnd(): [number, number, number] | null;
}

// `vectorProbes` takes a *getter* of the source, not the source itself. The scene registers
// `window.__test` synchronously on mount, BEFORE the async `build()` has populated `ctx`
// (plane/scene/dot/arrow/label are all still null). An eagerly-built source object would
// snapshot those nulls forever, so `labelGlyphs()` would never leave `undefined`. Reading
// through a getter re-resolves `ctx` on every probe call, so values reflect the live scene.
export const vectorProbes = (getSource: () => VectorProbeSource): VectorProbe => ({
  readGrid: () => {
    const s = getSource();
    return s.plane && s.dot ? s.plane.pointToCoords([s.dot.position.x, s.dot.position.y, 0]) : null;
  },
  gridToScreen: (gx, gy) => {
    const s = getSource();
    if (!s.scene || !s.plane) return null;
    const [wx, wy] = s.plane.c2p(gx, gy);
    return sceneWorldToScreen(s.scene, wx, wy);
  },
  worldToScreen: (wx, wy) => {
    const s = getSource();
    return s.scene ? sceneWorldToScreen(s.scene, wx, wy) : null;
  },
  dotPosition: () => {
    const s = getSource();
    return s.dot ? { x: s.dot.position.x, y: s.dot.position.y } : null;
  },
  arrowTip: () => {
    const s = getSource();
    const end = s.arrow?.getEnd();
    return end ? { x: end[0], y: end[1] } : null;
  },
  labelGlyphs: () => getSource().label?.children.length,
  dotColor: () => {
    const s = getSource();
    return s.dot ? String(colorOf(s.dot)) : null;
  },
  labelColor: () => {
    const s = getSource();
    return s.label ? String(colorOf(s.label)) : null;
  },
  labelCenter: () => {
    const s = getSource();
    const c = s.label?.getCenter();
    return c ? { x: c[0], y: c[1] } : null;
  },
  correctVectorEnd: () => getSource().correctEnd(),
});
