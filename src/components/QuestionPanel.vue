/* Renders ONE question from its `QuestionDefinition` — the interactive canvas host (via a scene's
SceneApi), or the MCQ / matching widgets from pure data — plus Check, verdict and explanation prose.
The shell owns sequencing (QuizSession) and dev browsing; this panel is the shared per-question
surface. In quiz mode it locks after grading (no reset); in dev single-question browsing
`allowReset` surfaces the Reset action. */
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { InteractiveQuestion, QuestionDefinition, SceneApi, SceneState } from '@/lib/question';
import { renderMarkdown } from '@/lib/md';
import { gradeMatching, gradeMultipleChoice, gradeMultiSelect } from '@/lib/text-grade';
import { createMatchingEngine } from '@/lib/matching';
import MatchingWidget from './MatchingWidget.vue';

const props = defineProps<{
  question: QuestionDefinition;
  allowReset?: boolean;
}>();

const emit = defineEmits<{
  grade: [ok: boolean];
}>();

const renderedPrompt = computed(() => renderMarkdown(props.question.prompt));
const graded = computed(() => sceneState.value.kind === 'graded');

// --- Interactive state (a scene owns its canvas + grading) ---
const canvasHost = ref<HTMLElement | null>(null);
const api = ref<SceneApi | null>(null);
const sceneState = ref<SceneState>({ kind: 'idle' });

// --- Text-question state (multiple-choice / matching) ---
// One state for both flavours: the chosen option indexes. Single-select simply replaces
// that set with the clicked option, "select all that apply" toggles within it.
const selectedOptions = ref<number[]>([]);
const isMultiSelect = computed(
  () => props.question.type === 'multiple-choice' && props.question.selection === 'multiple',
);

const isOptionSelected = (idx: number): boolean => selectedOptions.value.includes(idx);

const pickOption = (idx: number): void => {
  if (!isMultiSelect.value) {
    selectedOptions.value = [idx];
    return;
  }
  selectedOptions.value = selectedOptions.value.includes(idx)
    ? selectedOptions.value.filter((i) => i !== idx)
    : [...selectedOptions.value, idx];
};

// Matching: a pure per-question click-to-pair engine whose shuffled state we wrap
// reactively. The widget renders/controls the two tile columns; the panel reads
// `allMatched` (to gate Check) and `gradedSelection` (to grade) from the engine.
const matchingEngine =
  props.question.type === 'matching' ? createMatchingEngine(props.question.matchPairs) : null;
const matchingState = matchingEngine ? reactive(matchingEngine.state()) : null;
// The engine+state pair, non-null exactly when the question is a matching type. The template
// narrows it in the matching branch (`v-else-if="… && matcher"`), and the handlers guard on it,
// so no non-null assertion is needed.
const matcher = computed(() =>
  matchingEngine && matchingState ? { matchingEngine, matchingState } : null,
);

const onMatchLeft = (pairIndex: number): void => {
  const m = matcher.value;
  if (m) m.matchingEngine.clickLeft(m.matchingState, pairIndex);
};
const onMatchRight = (pairIndex: number): void => {
  const m = matcher.value;
  if (m) m.matchingEngine.clickRight(m.matchingState, pairIndex);
};

const mountInteractive = (q: InteractiveQuestion): void => {
  if (!canvasHost.value) return;
  api.value = q.mount(canvasHost.value);
  sceneState.value = api.value.getState();
  api.value.onState((s) => {
    sceneState.value = s;
  });
};

onMounted(() => {
  if (props.question.type === 'interactive') mountInteractive(props.question);
});
onBeforeUnmount(() => api.value?.dispose());

const canCheck = computed<boolean>(() => {
  if (sceneState.value.kind === 'graded') return false; // locked after grading
  const q = props.question;
  if (q.type === 'multiple-choice') {
    return selectedOptions.value.length > 0;
  }
  if (q.type === 'matching') {
    const m = matcher.value;
    return m !== null && m.matchingEngine.allMatched(m.matchingState);
  }
  return true; // interactive: the scene decides whether it can be graded
});

