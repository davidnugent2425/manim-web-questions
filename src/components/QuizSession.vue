/* Runs one lesson's quiz: grades each question in order, advances only after grading, and shows the
score + per-question result at the end (with Retake). Strict one-way flow — no going back, no
per-question reset, no skipping. Sequencing state lives in the pure quiz session (src/lib/quiz.ts);
this component binds it reactively and renders the chrome. */
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { Lesson } from '@/lib/lesson';
import { createQuizSession, createQuizState } from '@/lib/quiz';
import QuestionPanel from './QuestionPanel.vue';

const props = defineProps<{
  lesson: Lesson;
}>();

const emit = defineEmits<{
  exit: [];
}>();

const questions = props.lesson.questions;
const session = createQuizSession(questions);
// The quiz state is caller-owned and wrapped in `reactive()`: each operation below is called
// with this proxy, so Vue both tracks reads and fires on the session's mutations.
const state = reactive(createQuizState());
// Bumped on Retake so the panel remounts fresh (a re-used question id would otherwise
// reuse the previous (graded) panel instance).
const run = ref(0);

const current = computed(() => session.current(state));
const isGraded = computed(() => session.isGraded(state));
const total = computed(() => questions.length);
const score = computed(() => session.score(state));
const currentKey = computed(() => `${run.value}:${current.value?.id ?? 'done'}`);
const results = computed(() =>
  questions.map((q) => ({
    title: q.title,
    // Look up the verdict by question id, not `results[i]`, so a record always maps to the
    // question it graded even if the questions ever stop being graded in strict append order.
    ok: state.results.find((r) => r.questionId === q.id)?.ok ?? false,
  })),
);

const onGrade = (ok: boolean): void => session.grade(state, ok);
const next = (): void => session.next(state);
const retake = (): void => {
  run.value += 1;
  session.reset(state);
};
const exit = (): void => emit('exit');
</script>

<template>
  <div class="quiz-session">
    <header class="quiz-top">
      <button class="ghost" data-test="quiz-exit" title="Back to lessons" @click="exit">←</button>
      <span class="quiz-lesson">{{ lesson.title }}</span>
      <span v-if="!state.complete" class="quiz-progress" data-test="progress">
        Q {{ state.index + 1 }} of {{ total }}
      </span>
    </header>

    <template v-if="!state.complete && current">
      <!-- allowReset=false: quiz questions lock on grade (no per-question Reset/back). -->
      <QuestionPanel :key="currentKey" :question="current" :allow-reset="false" @grade="onGrade" />
      <div class="quiz-controls">
        <button data-test="next" :disabled="!isGraded" @click="next">Next</button>
      </div>
    </template>

    <section v-else class="results" data-test="results">
      <h2>Results</h2>
      <p class="score" data-test="score">
        You scored {{ score.correct }} of {{ score.total }} correct
      </p>
      <ul class="results-list">
        <li
          v-for="(r, i) in results"
          :key="i"
          class="result-row"
          :class="r.ok ? 'ok' : 'bad'"
          :data-test="`result-${i}`"
        >
          <span class="mark">{{ r.ok ? '✓' : '✗' }}</span>
          <span class="result-title">{{ r.title }}</span>
        </li>
      </ul>
      <div class="quiz-controls">
        <button data-test="retake" @click="retake">Retake</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.quiz-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.quiz-lesson {
  font-size: 16px;
  font-weight: 600;
  color: #e6ecf2;
}

.quiz-progress {
  margin-left: auto;
  font-size: 14px;
  color: #8a97a8;
}

.quiz-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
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

button.ghost {
  background: transparent;
  color: #8a97a8;
  border: 1px solid #2a3340;
  padding: 6px 12px;
  font-size: 14px;
}

button.ghost:hover {
  background: #161b26;
  color: #e6ecf2;
}

.results {
  text-align: center;
}

.results h2 {
  font-size: 22px;
  margin: 4px 0 8px;
}

.score {
  font-size: 16px;
  font-weight: 600;
  color: #e6ecf2;
}

.results-list {
  list-style: none;
  max-width: 620px;
  margin: 16px auto 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}

.result-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #161b26;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 10px 14px;
}

.result-row.ok .mark {
  color: #35e376;
}

.result-row.bad .mark {
  color: #ff5f56;
}

.mark {
  font-weight: 700;
}
</style>
