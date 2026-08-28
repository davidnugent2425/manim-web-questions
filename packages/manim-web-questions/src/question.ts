// The framework-agnostic contract an interactive scene exposes to its host.
//
// A scene takes a container element from the host, mounts itself, and communicates
// ONLY through emitted state — it never reads or writes the host's DOM. The host
// renders UI from SceneState / GradeResult.

/** A verdict carries correctness only: the wording shown for a right or wrong answer is
 * the host's to choose. */
export interface GradeResult {
  readonly ok: boolean;
  /** The correct answer target (grid units), when an interactive scene exposes one. */
  readonly correct?: readonly number[];
}

export type SceneState =
  | { readonly kind: 'idle' }
  /** Graded before the async build finished: there is nothing to grade yet, so the host
   * says so rather than showing a wrong verdict. */
  | { readonly kind: 'not-ready' }
  | { readonly kind: 'graded'; readonly result: GradeResult };

export type SceneStateListener = (state: SceneState) => void;

/** The lifecycle handle a mounted scene returns to its host. */
export interface SceneApi {
  /** Grade the current answer; locks interaction and returns the verdict, or `null` when
   * the scene is not built yet and nothing was graded. */
  checkAnswer(): GradeResult | null;
  /** Reset to a fresh, un-graded scene WITHOUT reloading the page. */
  reset(): void;
  /** Tear down event listeners and DOM the scene created. */
  dispose(): void;
  /** Current state (for hosts that don't want to wait for the first event). */
  getState(): SceneState;
  /** Subscribe to state changes. Returns an unsubscribe function. */
  onState(listener: SceneStateListener): () => void;
}

/** Mounts a scene into a host-provided container and returns its API. */
export type QuestionMount = (container: HTMLElement) => SceneApi;
