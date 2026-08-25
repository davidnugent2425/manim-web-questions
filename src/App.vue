/* The display shell (Vue 3). Thin by design: it mounts a framework-agnostic question scene via its
SceneApi and renders UI purely from emitted SceneState / GradeResult. No scene logic lives here. */
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { dragVector } from '@/linear-algebra/chapter-1/drag-vector/question';
import { addVectors } from '@/linear-algebra/chapter-1/add-vectors/question';
import type { QuestionDefinition, SceneApi, SceneState } from '@/lib/question';

/** The catalog of shipped questions shown in the picker. Flat for now (all chapter-1);
 * a series/chapter nav is future scope. First entry is the default page. */
const CATALOG = [dragVector, addVectors] as const;

const canvasHost = ref<HTMLElement | null>(null);
const sceneState = ref<SceneState>({ kind: 'idle' });
const api = ref<SceneApi | null>(null);
const currentId = ref<string>(CATALOG[0].id);
const current = computed<QuestionDefinition>(() => {
  return CATALOG.find((q) => q.id === currentId.value) ?? CATALOG[0];
});

const mountQuestion = (q: QuestionDefinition): void => {
  api.value?.dispose();
  api.value = null;
  sceneState.value = { kind: 'idle' };
  if (!canvasHost.value) return;
  api.value = q.mount(canvasHost.value);
  sceneState.value = api.value.getState();
  api.value.onState((s) => {
    sceneState.value = s;
  });
};

onMounted(() => mountQuestion(current.value));
onBeforeUnmount(() => api.value?.dispose());

// Switching the picker tears down the old scene and mounts the selected one.
watch(currentId, () => mountQuestion(current.value));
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
    <p class="prompt">Drag the blue vector into position, then press Check&nbsp;Answer.</p>

    <div ref="canvasHost" data-test="host" class="host"></div>

    <div class="controls">
      <button
        data-test="check"
        :disabled="sceneState.kind === 'graded'"
        @click="api?.checkAnswer()"
      >
        Check Answer
      </button>
      <button data-test="reset" @click="api?.reset()">Reset</button>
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

.prompt {
  font-size: 15px;
  color: #c9d4e0;
  max-width: 620px;
  margin: 0 auto 14px;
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
</style>
