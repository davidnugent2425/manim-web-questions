// The framework-agnostic contract every question scene exposes to a host (the shell).
//
// A scene takes a container element from the host, mounts itself, and communicates
// ONLY through emitted state — it never reads or writes the host's DOM. The shell
// renders UI from SceneState / GradeResult.

export interface GradeResult {
  readonly ok: boolean;
  /** The correct answer target (grid units), when the scene exposes one. */
  readonly correct?: readonly number[];
  /** Machine-readable feedback lines for the shell to render. */
  readonly feedback: readonly string[];
}

export type SceneState =
  { readonly kind: 'idle' } | { readonly kind: 'graded'; readonly result: GradeResult };

export type SceneStateListener = (state: SceneState) => void;

/** The lifecycle handle a mounted scene returns to its host. */
export interface SceneApi {
  /** Grade the current answer; locks interaction and returns the verdict. */
  checkAnswer(): GradeResult;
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

/** A self-contained, catalog-addressable question. */
export interface QuestionDefinition {
  readonly id: string;
  readonly title: string;
  readonly mount: QuestionMount;
}

/** Convenience wrapper so questions read declaratively in the shell/catalog. */
export const defineQuestion = (definition: QuestionDefinition): QuestionDefinition => definition;
