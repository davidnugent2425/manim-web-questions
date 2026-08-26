/* Dev-only single-question browser: pick any shipped question in isolation and reset it — the
escape hatch for manual exploration / browser e2e. Only mounted when import.meta.env.DEV (see
App.vue); never rendered in a production build. */
<script setup lang="ts">
import { computed, ref } from 'vue';
import { LESSONS } from '@/catalog';
import type { QuestionDefinition } from '@/lib/question';
import QuestionPanel from './QuestionPanel.vue';

const emit = defineEmits<{
  exit: [];
}>();

const questions: readonly QuestionDefinition[] = LESSONS.flatMap(
  (lesson): readonly QuestionDefinition[] => lesson.questions,
);
const currentId = ref<string>(questions[0].id);
const current = computed<QuestionDefinition>(
  () => questions.find((q) => q.id === currentId.value) ?? questions[0],
);
</script>

<template>
  <div class="single-browser">
    <div class="picker">
      <label for="question-picker">Question</label>
      <select id="question-picker" v-model="currentId" data-test="question-picker">
        <option v-for="q in questions" :key="q.id" :value="q.id">{{ q.title }}</option>
      </select>
      <button class="ghost" data-test="browser-exit" title="Back to lessons" @click="emit('exit')">
        ←
      </button>
    </div>

    <!-- allowReset=true: keeps the classic per-question Reset so a single question can be
         re-attempted in isolation (dev/e2e only). -->
    <QuestionPanel :key="current.id" :question="current" :allow-reset="true" />
  </div>
</template>

<style scoped>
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

button.ghost {
  background: transparent;
  color: #8a97a8;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 14px;
  cursor: pointer;
}

button.ghost:hover {
  background: #161b26;
  color: #e6ecf2;
}
</style>
