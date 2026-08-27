/* The first page: the catalogue's lessons as a card grid. Clicking a lesson starts its quiz.
Lessons are the first-class nav/quiz unit; a lesson's optional `topic` is shown in a footnote
alongside its length (no topic = a solo lesson). */
<script setup lang="ts">
import type { Lesson } from '@/lib/lesson';

defineProps<{
  lessons: readonly Lesson[];
}>();

const emit = defineEmits<{
  start: [lesson: Lesson];
}>();

/** A lesson's card footnote: its topic, if it has one, and how long it is. */
const lessonMeta = (lesson: Lesson): string =>
  [lesson.topic, `${lesson.questions.length} question${lesson.questions.length === 1 ? '' : 's'}`]
    .filter(Boolean)
    .join(' · ');
</script>

<template>
  <ul class="lesson-list" data-test="lesson-list">
    <li v-for="lesson in lessons" :key="lesson.id" class="lesson-item">
      <button
        type="button"
        class="lesson-card"
        :data-test="`lesson-${lesson.id}`"
        @click="emit('start', lesson)"
      >
        <span class="lesson-body">
          <span class="lesson-title">{{ lesson.title }}</span>
          <span class="lesson-meta">{{ lessonMeta(lesson) }}</span>
        </span>
        <span class="lesson-go" aria-hidden="true">→</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
/* A grid rather than a column: cards share a width, so the list reads as a catalogue and no
   card's size depends on the length of its title. */
.lesson-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
  margin: 0 auto;
  padding: 0;
}

.lesson-item {
  display: flex;
}

.lesson-card {
  flex: 1;
  background: linear-gradient(180deg, #171d2a, #12161f);
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 14px;
  padding: 18px;
  font-size: 15px;
  font-family: inherit;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease,
    background 0.15s ease;
}

.lesson-card:hover,
.lesson-card:focus-visible {
  border-color: #2457ff;
  background: linear-gradient(180deg, #1b2336, #141a26);
  transform: translateY(-2px);
  outline: none;
}

.lesson-card:hover .lesson-go,
.lesson-card:focus-visible .lesson-go {
  color: #6c8cff;
  transform: translateX(2px);
}

.lesson-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.lesson-title {
  font-weight: 600;
  line-height: 1.35;
}

.lesson-meta {
  font-size: 13px;
  color: #8a97a8;
}

.lesson-go {
  color: #4a5a70;
  transition:
    color 0.15s ease,
    transform 0.15s ease;
}
</style>
