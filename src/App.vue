/* The display shell (Vue 3). Thin by design: it hosts the lesson-first catalogue — the lesson list
is the first page; picking a lesson starts its quiz (QuizSession); a dev-only control opens the
single-question browser. All question rendering lives in QuestionPanel; this file only switches
between the three shell modes. */
<script setup lang="ts">
import { ref } from 'vue';
import { LESSONS } from '@/catalog';
import type { Lesson } from '@/lib/lesson';
import LessonList from '@/components/LessonList.vue';
import QuizSession from '@/components/QuizSession.vue';
import SingleQuestionBrowser from '@/components/SingleQuestionBrowser.vue';

type Mode = { kind: 'home' } | { kind: 'lesson'; lesson: Lesson } | { kind: 'single' };

const mode = ref<Mode>({ kind: 'home' });
const isDev = import.meta.env.DEV;

const startLesson = (lesson: Lesson): void => {
  mode.value = { kind: 'lesson', lesson };
};
const goHome = (): void => {
  mode.value = { kind: 'home' };
};
const openSingle = (): void => {
  mode.value = { kind: 'single' };
};
</script>

<template>
  <main>
    <h1>3blue1brown interactive questions</h1>

    <!-- The first page: the catalogue's lessons. -->
    <LessonList v-if="mode.kind === 'home'" :lessons="LESSONS" @start="startLesson" />

    <!-- A lesson's quiz (grade -> next -> results / retake). -->
    <QuizSession v-else-if="mode.kind === 'lesson'" :lesson="mode.lesson" @exit="goHome" />

    <!-- Dev-only single-question browser (never in a production build). -->
    <SingleQuestionBrowser v-else-if="mode.kind === 'single'" @exit="goHome" />

    <div v-if="mode.kind === 'home'" class="home-tools">
      <button v-if="isDev" data-test="dev-browse" @click="openSingle">
        Browse questions (dev)
      </button>
    </div>
  </main>
</template>

<style scoped>
h1 {
  font-size: 22px;
  font-weight: 600;
  text-align: center;
  margin: 4px 0 20px;
}

.home-tools {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

button {
  background: #161b26;
  color: #8a97a8;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
}

button:hover {
  border-color: #2457ff;
  color: #e6ecf2;
}
</style>
