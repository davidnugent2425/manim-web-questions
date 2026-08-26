/* The first page: the catalogue's lessons as a flat list. Clicking a lesson starts its quiz.
Lessons are the first-class nav/quiz unit; a lesson's optional `topic` is shown as a second-line
grouping label (no topic = a solo lesson). */
<script setup lang="ts">
import type { Lesson } from '@/lib/lesson';

defineProps<{
  lessons: readonly Lesson[];
}>();

const emit = defineEmits<{
  start: [lesson: Lesson];
}>();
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
        <span class="lesson-title">{{ lesson.title }}</span>
        <span v-if="lesson.topic" class="lesson-topic">{{ lesson.topic }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.lesson-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  max-width: 620px;
  margin: 0 auto;
  padding: 0;
}

.lesson-card {
  background: #161b26;
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 10px;
  padding: 14px 16px;
  font-size: 15px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
}

.lesson-card:hover {
  border-color: #2457ff;
}

.lesson-title {
  font-weight: 600;
}

.lesson-topic {
  font-size: 13px;
  color: #8a97a8;
}
</style>
