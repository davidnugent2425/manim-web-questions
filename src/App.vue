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
      <h1>Community 3Blue1Brown Quizzes</h1>
      <a
        class="repo-link"
        href="https://github.com/davidnugent2425/community-3b1b-quizzes"
        target="_blank"
        rel="noopener noreferrer"
        data-test="masthead-source"
        aria-label="View the source of these quizzes on GitHub"
      >
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.07-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.15 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A7.995 7.995 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
          />
        </svg>
        <span class="repo-link-label">Source</span>
      </a>
      <template v-if="isHome">
        <p class="tagline">Open-source interactive quizzes for 3Blue1Brown's video catalogue.</p>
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
/* Outer tracks stay equal, so the heading is centred while the link keeps its own room. */
.masthead {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: start;
  column-gap: 12px;
}

.repo-link {
  grid-column: 3;
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px 6px 10px;
  border: 1px solid #232c39;
  border-radius: 8px;
  color: #8a97a8;
  font-size: 13px;
  text-decoration: none;
}

.repo-link:hover,
.repo-link:focus-visible {
  border-color: #4f7cff;
  color: #e6ecf2;
}

@media (max-width: 640px) {
  .repo-link-label {
    display: none;
  }
}

.masthead h1 {
  grid-column: 2;
  font-size: 22px;
  font-weight: 600;
  text-align: center;
  margin: 4px 0 20px;
}

/* The first page gets room to breathe: a glow behind the title, a tagline, and the size of
   the catalogue, so the lessons below read as a collection rather than a bare menu. */
.masthead.hero {
  text-align: center;
  padding: 32px 16px 0;
  margin-bottom: 46px;
}

.masthead.hero h1 {
  font-size: clamp(28px, 5vw, 34px);
  letter-spacing: -0.02em;
  margin: 0 0 10px;
}

.tagline {
  grid-column: 1 / -1;
  max-width: 560px;
  margin: 0 auto;
  font-size: 16px;
  line-height: 1.6;
  color: #8a97a8;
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
