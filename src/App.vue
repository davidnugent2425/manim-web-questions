/* The display shell (Vue 3). Thin by design: it hosts any catalog question, branching on the
question's `type`. An interactive question is mounted via its framework-agnostic SceneApi (rendering
happens in the canvas; the shell renders prompt/explanation from content); multiple-choice and
matching are pure data — the shell renders the widgets and grades them against the data. Prose
(markdown + LaTeX) is always rendered here from `QuestionContent`; a question module never owns host
prose. No scene logic lives here. */
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { CATALOG } from '@/catalog';
import type { InteractiveQuestion, QuestionDefinition, SceneApi, SceneState } from '@/lib/question';
import { renderMarkdown } from '@/lib/md';
import { gradeMatching, gradeMultipleChoice } from '@/lib/text-grade';

/** First entry is the default page (drag-vector), so the existing page + e2e stay stable. */
const currentId = ref<string>(CATALOG[0].id);
const current = computed<QuestionDefinition>(() => {
  return CATALOG.find((q) => q.id === currentId.value) ?? CATALOG[0];
});

// Prose rendering (markdown + LaTeX -> HTML), from question content data.
const renderedPrompt = computed(() => renderMarkdown(current.value.prompt));

// --- Interactive state ---
const canvasHost = ref<HTMLElement | null>(null);
const api = ref<SceneApi | null>(null);
const sceneState = ref<SceneState>({ kind: 'idle' });

// --- Text-question state (multiple-choice / matching) ---
const selectedOption = ref<number | null>(null);
const match = reactive<Record<number, string>>({}); // left index -> chosen right text

/** Rights shown in the matching selects, deterministically re-ordered so a user must
 * actually match rather than pick the same index. Correct pairing comes from data. */
const matchingRights = computed<string[]>(() => {
  const q = current.value;
  if (q.type !== 'matching') return [];
  const rights = q.matchPairs.map((p) => p.right);
  return rights.length ? [rights[rights.length - 1], ...rights.slice(0, -1)] : rights;
});

const mountInteractive = (q: InteractiveQuestion): void => {
  if (!canvasHost.value) return;
  api.value = q.mount(canvasHost.value);
  sceneState.value = api.value.getState();
  api.value.onState((s) => {
    sceneState.value = s;
  });
};

const resetTextState = (): void => {
  selectedOption.value = null;
  Object.keys(match).forEach((k) => delete match[Number(k)]);
  sceneState.value = { kind: 'idle' };
};

const load = (): void => {
  api.value?.dispose();
  api.value = null;
  resetTextState();
  const q = current.value;
  if (q.type === 'interactive') mountInteractive(q);
};

onMounted(load);
onBeforeUnmount(() => api.value?.dispose());
// run AFTER the DOM update (`flush: 'post'`): the canvas host is v-if'd, so it is removed
// from the DOM while a text question is shown and only re-created when an interactive is
// selected. Reading canvasHost in the default pre-render flush would see it as still null
// and skip the mount, leaving a blank panel (regression: text -> interactive remount).
watch(currentId, load, { flush: 'post' });

const canCheck = computed<boolean>(() => {
  if (sceneState.value.kind === 'graded') return false; // question is locked after grading
  const q = current.value;
  if (q.type === 'multiple-choice') return selectedOption.value !== null;
  if (q.type === 'matching') return q.matchPairs.every((_, i) => match[i] !== undefined);
  return true; // interactive: the scene decides whether it can be graded
});

const checkAnswer = (): void => {
  const q = current.value;
  if (q.type === 'interactive') {
    api.value?.checkAnswer();
    return;
  }
  if (q.type === 'multiple-choice') {
    sceneState.value = {
      kind: 'graded',
      result: gradeMultipleChoice(selectedOption.value, q.options),
    };
    return;
  }
  // matching — all-or-nothing against the correct pairing in the data.
  sceneState.value = { kind: 'graded', result: gradeMatching(match, q.matchPairs) };
};

const resetQuestion = (): void => {
  if (current.value.type === 'interactive') {
    api.value?.reset();
  } else {
    resetTextState();
  }
};
</script>

