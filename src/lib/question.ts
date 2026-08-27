// The framework-agnostic contract every question exposes to a host (the shell).
//
// Questions come in three type-discriminated forms. A question's *content* (prompt,
// explanation, answers) is plain, JSON-serializable data the host renders; only an
// `interactive` question additionally carries a `mount` (the module-owned renderer —
// present only for the interactive/custom case). Multiple-choice and matching are pure
// data: the host renders the widgets and grades against the data.
//
// An interactive scene takes a container element from the host, mounts itself, and
// communicates ONLY through emitted state — it never reads or writes the host's DOM.
// The shell renders UI from SceneState / GradeResult.

/** A verdict carries correctness only: the wording shown for a right or wrong answer is
 * the host's to choose, and the prose a learner reads afterwards is the question's
 * `explanation`. */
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

export type QuestionType = 'interactive' | 'multiple-choice' | 'matching';

/** A prose explanation the shell renders as markdown. */
export interface TextExplanation {
  readonly kind: 'text';
  readonly text: string;
}

/** A video explanation the shell renders as an embed (e.g. a YouTube iframe). */
export interface VideoExplanation {
  readonly kind: 'video';
  /** The embeddable video URL (start/end already encoded, if any). */
  readonly videoUrl: string;
  /** Optional lead-in prose rendered above the embed. */
  readonly label?: string;
}

/** An explanation is typed so the shell decides how to present it (text or a video
 * embed); content never carries presentation HTML such as an <iframe>. */
export type QuestionExplanation = TextExplanation | VideoExplanation;

/**
 * A non-interactive still illustration a question's prose refers to. Like an explanation it
 * is typed rather than markup, so content carries no <img>/<iframe> and the shell decides
 * how to present it. `src` is a bundler-resolved asset URL; the image never participates in
 * grading.
 */
export interface ImageFigure {
  readonly kind: 'image';
  readonly src: string;
  /** Accessible description of what the figure shows. */
  readonly alt: string;
}

/**
 * A non-interactive *animated* illustration ("the animation shown"), carried as a silent
 * video rather than an animated image: the same frames cost a fraction of a GIF's bytes.
 * The shell plays it on a loop with no controls, so it reads as an animated figure.
 */
export interface VideoFigure {
  readonly kind: 'video';
  readonly src: string;
  /** Accessible description of what the figure shows. */
  readonly alt: string;
}

export type QuestionFigure = ImageFigure | VideoFigure;

/** Plain, JSON-serializable question prose that the host renders (markdown + LaTeX). */
export interface QuestionContent {
  readonly prompt: string;
  /** Illustration shown between the prompt and the answer widget. */
  readonly figure?: QuestionFigure;
  readonly explanation?: QuestionExplanation;
}

interface QuestionIdentity {
  readonly id: string;
  readonly title: string;
}

/** A custom interactive: the ONLY question form that owns a renderer. Grades via SceneApi. */
export interface InteractiveQuestion extends QuestionIdentity, QuestionContent {
  readonly type: 'interactive';
  readonly mount: QuestionMount;
}

/**
 * A multiple-choice question; correctness lives with the data. `selection` says how many
 * options an answer carries: `'single'` (the default) picks exactly one, `'multiple'` is a
 * "select all that apply" item graded against the whole set of correct options.
 */
export interface MultipleChoiceQuestion extends QuestionIdentity, QuestionContent {
  readonly type: 'multiple-choice';
  readonly selection?: 'single' | 'multiple';
  readonly options: readonly { readonly text: string; readonly isCorrect: boolean }[];
}

/**
 * A matching question. `matchPairs` is the correct pairing (left -> right); the host
 * lets the user rebuild it and grades pairwise (all-or-nothing per direction here).
 */
export interface MatchingQuestion extends QuestionIdentity, QuestionContent {
  readonly type: 'matching';
  readonly matchPairs: readonly { readonly left: string; readonly right: string }[];
}

/** A catalog-addressable question, discriminated by `type`. */
export type QuestionDefinition = InteractiveQuestion | MultipleChoiceQuestion | MatchingQuestion;

/** Convenience wrapper so questions read declaratively in the shell/catalog. */
export const defineQuestion = <T extends QuestionDefinition>(definition: T): T => definition;
