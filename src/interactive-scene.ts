// The shared lifecycle factory for every interactive question scene.
//
// drag-vector, add-vectors, and scaled-vector share an identical scaffold: an
// instance-scoped build-epoch, a state machine, the `SceneApi` object itself, the
// teardown shape (supersede the epoch, dispose the dragger + scene, clear the container),
// and the dev-only `window.__test` registration for browser e2e. This factory owns all of
// that; a scene supplies only its per-question build / grade / optional teardown extras /
// dev probes. Behavior is identical to the previous inline scaffold; the e2e parity suite
// is the contract.
import { createBuildEpoch, type BuildEpoch } from './epoch.js';
import { createStateMachine } from './state.js';
import type { GradeResult, QuestionMount, SceneApi, SceneState } from './question.js';

/** The small slice of a scene context the factory touches (scene + dragger disposal). */
export interface SceneCtx {
  scene: { dispose(): void } | null;
  dragger: { dispose(): void } | null;
}

/** Per-question parts the factory composes into a self-contained `QuestionMount`. */
export interface InteractiveSceneParts<Ctx extends SceneCtx> {
  /** Fresh per-mount context (fields start null / empty, as today). */
  createCtx(): Ctx;
  /** Rebuild the scene into `container`. Honor the epoch guard between awaits. */
  build(ctx: Ctx, container: HTMLElement, epoch: BuildEpoch): Promise<void>;
  /** Grade the current answer; locks interaction and returns the verdict, or `null` when
   * the async build has not finished and there is nothing to grade. */
  grade(ctx: Ctx): GradeResult | null;
  /** Optional per-question resource teardown (runs under the factory's lifecycle). */
  teardown?(ctx: Ctx): void;
  /** Dev/test probe object (browser e2e); registered only in dev builds or after
   * `enableTestHook()`. */
  devHook?(ctx: Ctx): Record<string, unknown>;
}

// Whether a consumer has opted in to `window.__test` registration at runtime.
let testHookEnabled = false;

/** Opt in to `window.__test` probe registration at runtime. Dev builds register the
 * hook unconditionally; a consumer of the packaged build (where `import.meta.env.DEV`
 * has been compiled away) calls this before mounting — typically guarded by its own
 * dev flag — to drive browser e2e against its scenes. */
export const enableTestHook = (): void => {
  testHookEnabled = true;
};

export const createInteractiveScene = <Ctx extends SceneCtx>(
  parts: InteractiveSceneParts<Ctx>,
): QuestionMount => {
  return (container: HTMLElement): SceneApi => {
    // Instance-scoped build token: an async build() interrupted by reset()/dispose()/a
    // host question-switch must stop mutating instead of dereferencing the now-null scene after
    // an awaited render. Per-mount so two live mounts never supersede each other.
    const epoch = createBuildEpoch();
    const state = createStateMachine<SceneState>({ kind: 'idle' });
    const ctx = parts.createCtx();

    const teardown = (): void => {
      epoch.supersede(); // supersede any in-flight async build before nulling the scene
      ctx.dragger?.dispose();
      ctx.scene?.dispose();
      ctx.scene = null;
      ctx.dragger = null;
      parts.teardown?.(ctx);
      container.replaceChildren();
    };

    const api: SceneApi = {
      checkAnswer: (): GradeResult | null => {
        const result = parts.grade(ctx);
        state.setState(result ? { kind: 'graded', result } : { kind: 'not-ready' });
        return result;
      },
      reset: (): void => {
        teardown();
        state.setState({ kind: 'idle' });
        void parts.build(ctx, container, epoch);
      },
      dispose: teardown,
      getState: state.getState,
      onState: state.onState,
    };

    // Dev/test hook for browser e2e — on in dev builds, otherwise opt-in via
    // enableTestHook().
    if (import.meta.env.DEV || testHookEnabled) {
      const w = window as unknown as Record<string, unknown>;
      w.__test = parts.devHook?.(ctx) ?? {};
    }

    void parts.build(ctx, container, epoch);
    return api;
  };
};
