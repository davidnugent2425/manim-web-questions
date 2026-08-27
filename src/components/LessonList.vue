/* The first page: the catalogue's lessons as poster rows, grouped under their topic's heading.
Lessons are the first-class nav/quiz unit; a row's body links to the lesson's source video and
starts its quiz. A lesson with no questions is a chapter we do not cover yet: it holds its place in
the chapter order and renders inert. */
<script setup lang="ts">
import { computed, ref } from 'vue';
import { TOPIC_TITLES } from '@/catalog';
import type { Lesson } from '@/lib/lesson';
import { groupLessonsByTopic } from '@/lib/lesson';
import { youTubePosterUrl, youTubeWatchUrl } from '@/lib/youtube';

const props = defineProps<{
  lessons: readonly Lesson[];
}>();

const emit = defineEmits<{
  start: [lesson: Lesson];
}>();

const groups = computed(() => groupLessonsByTopic(props.lessons, TOPIC_TITLES));
const failedPosterIds = ref<Set<string>>(new Set());

const isTakeable = (lesson: Lesson): boolean => lesson.questions.length > 0;

const lessonPosterUrl = (lesson: Lesson): string =>
  lesson.video ? youTubePosterUrl(lesson.video.youtubeId) : '';

const hasPosterFailed = (lesson: Lesson): boolean => failedPosterIds.value.has(lesson.id);

const markPosterFailed = (lessonId: string): void => {
  failedPosterIds.value = new Set(failedPosterIds.value).add(lessonId);
};

const startLesson = (lesson: Lesson): void => {
  if (isTakeable(lesson)) {
    emit('start', lesson);
  }
};
</script>

<template>
  <section v-for="group in groups" :key="group.topic ?? 'solo'" class="topic-group">
    <header v-if="group.title" class="topic-heading">
      <h2 :data-test="`topic-title-${group.topic ?? 'solo'}`">{{ group.title }}</h2>
      <span class="topic-rule" aria-hidden="true"></span>
      <span :data-test="`topic-count-${group.topic ?? 'solo'}`" class="topic-count">
        {{ group.lessons.filter((lesson) => isTakeable(lesson)).length }} of
        {{ group.lessons.length }} chapters
      </span>
    </header>

    <ul :data-test="`lesson-list-${group.topic ?? 'solo'}`" class="lesson-list">
      <li
        v-for="lesson in group.lessons"
        :key="lesson.id"
        :class="{ locked: !isTakeable(lesson) }"
        class="lesson-item"
        :data-test="`lesson-row-${lesson.id}`"
      >
        <div class="lesson-row">
          <div
            class="lesson-poster"
            :class="{ 'lesson-poster-locked': !isTakeable(lesson) }"
            :data-test="`lesson-poster-${lesson.id}`"
          >
            <img
              v-if="lesson.video && !hasPosterFailed(lesson)"
              :src="lessonPosterUrl(lesson)"
              :alt="`${lesson.title} poster`"
              loading="lazy"
              decoding="async"
              @error="markPosterFailed(lesson.id)"
            />
            <span v-else class="lesson-poster-fallback"> Chapter {{ lesson.chapter }} </span>
          </div>

          <div v-if="isTakeable(lesson)" class="lesson-body" :data-test="`lesson-${lesson.id}`">
            <span class="lesson-chapter">Chapter {{ lesson.chapter }}</span>
            <span class="lesson-title">{{ lesson.title }}</span>
            <span class="lesson-count">
              {{ lesson.questions.length }} question{{ lesson.questions.length === 1 ? '' : 's' }}
            </span>
            <div class="lesson-actions">
              <a
                v-if="lesson.video"
                :data-test="`lesson-watch-${lesson.id}`"
                :href="youTubeWatchUrl(lesson.video.youtubeId)"
                :aria-label="`Watch ${lesson.title} on YouTube`"
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch video ↗
              </a>
              <button
                type="button"
                class="lesson-cta"
                :data-test="`lesson-start-${lesson.id}`"
                @click="startLesson(lesson)"
              >
                Start quiz →
              </button>
            </div>
          </div>
          <div v-else class="lesson-body">
            <span class="lesson-chapter">Chapter {{ lesson.chapter }}</span>
            <span class="lesson-title">{{ lesson.title }}</span>
            <span class="lesson-count">not yet covered</span>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.topic-heading {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin: 0 0 6px;
}

.topic-heading h2 {
  color: #7f8da0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.16em;
  margin: 0;
  text-transform: uppercase;
}

.topic-rule {
  flex: 1;
  height: 1px;
  background: #232c39;
}

.topic-count {
  color: #5d6b7d;
  font-size: 12.5px;
}

.lesson-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.lesson-item + .lesson-item {
  margin-top: 12px;
}

.lesson-row {
  display: flex;
  align-items: stretch;
  gap: 24px;
  padding: 12px;
  border-radius: 10px;
  background: #0f141c;
  transition:
    background 0.15s ease,
    box-shadow 0.15s ease;
}

.lesson-item:not(.locked) .lesson-row:hover {
  background: #141b26;
  box-shadow: inset 3px 0 0 #4f7cff;
}

.lesson-poster {
  position: relative;
  flex: none;
  width: 248px;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 7px;
  overflow: hidden;
  background: #0b0f16;
}

.lesson-poster img {
  display: block;
  height: 100%;
  width: 100%;
  object-fit: cover;
}

.lesson-poster-fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #5d6b7d;
  font-size: 13px;
  text-align: center;
}

.lesson-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 6px 4px;
  text-align: left;
}

.lesson-actions {
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin-top: 8px;
}

.lesson-actions a,
.lesson-cta {
  color: #4f7cff;
  font-size: 13.5px;
}

.lesson-actions a {
  text-decoration: none;
}

.lesson-actions a:hover,
.lesson-actions a:focus-visible {
  text-decoration: underline;
}

.lesson-cta {
  padding: 0;
  border: 0;
  background: none;
  font-family: inherit;
  font-weight: inherit;
  cursor: pointer;
}

.lesson-chapter {
  color: #5f6d80;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.lesson-title {
  display: block;
  margin: 6px 0 auto;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.25;
}

.lesson-count {
  color: #7f8da0;
  font-size: 13px;
}

.locked {
  opacity: 0.4;
}

.lesson-poster-locked img {
  filter: grayscale(1);
}

.locked .lesson-count {
  font-style: italic;
}

@media (max-width: 640px) {
  .lesson-row {
    flex-direction: column;
    gap: 14px;
  }

  .lesson-poster {
    width: 100%;
  }

  .lesson-actions {
    flex-wrap: wrap;
  }
}
</style>
