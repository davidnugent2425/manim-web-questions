// Lesson-list video URLs stay separate from question explanation embeds so poster and watch
// links share one small, independently testable source of truth.
export const youTubePosterUrl = (id: string): string =>
  `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

export const youTubeWatchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`;
