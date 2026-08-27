import { describe, expect, it } from 'vitest';
import { youTubePosterUrl, youTubeWatchUrl } from '../src/lib/youtube';

describe('YouTube lesson URLs', () => {
  it('builds the maxresdefault poster URL', () => {
    expect(youTubePosterUrl('fNk_zzaMoSs')).toBe(
      'https://i.ytimg.com/vi/fNk_zzaMoSs/maxresdefault.jpg',
    );
  });

  it('builds a watch-page URL', () => {
    expect(youTubeWatchUrl('fNk_zzaMoSs')).toBe('https://www.youtube.com/watch?v=fNk_zzaMoSs');
  });
});
