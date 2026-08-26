/* Two-column matching tiles: the left and right columns are independently shuffled (their orders
come from the matching engine) and the user pairs them by clicking a left tile then a right tile.
Tile labels are rendered as markdown + LaTeX (a pair may be a matrix). This is a presentational
binding over the pure matching engine — the parent (QuestionPanel) owns the engine + reactive state
and passes selection/orders in, receiving clicks back via the `left`/`right` events. Matched tiles
share an accent; the selected left tile is highlighted; a graded question disables the tiles. */
<script setup lang="ts">
import { computed } from 'vue';
import { renderMarkdown } from '@/lib/md';

const props = defineProps<{
  pairs: readonly { left: string; right: string }[];
  /** Independently-shuffled pair indexes for the left column (display order). */
  leftOrder: readonly number[];
  /** Independently-shuffled pair indexes for the right column (display order). */
  rightOrder: readonly number[];
  selectedLeft: number | null;
  /** left pair-index -> matched right pair-index. */
  selection: Map<number, number>;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  left: [pairIndex: number];
  right: [pairIndex: number];
}>();

const leftTiles = computed(() =>
  props.leftOrder.map((pairIndex) => ({ pairIndex, text: props.pairs[pairIndex].left })),
);
const rightTiles = computed(() =>
  props.rightOrder.map((pairIndex) => ({ pairIndex, text: props.pairs[pairIndex].right })),
);
const matchedRights = computed(() => new Set(props.selection.values()));

const isPaired = (left: number): boolean => props.selection.has(left);
</script>

<template>
  <div class="matching-widget" data-test="matching">
    <ul class="column" data-test="matching-left">
      <li v-for="tile in leftTiles" :key="tile.pairIndex" class="tile-row">
        <button
          type="button"
          class="tile"
          :class="{ selected: tile.pairIndex === selectedLeft, matched: isPaired(tile.pairIndex) }"
          :data-test="`match-left-${tile.pairIndex}`"
          :disabled="disabled"
          @click="emit('left', tile.pairIndex)"
          v-html="renderMarkdown(tile.text)"
        ></button>
      </li>
    </ul>

    <ul class="column" data-test="matching-right">
      <li v-for="tile in rightTiles" :key="tile.pairIndex" class="tile-row">
        <button
          type="button"
          class="tile"
          :class="{ matched: matchedRights.has(tile.pairIndex) }"
          :data-test="`match-right-${tile.pairIndex}`"
          :disabled="disabled"
          @click="emit('right', tile.pairIndex)"
          v-html="renderMarkdown(tile.text)"
        ></button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.matching-widget {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  max-width: 620px;
  margin: 0 auto 14px;
}

.column {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tile {
  width: 100%;
  background: #161b26;
  color: #e6ecf2;
  border: 1px solid #2a3340;
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 14px;
  text-align: center;
  cursor: pointer;
}

/* Tile text is rendered content (markdown + KaTeX), so a tile whose label is a matrix or
   other maths reads the same as the prompt; paragraphs inside a tile carry no margin. */
.tile :deep(p) {
  margin: 0;
}

.tile:hover {
  border-color: #2457ff;
}

.tile.selected {
  border-color: #2457ff;
  background: #1b2a4a;
}

.tile.matched {
  border-color: #2457ff;
  background: #2457ff;
  color: #fff;
}

.tile:disabled {
  cursor: not-allowed;
}
</style>
