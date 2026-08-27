/* The display shell (Vue 3). Thin by design: it hosts the lesson-first catalogue — the lesson list
is the first page; picking a lesson starts its quiz (QuizSession); a dev-only control opens the
single-question browser. All question rendering lives in QuestionPanel; this file only switches
between the three shell modes. */
<script setup lang="ts">
import { computed, ref } from 'vue';
import { LESSONS } from '@/catalog';
import type { Lesson } from '@/lib/lesson';
import LessonList from '@/components/LessonList.vue';
import QuizSession from '@/components/QuizSession.vue';
import SingleQuestionBrowser from '@/components/SingleQuestionBrowser.vue';

type Mode = { kind: 'home' } | { kind: 'lesson'; lesson: Lesson } | { kind: 'single' };

const mode = ref<Mode>({ kind: 'home' });
const isHome = computed(() => mode.value.kind === 'home');
const isDev = import.meta.env.DEV;
const questionCount = LESSONS.reduce((n, lesson) => n + lesson.questions.length, 0);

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
    <!-- One masthead across the shell; on the first page it opens out into a hero. -->
    <header class="masthead" :class="{ hero: isHome }">
      <h1>3Blue1Brown interactive questions</h1>
      <template v-if="isHome">
        <p class="tagline">Open-source interactive quizzes for 3Blue1Brown's video catalogue.</p>
        <p class="counts">
          {{ LESSONS.length }} lessons · {{ questionCount }} questions · open source
        </p>
      </template>
    </header>

    <!-- The first page: the catalogue's lessons. -->
    <LessonList v-if="isHome" :lessons="LESSONS" @start="startLesson" />

    <!-- A lesson's quiz (grade -> next -> results / retake). -->
    <QuizSession v-else-if="mode.kind === 'lesson'" :lesson="mode.lesson" @exit="goHome" />

    <!-- Dev-only single-question browser (never in a production build). -->
    <SingleQuestionBrowser v-else-if="mode.kind === 'single'" @exit="goHome" />

    <div v-if="isHome" class="home-tools">
      <button v-if="isDev" data-test="dev-browse" @click="openSingle">
        Browse questions (dev)
      </button>
    </div>
  </main>
</template>

<style scoped>
.masthead h1 {
  font-size: 22px;
  font-weight: 600;
  text-align: center;
  margin: 4px 0 20px;
}

/* The first page gets room to breathe: a glow behind the title, a tagline, and the size of
   the catalogue, so the lessons below read as a collection rather than a bare menu. */
.masthead.hero {
  position: relative;
  text-align: center;
  padding: 40px 16px 34px;
  margin-bottom: 12px;
}

.masthead.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(60% 90% at 50% 0%, rgba(36, 87, 255, 0.22), transparent 70%);
  pointer-events: none;
}

.masthead.hero h1 {
  position: relative;
  font-size: clamp(28px, 5vw, 40px);
  letter-spacing: -0.02em;
  margin: 0 0 14px;
}

.tagline {
  position: relative;
  max-width: 560px;
  margin: 0 auto;
  font-size: 16px;
  line-height: 1.6;
  color: #aab7c6;
}

.counts {
  position: relative;
  margin: 18px 0 0;
  font-size: 13px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6f7d90;
}

.home-tools {
  display: flex;
  justify-content: center;
  margin-top: 28px;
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
