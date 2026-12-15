import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Captions,
  FileCode2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Radio,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LmsLesson } from '../../data/lmsCatalog';
import { formatTimecode } from '../../hooks/useLmsProgress';
import { issuePreviewPlaybackSession } from '../../services/playbackAccess';
import { ActionButton } from '../buttons/ActionButton';

interface CustomVideoPlayerProps {
  lesson: LmsLesson;
  initialTimeSec: number;
  seekRequestSec: number | null;
  onTimeUpdate: (seconds: number) => void;
  onSaveProgress: (seconds: number) => void;
  onCompleteLesson: () => void;
}

const SPEEDS = [0.5, 1, 1.25, 1.5, 2] as const;

export function CustomVideoPlayer({
  lesson,
  initialTimeSec,
  seekRequestSec,
  onTimeUpdate,
  onSaveProgress,
  onCompleteLesson,
}: CustomVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playbackSession = useMemo(
    () => issuePreviewPlaybackSession(lesson.id),
    [lesson.id]
  );

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTimeSec);
  const timeRef = useRef(initialTimeSec);
  const [speed, setSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<'Auto' | '1080p' | '720p' | '480p'>('1080p');
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pipNotice, setPipNotice] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [liveReadyToView, setLiveReadyToView] = useState(lesson.lessonType !== 'live_recording');
  const [watermarkSlot, setWatermarkSlot] = useState(0);

  // Sync current time cleanly to parent after commit
  useEffect(() => {
    timeRef.current = currentTime;
    onTimeUpdate(currentTime);
  }, [currentTime, onTimeUpdate]);

  // Reset player state cleanly when switching lessons
  useEffect(() => {
    setPlaying(false);
    timeRef.current = initialTimeSec;
    setCurrentTime(initialTimeSec);
    setPlaybackError(null);
    setLiveReadyToView(lesson.lessonType !== 'live_recording');
  }, [lesson.id, lesson.lessonType, initialTimeSec]);

  // Handle external seek requests (e.g., clicking a note or bookmark timestamp)
  useEffect(() => {
    if (seekRequestSec === null) return;
    const clamped = Math.max(0, Math.min(lesson.durationSec, seekRequestSec));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    onSaveProgress(clamped);
  }, [seekRequestSec, lesson.durationSec, onSaveProgress]);

  // Subtle floating anti-piracy watermark drift
  useEffect(() => {
    const id = window.setInterval(() => {
      setWatermarkSlot((prev) => (prev + 1) % 4);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  // Playback ticker driving frame updates and automatic progress saving
  useEffect(() => {
    if (!playing || playbackError || lesson.lessonType === 'assignment' || !liveReadyToView) {
      return;
    }

    let lastTick = performance.now();
    let lastSaved = timeRef.current;

    const interval = window.setInterval(() => {
      const now = performance.now();
      const deltaSec = ((now - lastTick) / 1000) * speed;
      lastTick = now;

      const next = timeRef.current + deltaSec;
      if (next >= lesson.durationSec) {
        timeRef.current = lesson.durationSec;
        setPlaying(false);
        setCurrentTime(lesson.durationSec);
        onSaveProgress(lesson.durationSec);
        onCompleteLesson();
        return;
      }

      timeRef.current = next;
      setCurrentTime(next);
      if (next - lastSaved >= 5) {
        lastSaved = next;
        onSaveProgress(next);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    playing,
    speed,
    playbackError,
    lesson.durationSec,
    lesson.lessonType,
    liveReadyToView,
    onSaveProgress,
    onCompleteLesson,
  ]);

  // Render live studio timeline canvas graphics synced to currentTime & theme
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() ||
      '#A855F7';
    const secondary =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-secondary').trim() ||
      '#38BDF8';

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#07070d';
    ctx.fillRect(0, 0, w, h);

    // Subtle studio grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Animated NLE waveform + speed-graph spline driven by currentTime
    const phase = currentTime * 1.4;
    ctx.beginPath();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    for (let x = 36; x <= w - 36; x += 6) {
      const norm = (x - 36) / (w - 72);
      const y =
        h * 0.5 +
        Math.sin(norm * 8 + phase) * 34 +
        Math.cos(norm * 3 - phase * 0.6) * 20;
      if (x === 36) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary curve
    ctx.beginPath();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.6;
    for (let x = 36; x <= w - 36; x += 8) {
      const norm = (x - 36) / (w - 72);
      const y = h * 0.52 + Math.cos(norm * 6 - phase * 0.8) * 28;
      if (x === 36) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Playhead needle indicator across timeline
    const ratio = lesson.durationSec > 0 ? currentTime / lesson.durationSec : 0;
    const headX = 36 + ratio * (w - 72);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(headX, 34);
    ctx.lineTo(headX, h - 34);
    ctx.stroke();
  }, [currentTime, lesson.durationSec]);

  const activeCaption = useMemo(() => {
    if (!captionsOn) return null;
    return (
      lesson.captions.find(
        (cue) => currentTime >= cue.startSec && currentTime < cue.endSec
      )?.text ?? null
    );
  }, [captionsOn, currentTime, lesson.captions]);

  const handleTogglePlay = () => {
    if (playbackError) return;
    const nextPlaying = !playing;
    setPlaying(nextPlaying);
    if (!nextPlaying) {
      onSaveProgress(timeRef.current);
    }
  };

  const handleSkip = (deltaSec: number) => {
    const next = Math.max(0, Math.min(lesson.durationSec, timeRef.current + deltaSec));
    timeRef.current = next;
    setCurrentTime(next);
    onSaveProgress(next);
  };

  const handleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const watermarkPositions = [
    'top-4 right-4',
    'bottom-20 right-4',
    'bottom-20 left-4',
    'top-4 left-4',
  ];

  if (lesson.lessonType === 'assignment') {
    return (
      <div className="glass-panel-strong flex aspect-video w-full flex-col items-center justify-center rounded-card p-8 text-center">
        <FileCode2 className="h-12 w-12 text-accent" aria-hidden="true" />
        <span className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {lesson.chapterLabel} // PRACTICAL BRIEF
        </span>
        <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          {lesson.title}
        </h2>
        <p className="mt-3 max-w-xl text-sm text-inkMuted">{lesson.description}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ActionButton to="/assignments" showArrow>
            Open Assignment Submission
          </ActionButton>
          <ActionButton variant="outline" onClick={onCompleteLesson}>
            Mark Brief Reviewed
          </ActionButton>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="glass-panel-strong relative overflow-hidden rounded-card bg-black"
    >
      {/* 16:9 Stage */}
      <div className="relative aspect-video w-full bg-black">
        {!liveReadyToView ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-8 text-center">
            <Radio className="h-10 w-10 text-accent" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                LIVE COHORT SESSION RECORDING
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-ink">
                {lesson.title}
              </h3>
              <p className="mt-1 text-sm text-inkMuted">Live class ended · Recording ready</p>
            </div>
            <ActionButton
              onClick={() => {
                setLiveReadyToView(true);
                setPlaying(true);
              }}
              icon={<Play className="h-4 w-4" aria-hidden="true" />}
            >
              View recording
            </ActionButton>
          </div>
        ) : playbackError ? (
          <div
            role="alert"
            className="flex h-full w-full flex-col items-center justify-center gap-4 p-8 text-center"
          >
            <AlertTriangle className="h-10 w-10 text-rose-400" aria-hidden="true" />
            <div>
              <h3 className="font-heading text-lg font-bold text-ink">
                Stream Playback Interrupted
              </h3>
              <p className="mt-1 text-sm text-inkMuted">{playbackError}</p>
            </div>
            <ActionButton
              size="sm"
              onClick={() => {
                setPlaybackError(null);
                setPlaying(true);
              }}
            >
              Retry Signed Playback
            </ActionButton>
          </div>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              onClick={handleTogglePlay}
              className="h-full w-full cursor-pointer object-cover"
            />

            {/* Top-left Stream Security & Lesson Tag */}
            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
              <span
                className="rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
                style={{
                  backgroundColor: 'rgba(5,5,8,0.78)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {lesson.chapterLabel} · {quality} · {speed}x
              </span>
              {initialTimeSec > 0 && currentTime === initialTimeSec && !playing && (
                <span className="rounded-md bg-accent px-2.5 py-1 font-mono text-[10px] font-bold text-accentFg">
                  RESUME FROM {formatTimecode(initialTimeSec)}
                </span>
              )}
            </div>

            {/* Dynamic Floating Anti-Piracy Watermark (matches reference 01:27) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute ${watermarkPositions[watermarkSlot]} rounded px-2.5 py-1 font-mono text-[10px] text-white/45 transition-all duration-700`}
              style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}
            >
              {playbackSession.watermarkIdentity}
            </div>

            {/* Center Play/Skip Overlay when Paused */}
            {!playing && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-6 bg-black/25">
                <button
                  type="button"
                  onClick={() => handleSkip(-10)}
                  aria-label="Rewind 10 seconds"
                  className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white transition-transform hover:scale-105"
                  style={{ border: '1px solid rgba(255,255,255,0.2)' }}
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="Play lesson"
                  className="pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accentFg shadow-[0_0_32px_var(--glow-primary)] transition-transform hover:scale-105"
                >
                  <Play className="ml-0.5 h-7 w-7 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSkip(10)}
                  aria-label="Forward 10 seconds"
                  className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white transition-transform hover:scale-105"
                  style={{ border: '1px solid rgba(255,255,255,0.2)' }}
                >
                  <RotateCw className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Live Synced Captions Overlay */}
            {activeCaption && (
              <div className="pointer-events-none absolute inset-x-4 bottom-20 flex justify-center">
                <p
                  role="region"
                  aria-label="Lesson captions"
                  className="max-w-2xl rounded-lg px-4 py-2 text-center text-xs text-white sm:text-sm"
                  style={{ backgroundColor: 'rgba(5,5,8,0.85)' }}
                >
                  {activeCaption}
                </p>
              </div>
            )}
          </>
        )}

        {/* Custom Bottom Control Bar */}
        <div
          className="absolute inset-x-0 bottom-0 z-20 px-4 pb-3 pt-6"
          style={{
            background: 'linear-gradient(to top, rgba(5,5,8,0.96) 55%, transparent 100%)',
          }}
        >
          {/* Interactive Scrub Slider */}
          <input
            type="range"
            aria-label="Seek video timeline"
            min={0}
            max={lesson.durationSec}
            value={Math.floor(currentTime)}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentTime(val);
              onTimeUpdate(val);
              onSaveProgress(val);
            }}
            className="mb-2 h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-white">
            {/* Left Transport Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={playing ? 'Pause lesson' : 'Play lesson'}
                className="rounded-md p-1.5 hover:bg-white/10"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => handleSkip(-10)}
                aria-label="Rewind 10s"
                className="hidden rounded-md p-1.5 text-xs font-mono hover:bg-white/10 sm:inline-flex"
              >
                -10s
              </button>

              <button
                type="button"
                onClick={() => handleSkip(10)}
                aria-label="Forward 10s"
                className="hidden rounded-md p-1.5 text-xs font-mono hover:bg-white/10 sm:inline-flex"
              >
                +10s
              </button>

              {/* Volume Control */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute volume' : 'Mute volume'}
                  className="rounded-md p-1.5 hover:bg-white/10"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  aria-label="Volume level"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value));
                    setMuted(false);
                  }}
                  className="hidden w-16 cursor-pointer accent-[var(--accent-primary)] md:block"
                />
              </div>

              <span className="font-mono text-[11px] text-white/80">
                {formatTimecode(currentTime)} / {formatTimecode(lesson.durationSec)}
              </span>
            </div>

            {/* Right Quality / Speed / Captions / PiP / Fullscreen */}
            <div className="relative flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setCaptionsOn((c) => !c)}
                aria-pressed={captionsOn}
                aria-label="Toggle captions"
                className={`rounded-md p-1.5 ${
                  captionsOn ? 'text-accent' : 'text-white/70 hover:text-white'
                }`}
              >
                <Captions className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen((o) => !o)}
                aria-expanded={settingsOpen}
                aria-label="Playback speed and quality settings"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] hover:bg-white/10"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>{speed}x</span>
              </button>

              <button
                type="button"
                onClick={() => setPipNotice((p) => !p)}
                aria-label="Toggle Picture in Picture"
                className="hidden rounded-md p-1.5 hover:bg-white/10 sm:inline-flex"
              >
                <PictureInPicture2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="rounded-md p-1.5 hover:bg-white/10"
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4" />
                ) : (
                  <Maximize className="h-4 w-4" />
                )}
              </button>

              {settingsOpen && (
                <div
                  className="glass-panel-strong absolute bottom-10 right-0 z-30 w-56 space-y-3 rounded-xl p-3 text-xs"
                  role="dialog"
                  aria-label="Player quality and speed settings"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase text-inkSubtle">Playback Speed</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {SPEEDS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSpeed(s)}
                          className={`rounded px-2 py-1 font-mono ${
                            speed === s ? 'bg-accent font-bold text-accentFg' : 'bg-canvas text-ink'
                          }`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase text-inkSubtle">Stream Quality</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {playbackSession.qualities.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setQuality(q)}
                          className={`rounded px-2 py-1 font-mono ${
                            quality === q ? 'bg-accent font-bold text-accentFg' : 'bg-canvas text-ink'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setPlaying(false);
                      setPlaybackError('Simulated CDN token expiry or stream disruption.');
                    }}
                    className="w-full rounded border border-rose-500/40 px-2 py-1 font-mono text-[10px] text-rose-300 hover:bg-rose-500/10"
                  >
                    Test Playback Error Fallback
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {pipNotice && (
        <div
          role="status"
          className="flex items-center justify-between px-4 py-2 font-mono text-[11px] text-accent"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span>Picture-in-Picture activates automatically on HLS signed video streams (Phase 9).</span>
          <button type="button" onClick={() => setPipNotice(false)} className="underline">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
