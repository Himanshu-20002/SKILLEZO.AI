'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Square, RotateCcw, Sparkles, Mic, Activity } from 'lucide-react';

export type AIStageStatus = 'speaking' | 'listening' | 'analyzing' | 'idle';

export interface AIInterviewAvatarStageProps {
  status?: AIStageStatus;
  isSpeaking?: boolean;
  onReplayQuestion?: () => void;
  onStopAudio?: () => void;
  interviewerName?: string;
  interviewerTitle?: string;
  roleTitle?: string;
  avatarImageSrc?: string;
  speakingVideoSrc?: string;
  idleVideoSrc?: string;
  className?: string;
}

export const AIInterviewAvatarStage: React.FC<AIInterviewAvatarStageProps> = ({
  status = 'idle',
  isSpeaking = false,
  onReplayQuestion,
  onStopAudio,
  interviewerName = 'SKILLEZO AI Interviewer',
  interviewerTitle = 'Senior Technical Evaluator',
  roleTitle,
  avatarImageSrc = '/images/ai-interviewer-avatar.jpg',
  speakingVideoSrc = '/videos/interviewer-speaking.mp4',
  idleVideoSrc = '/videos/interviewer-idle.mp4',
  className = '',
}) => {
  const currentStatus: AIStageStatus = isSpeaking ? 'speaking' : status;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  const activeVideoSrc = currentStatus === 'speaking' ? speakingVideoSrc : idleVideoSrc;

  useEffect(() => {
    setVideoUnavailable(false);
  }, [activeVideoSrc]);

  useEffect(() => {
    if (!videoRef.current || videoUnavailable) return;
    const playPromise = videoRef.current.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay promise rejections in headless/test environments
      });
    }
  }, [currentStatus, activeVideoSrc, videoUnavailable]);

  return (
    <div className={`relative h-full min-h-[280px] flex-1 w-full overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-900 text-white shadow-md flex flex-col justify-between ${className}`}>
      {/* Background Ambient Glow */}
      <div
        className={`pointer-events-none absolute -top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl transition-all duration-700 ${
          currentStatus === 'speaking'
            ? 'bg-blue-500/30'
            : currentStatus === 'listening'
            ? 'bg-emerald-500/25'
            : currentStatus === 'analyzing'
            ? 'bg-purple-500/30'
            : 'bg-indigo-500/15'
        }`}
      />

      {/* Header Bar (h-11 for exact symmetry) */}
      <div className="relative z-10 flex h-11 items-center justify-between border-b border-slate-800/80 bg-slate-900/60 px-4">
        <div className="flex items-center gap-2">
          <img
            src={avatarImageSrc}
            alt={interviewerName}
            className="h-6 w-6 rounded-full object-cover ring-1 ring-white/25 shadow-xs"
          />
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-xs font-semibold tracking-tight text-white truncate">{interviewerName}</h3>
            <span className="hidden sm:inline text-[11px] text-slate-400">• {roleTitle || interviewerTitle}</span>
          </div>
        </div>

        {/* Live Status Badge */}
        <div>
          {currentStatus === 'speaking' && (
            <span
              data-testid="status-speaking"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-300 shadow-xs"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-500" />
              </span>
              Speaking question...
            </span>
          )}

          {currentStatus === 'listening' && (
            <span
              data-testid="status-listening"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 shadow-xs"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Listening to you...
            </span>
          )}

          {currentStatus === 'analyzing' && (
            <span
              data-testid="status-analyzing"
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-medium text-purple-300 shadow-xs"
            >
              <Sparkles className="h-3 w-3 animate-spin text-purple-400" />
              Analyzing response...
            </span>
          )}

          {currentStatus === 'idle' && (
            <span
              data-testid="status-idle"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
            >
              <Activity className="h-3 w-3 text-slate-400" />
              Ready
            </span>
          )}
        </div>
      </div>

      {/* Main Avatar Stage & Waveform (flex-1 for exact symmetry) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center p-3">
        {/* Animated Circular Interviewer Frame */}
        <div className="relative flex items-center justify-center">
          {/* Thick Circular Voice Waves on Speaking */}
          {currentStatus === 'speaking' && (
            <>
              <div
                style={{ animation: 'aiWaveRipple 2.1s cubic-bezier(0.2, 0.7, 0.3, 1) infinite 0s' }}
                className="pointer-events-none absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border-[3.5px] border-cyan-400/75 shadow-[0_0_24px_rgba(34,211,238,0.35)]"
              />
              <div
                style={{ animation: 'aiWaveRipple 2.1s cubic-bezier(0.2, 0.7, 0.3, 1) infinite 0.7s' }}
                className="pointer-events-none absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border-[3px] border-blue-400/70 shadow-[0_0_20px_rgba(96,165,250,0.3)]"
              />
              <div
                style={{ animation: 'aiWaveRipple 2.1s cubic-bezier(0.2, 0.7, 0.3, 1) infinite 1.4s' }}
                className="pointer-events-none absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border-[2.5px] border-indigo-400/60"
              />
            </>
          )}

          {/* Outer Listening Ripple */}
          {currentStatus === 'listening' && (
            <>
              <div className="pointer-events-none absolute h-40 w-40 sm:h-44 sm:w-44 animate-pulse rounded-full border border-emerald-400/40 duration-700" />
              <div className="pointer-events-none absolute h-48 w-48 rounded-full border border-emerald-500/15" />
            </>
          )}

          {/* Outer Analyzing Ripple */}
          {currentStatus === 'analyzing' && (
            <div className="pointer-events-none absolute h-40 w-40 sm:h-44 sm:w-44 animate-pulse rounded-full border border-purple-400/40" />
          )}

          {/* Core Circular Video / Portrait Frame */}
          <div
            className={`relative h-32 w-32 sm:h-36 sm:w-36 overflow-hidden rounded-full bg-slate-800 shadow-2xl transition-all duration-500 ${
              currentStatus === 'speaking'
                ? 'ring-4 ring-cyan-400/60 shadow-blue-500/40 scale-[1.02]'
                : currentStatus === 'listening'
                ? 'ring-4 ring-emerald-400/60 shadow-emerald-500/30'
                : currentStatus === 'analyzing'
                ? 'ring-4 ring-purple-400/60 shadow-purple-500/30'
                : 'ring-2 ring-white/15 shadow-slate-950/60'
            }`}
          >
            {/* Base Photorealistic Portrait with Lifelike Motion (always renders cleanly) */}
            <img
              src={avatarImageSrc}
              alt={interviewerName}
              style={{
                animation:
                  currentStatus === 'speaking'
                    ? 'aiAvatarSpeak 2.2s ease-in-out infinite'
                    : 'aiAvatarBreathe 4.5s ease-in-out infinite',
              }}
              className="h-full w-full object-cover object-top will-change-transform"
            />

            {/* Optional Talking-Head Video Layer (auto-activates when .mp4 exists) */}
            {activeVideoSrc && !videoUnavailable && (
              <video
                ref={videoRef}
                key={activeVideoSrc}
                src={activeVideoSrc}
                poster={avatarImageSrc}
                autoPlay
                loop
                muted
                playsInline
                onError={() => setVideoUnavailable(true)}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            )}

            {/* Subtle Studio Vignette */}
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15" />
          </div>

          {/* Corner Status Pill Badge */}
          {currentStatus === 'listening' && (
            <div className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg ring-2 ring-slate-900">
              <Mic className="h-3.5 w-3.5 animate-pulse" />
            </div>
          )}
          {currentStatus === 'analyzing' && (
            <div className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-white shadow-lg ring-2 ring-slate-900">
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Audio Playback Controls Footer (h-12 for exact symmetry) */}
      <div className="relative z-10 flex h-12 items-center justify-between border-t border-slate-800/80 bg-slate-900/90 px-4">
        <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
          {currentStatus === 'speaking'
            ? 'Interviewer audio is playing...'
            : currentStatus === 'listening'
            ? 'Listening to candidate...'
            : 'AI Voice ready'}
        </p>

        <div className="flex items-center gap-2">
          {isSpeaking && onStopAudio && (
            <button
              type="button"
              onClick={onStopAudio}
              data-testid="btn-stop-audio"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 active:scale-95"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop
            </button>
          )}

          {onReplayQuestion && (
            <button
              type="button"
              onClick={onReplayQuestion}
              data-testid="btn-replay-audio"
              disabled={currentStatus === 'analyzing'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-200 shadow-xs transition-all hover:border-slate-600 hover:bg-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 active:scale-95"
            >
              <RotateCcw className="h-3 w-3" />
              Replay Question
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes aiAvatarBreathe {
          0%, 100% {
            transform: scale(1) translateY(0px);
          }
          50% {
            transform: scale(1.022) translateY(-1.5px);
          }
        }
        @keyframes aiAvatarSpeak {
          0%, 100% {
            transform: scale(1.025) translateY(0px) rotate(0deg);
          }
          25% {
            transform: scale(1.045) translateY(-1.5px) rotate(-0.6deg);
          }
          50% {
            transform: scale(1.03) translateY(-0.5px) rotate(0.4deg);
          }
          75% {
            transform: scale(1.05) translateY(-2px) rotate(0.6deg);
          }
        }
        @keyframes aiWaveRipple {
          0% {
            transform: scale(0.96);
            opacity: 0.9;
          }
          100% {
            transform: scale(1.52);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