const checkAnswer = (): void => {
  const q = props.question;
  if (q.type === 'interactive') {
    // The scene grades and sets the verdict via onState; report the ok to the sequencer
    // so a quiz session can record it (text types already emit below). A scene that is
    // still building grades nothing, so there is no answer to record.
    const result = api.value?.checkAnswer();
    if (!result) return;
    emit('grade', result.ok);
    return;
  }
  if (q.type === 'multiple-choice') {
    const result = isMultiSelect.value
      ? gradeMultiSelect(selectedOptions.value, q.options)
      : gradeMultipleChoice(selectedOptions.value[0] ?? null, q.options);
    sceneState.value = { kind: 'graded', result };
    emit('grade', result.ok);
    return;
  }
  // matching — all-or-nothing against the correct pairing in the data.
  const m = matcher.value;
  if (!m) return;
  const result = gradeMatching(m.matchingEngine.gradedSelection(m.matchingState), q.matchPairs);
  sceneState.value = { kind: 'graded', result };
  emit('grade', result.ok);
};

// The verdict is the shell's wording, not the question's: a question carries only
// correctness (`GradeResult.ok`) and its `explanation` prose. Widget affordances the
// learner may have missed are the shell's hint to give, too.
const wrongHint = computed<string | null>(() => {
  if (isMultiSelect.value) return 'Select every correct option, and no others.';
  if (props.question.type === 'matching') return 'Every pair must match exactly.';
  return null;
});

const verdict = computed<{ readonly lines: readonly string[]; readonly tone: string } | null>(
  () => {
    const state = sceneState.value;
    if (state.kind === 'not-ready')
      return { lines: ['Loading — check again in a moment.'], tone: 'bad' };
    if (state.kind !== 'graded') return null;
    if (state.result.ok) return { lines: ['Correct!'], tone: 'ok' };
    const hint = wrongHint.value;
    return { lines: hint ? ['Not quite.', hint] : ['Not quite.'], tone: 'bad' };
  },
);

const reset = (): void => {
  if (props.question.type === 'interactive') {
    api.value?.reset();
  } else if (props.question.type === 'matching') {
    const m = matcher.value;
    if (m) m.matchingEngine.reset(m.matchingState);
    sceneState.value = { kind: 'idle' };
  } else {
    selectedOptions.value = [];
    sceneState.value = { kind: 'idle' };
  }
};
</script>

<template>
  <div class="question-panel">
    <!-- Prose always renders from content in the host DOM (markdown + math). -->
    <div class="prose" data-test="prompt" v-html="renderedPrompt"></div>

    <!-- A figure is typed data (never markup in content); the shell presents it. An
         animated figure plays silently on a loop, with its description on aria-label
         because a <video> carries no alt. -->
    <video
      v-if="question.figure?.kind === 'video'"
      data-test="figure"
      class="figure"
      :src="question.figure.src"
      :aria-label="question.figure.alt"
      autoplay
      loop
      muted
      playsinline
    ></video>
    <img
      v-else-if="question.figure"
      data-test="figure"
      class="figure"
      :src="question.figure.src"
      :alt="question.figure.alt"
    />

    <!-- Interactive: the scene renders into its own canvas; the shell only hosts it. -->
    <div
      v-if="question.type === 'interactive'"
      ref="canvasHost"
      data-test="host"
      class="host"
    ></div>

    <!-- Multiple-choice: options are data; the host renders + grades them. -->
    <ul
      v-else-if="question.type === 'multiple-choice'"
      class="options"
      data-test="options"
      :data-selection="isMultiSelect ? 'multiple' : 'single'"
    >
      <li v-if="isMultiSelect" class="options-hint" data-test="options-hint">
        Select all that apply
      </li>
      <li v-for="(opt, idx) in question.options" :key="idx">
        <button
          type="button"
          class="option"
          :class="{ selected: isOptionSelected(idx) }"
          :data-test="opt.isCorrect ? 'option-correct' : 'option-wrong'"
          :data-option-index="idx"
          :disabled="graded"
          @click="pickOption(idx)"
          v-html="renderMarkdown(opt.text)"
        ></button>
      </li>
    </ul>

    <!-- Matching: two shuffled tile columns, paired left-then-right; grades all-or-nothing. -->
    <MatchingWidget
      v-else-if="question.type === 'matching' && matcher"
      :pairs="question.matchPairs"
      :left-order="matcher.matchingState.leftOrder"
      :right-order="matcher.matchingState.rightOrder"
      :selected-left="matcher.matchingState.selectedLeft"
      :selection="matcher.matchingState.selection"
      :disabled="graded"
      @left="onMatchLeft"
      @right="onMatchRight"
    />

    <div class="controls">
      <button data-test="check" :disabled="!canCheck" @click="checkAnswer">Check Answer</button>
      <button v-if="allowReset" data-test="reset" @click="reset">Reset</button>
    </div>

    <p data-test="verdict" class="verdict" :class="verdict?.tone">
      <span v-for="line in verdict?.lines ?? []" :key="line">{{ line }}</span>
    </p>

    <!-- The explanation is typed so the shell decides how to present it: a video embed
         (YouTube) or prose markdown. Content never carries presentation HTML. -->
    <div v-if="graded && question.explanation" class="explanation" data-test="explanation">
      <template v-if="question.explanation.kind === 'video'">
        <p v-if="question.explanation.label" class="explanation-label">
          {{ question.explanation.label }}
        </p>
        <iframe
          data-test="video-explanation"
          class="video"
          :src="question.explanation.videoUrl"
          title="Video explanation"
          frameborder="0"
          allow="clipboard-write; encrypted-media; picture-in-picture"
          allowfullscreen
        ></iframe>
      </template>
      <div
        v-else
        data-test="text-explanation"
        v-html="renderMarkdown(question.explanation.text)"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.prose {
  font-size: 15px;
  color: #c9d4e0;
  max-width: 620px;
  margin: 0 auto 14px;
  text-align: left;
}