<template>
  <main>
    <h1>3blue1brown interactive questions</h1>

    <div class="picker">
      <label for="question-picker">Question</label>
      <select id="question-picker" v-model="currentId" data-test="question-picker">
        <option v-for="q in CATALOG" :key="q.id" :value="q.id">{{ q.title }}</option>
      </select>
    </div>

    <h2>{{ current.title }}</h2>

    <!-- Prose always renders from content in the host DOM (markdown + math). -->
    <div class="prose" data-test="prompt" v-html="renderedPrompt"></div>

    <!-- Interactive: the scene renders into its own canvas; the shell only hosts it. -->
    <div v-if="current.type === 'interactive'" ref="canvasHost" data-test="host" class="host"></div>

    <!-- Multiple-choice: options are data; the host renders + grades them. -->
    <ul v-else-if="current.type === 'multiple-choice'" class="options" data-test="options">
      <li v-for="(opt, idx) in current.options" :key="idx">
        <button
          type="button"
          class="option"
          :class="{ selected: selectedOption === idx }"
          :data-test="opt.isCorrect ? 'option-correct' : 'option-wrong'"
          :data-option-index="idx"
          :disabled="sceneState.kind === 'graded'"
          @click="selectedOption = idx"
          v-html="renderMarkdown(opt.text)"
        ></button>
      </li>
    </ul>

    <!-- Matching: the host renders left items + a per-item right picker; grades all-or-nothing. -->
    <ol v-else-if="current.type === 'matching'" class="matching" data-test="matching">
      <li v-for="(pair, idx) in current.matchPairs" :key="idx" class="match-row">
        <span class="match-left">{{ pair.left }}</span>
        <select
          v-model="match[idx]"
          data-test="match-select"
          :data-left-index="idx"
          :disabled="sceneState.kind === 'graded'"
        >
          <option value="" disabled>Select a match…</option>
          <option v-for="right in matchingRights" :key="right" :value="right">{{ right }}</option>
        </select>
      </li>
    </ol>

    <div class="controls">
      <button data-test="check" :disabled="!canCheck" @click="checkAnswer">Check Answer</button>
      <button data-test="reset" @click="resetQuestion">Reset</button>
    </div>

    <p
      data-test="verdict"
      class="verdict"
      :class="sceneState.kind === 'graded' ? (sceneState.result.ok ? 'ok' : 'bad') : ''"
    >
      <template v-if="sceneState.kind === 'graded'">
        <span v-for="line in sceneState.result.feedback" :key="line">{{ line }}</span>
      </template>
    </p>

    <!-- The explanation is typed so the shell decides how to present it: a video embed
         (YouTube) or prose markdown. Content never carries presentation HTML. -->
    <div
      v-if="sceneState.kind === 'graded' && current.explanation"
      class="explanation"
      data-test="explanation"
    >
      <template v-if="current.explanation.kind === 'video'">
        <p v-if="current.explanation.label" class="explanation-label">
          {{ current.explanation.label }}
        </p>
        <iframe
          data-test="video-explanation"
          class="video"
          :src="current.explanation.videoUrl"
          title="Video explanation"
          frameborder="0"
          allow="clipboard-write; encrypted-media; picture-in-picture"
          allowfullscreen
        ></iframe>
      </template>
      <div
        v-else
        data-test="text-explanation"
        v-html="renderMarkdown(current.explanation.text)"
      ></div>
    </div>
  </main>
</template>

<style scoped>
h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 4px 0 8px;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}

.picker select {
  background: #161b26;
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 14px;
}

.prose {
  font-size: 15px;
  color: #c9d4e0;
  max-width: 620px;
  margin: 0 auto 14px;
  text-align: left;
}

.prose h1,
.prose h2,
.prose h3 {
  font-size: 15px;
  font-weight: 600;
  color: #e6ecf2;
  margin: 0;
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

.matching {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 620px;
  margin: 0 auto 14px;
  padding: 0;
}

.match-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #161b26;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 10px 14px;
}

.match-left {
  color: #e6ecf2;
  font-size: 15px;
  text-align: left;
}

.match-row select {
  background: #0b0d12;
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 14px;
  max-width: 60%;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 16px;
}

button {
  background: #2457ff;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 22px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: #3568ff;
}

button:disabled {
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
