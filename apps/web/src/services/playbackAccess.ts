/**
 * PlaybackAccessService keeps raw storage asset keys private and simulates
 * signed short-lived playback authorization until Phase 9 connects the Express
 * Mux / Cloudflare Stream signing endpoint (`GET /api/v1/lessons/:id/playback-token`).
 */
export interface SignedPlaybackSession {
  lessonId: string;
  tokenExpiresAtIso: string;
  qualities: ('Auto' | '1080p' | '720p' | '480p')[];
  streamMode: 'studio_canvas' | 'hls_signed';
  watermarkIdentity: string;
}

export function issuePreviewPlaybackSession(
  lessonId: string,
  userEmail = 'student.preview@the2bhkverse.com'
): SignedPlaybackSession {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  return {
    lessonId,
    tokenExpiresAtIso: expiresAt,
    qualities: ['Auto', '1080p', '720p', '480p'],
    streamMode: 'studio_canvas',
    watermarkIdentity: `${userEmail} · ID:2BHK-9042`,
  };
}