.prose :deep(h1),
.prose :deep(h2),
.prose :deep(h3) {
  font-size: 15px;
  font-weight: 600;
  color: #e6ecf2;
  margin: 0;
}

/* A list is a shrink-to-fit block, so its markers sit beside their items instead of
   stranded at the far left of the text block. It then follows its own prose: flush left
   in a left-aligned prompt, centred as a whole in a centred explanation. */
.prose :deep(ul),
.prose :deep(ol),
.explanation :deep(ul),
.explanation :deep(ol) {
  display: table;
  padding-left: 24px;
  text-align: left;
}

.prose :deep(ul),
.prose :deep(ol) {
  margin: 8px 0;
}

.explanation :deep(ul),
.explanation :deep(ol) {
  margin: 8px auto;
}

.prose :deep(li),
.explanation :deep(li) {
  margin: 4px 0;
}

.figure {
  display: block;
  width: 600px;
  max-width: 100%;
  height: auto;
  margin: 0 auto 14px;
  border: 1px solid #2a3340;
  border-radius: 10px;
  background: #000;
}

.host {
  display: flex;
  justify-content: center;
  border: 1px solid #2a3340;
  border-radius: 10px;
  background: #0b0d12;
  overflow: hidden;
}

/* maloyan writes inline width/height on the canvas; override both with !important so
   the scene fills the host panel edge-to-edge at any window width (height:auto keeps
   the aspect). Drag/touch mapping reads getBoundingClientRect. */
.host :deep(canvas) {
  display: block;
  width: 100% !important;
  height: auto !important;
  touch-action: none; /* let the scene handle the drag, prevent page scroll pan */
}

.options {
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  max-width: 620px;
  margin: 0 auto 14px;
  padding: 0;
}

.options-hint {
  font-size: 13px;
  color: #8a97a8;
  text-align: left;
}

.option {
  background: #161b26;
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 15px;
  cursor: pointer;
  display: flex;
  justify-content: center;
}

.option:hover {
  border-color: #2457ff;
}

.option.selected {
  border-color: #2457ff;
  background: #1b2a4a;
}

.option:disabled {
  cursor: not-allowed;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 16px;
}

/* Scoped to the controls: the answer options are buttons too, and are not bold. */
.controls button {
  background: #2457ff;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 22px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.controls button:hover {
  background: #3568ff;
}

.controls button:disabled {
  background: #33405a;
  cursor: not-allowed;
}

.verdict {
  font-size: 15px;
  font-weight: 600;
  min-height: 20px;
  text-align: center;
  max-width: 100%;
}

/* Each verdict line is its own line, so a verdict and its hint never run together. */
.verdict span {
  display: block;
}

.verdict.ok {
  color: #35e376;
}

.verdict.bad {
  color: #ff5f56;
}

.explanation {
  margin-top: 18px;
  color: #aab7c6;
  font-size: 14px;
  text-align: center;
}

.explanation .explanation-label {
  margin: 0 0 10px;
}

.explanation .video {
  width: 480px;
  max-width: 100%;
  aspect-ratio: 16 / 9;
  border: none;
  border-radius: 8px;
  background: #000;
}
</style>
