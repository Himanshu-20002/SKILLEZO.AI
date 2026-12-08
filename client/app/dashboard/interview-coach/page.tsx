'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  Bot,
  Plus,
  Play,
  Clock,
  Layers,
  BarChart3,
  Loader2,
  Calendar,
  Video,
  ExternalLink,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  InterviewSession,
} from '@/types/interview-coach';
import {
  liveInterviewService,
  LiveInterviewItem,
} from '@/services/live-interview.service';
import { InterviewSetupWizard } from '@/components/dashboard/interview-coach/InterviewSetupWizard';
import { InterviewArenaIntroGuide } from '@/components/dashboard/interview-coach/InterviewArenaIntroGuide';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { toast } from 'sonner';

export default function InterviewCoachPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);

  // Live 1-on-1 Interview State
  const [liveInterviews, setLiveInterviews] = useState<LiveInterviewItem[]>([]);
  const [liveLoading, setLiveLoading] = useState<boolean>(true);
  const [liveModalOpen, setLiveModalOpen] = useState<boolean>(false);
  const [liveSubmitting, setLiveSubmitting] = useState<boolean>(false);
  const [liveForm, setLiveForm] = useState({
    targetRole: '',
    experienceLevel: 'Fresher / Entry-Level',
    preferredDate: '',
    preferredTimeSlot: '15:00 - 16:00 IST',
    notes: '',
  });

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        data: {
          data: InterviewSession[];
          total: number;
        };
      }>('/api/interviews/sessions');

      if (res?.data?.data) {
        setSessions(res.data.data);
      }
    } catch (err: any) {
      console.warn('Failed to fetch interview sessions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLiveInterviews = useCallback(async () => {
    setLiveLoading(true);
    try {
      const items = await liveInterviewService.getMyRequests();
      setLiveInterviews(items);
    } catch (err: any) {
      console.warn('Failed to fetch live interviews:', err);
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
    fetchLiveInterviews();
  }, [fetchSessions, fetchLiveInterviews]);

  const handleScheduleLiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveForm.targetRole.trim() || !liveForm.preferredDate) {
      toast.error('Please enter your target role and preferred date.');
      return;
    }
    setLiveSubmitting(true);
    try {
      const created = await liveInterviewService.createRequest({
        targetRole: liveForm.targetRole.trim(),
        experienceLevel: liveForm.experienceLevel,
        preferredDate: liveForm.preferredDate,
        preferredTimeSlot: liveForm.preferredTimeSlot,
        notes: liveForm.notes.trim() || undefined,
      });
      setLiveInterviews((prev) => [created, ...prev]);
      setLiveModalOpen(false);
      setLiveForm({
        targetRole: '',
        experienceLevel: 'Fresher / Entry-Level',
        preferredDate: '',
        preferredTimeSlot: '15:00 - 16:00 IST',
        notes: '',
      });
      toast.success('Live 1-on-1 Interview Requested!', {
        description: 'Admin has been notified and will share your meeting link shortly.',
      });
    } catch (err: any) {
      toast.error(err?.message || 'Failed to schedule live interview.');
    } finally {
      setLiveSubmitting(false);
    }
  };

  const handleCancelLiveInterview = async (id: string) => {
    try {
      const updated = await liveInterviewService.cancelRequest(id);
      setLiveInterviews((prev) => prev.map((item) => (item._id === id ? updated : item)));
      toast.success('Live interview request cancelled.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to cancel request.');
    }
  };

  const handleWizardSuccess = (newSession: InterviewSession) => {
    setSessions((prev) => [newSession, ...prev]);
    setIsWizardOpen(false);
    toast.success('Interview Session Ready!', {
      description: 'Entering live interview arena now...',
    });
    router.push(`/dashboard/interview-coach/session/${newSession._id}`);
  };

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
        {/* ── Top Hero Banner ─────────────────────────────────────────────────── */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F0FDFA] to-[#F5F3FF] dark:from-[#16215C] dark:via-[#152052] dark:to-[#1F1A58] text-slate-900 dark:text-white p-6 sm:p-8 border border-indigo-200/80 dark:border-indigo-400/25 shadow-lg shadow-indigo-500/10 dark:shadow-indigo-950/30">
          {/* Vibrant Ambient Accents */}
          <div className="absolute -top-12 -right-12 w-80 h-80 bg-[#3D5AFE]/15 dark:bg-[#3D5AFE]/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 left-1/3 w-72 h-72 bg-[#00D9C0]/20 dark:bg-[#00D9C0]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 dark:bg-white/10 backdrop-blur-md border border-indigo-200/80 dark:border-white/15 text-[#3D5AFE] dark:text-cyan-300 text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#00D9C0]" />
                <span>Interview Coach • Live 1-on-1 &amp; AI Simulations</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-slate-900 dark:text-white">
                Master Technical &amp; Behavioral Interviews with{' '}
                <span className="bg-gradient-to-r from-[#3D5AFE] via-indigo-600 to-teal-500 dark:from-cyan-300 dark:via-indigo-200 dark:to-white bg-clip-text text-transparent">
                  Live &amp; AI Coaching
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Book a live 1-on-1 session with an industry interviewer or practice on-demand with adaptive AI mock interviews for .NET, React, Python, Java, DevOps &amp; Cloud.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => setLiveModalOpen(true)}
                data-testid="btn-schedule-live-interview"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-teal-50 dark:bg-white/10 dark:hover:bg-white/20 border border-teal-300/90 dark:border-[#00D9C0]/40 text-teal-800 dark:text-white font-bold text-xs sm:text-sm shadow-sm backdrop-blur-md transition-all cursor-pointer active:scale-95"
              >
                <Calendar className="w-4 h-4 text-teal-600 dark:text-[#00D9C0]" />
                <span>Schedule Live 1-on-1</span>
              </button>

              <button
                onClick={() => setIsWizardOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#3D5AFE] via-indigo-600 to-[#00D9C0] hover:opacity-95 text-white font-black text-xs sm:text-sm shadow-lg shadow-[#3D5AFE]/25 transition-all cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 text-cyan-100" />
                <span>Start AI Mock Interview</span>
              </button>
            </div>
          </div>

          {/* Quick Stat Pill Cards */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-indigo-200/60 dark:border-white/10">
            <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-white/10 backdrop-blur-sm border border-indigo-100 dark:border-white/15 shadow-xs">
              <div className="text-xs text-slate-500 dark:text-slate-300 font-medium">Practiced Sessions</div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {sessions.length}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-white/10 backdrop-blur-sm border border-teal-100 dark:border-white/15 shadow-xs">
              <div className="text-xs text-slate-500 dark:text-slate-300 font-medium">Target Roles</div>
              <div className="text-xl sm:text-2xl font-black text-teal-600 dark:text-cyan-300 mt-1">
                10+ Tracks
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-white/10 backdrop-blur-sm border border-emerald-100 dark:border-white/15 shadow-xs">
              <div className="text-xs text-slate-500 dark:text-slate-300 font-medium">Evaluation Model</div>
              <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                Gemini AI
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-white/10 backdrop-blur-sm border border-indigo-100 dark:border-white/15 shadow-xs">
              <div className="text-xs text-slate-500 dark:text-slate-300 font-medium">Format Modes</div>
              <div className="text-xl sm:text-2xl font-black text-[#3D5AFE] dark:text-indigo-300 mt-1">
                Live, Text &amp; Voice
              </div>
            </div>
          </div>
        </div>

        {/* ── Live 1-on-1 Interviews (Real Interviewer) ───────────────────────── */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Video className="w-5 h-5 text-[#00D9C0]" />
                <span>Live 1-on-1 Interviews</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-[#00D9C0] border border-teal-200/60 dark:border-teal-800/60">
                  {liveInterviews.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Book a real 1-on-1 session with an industry interviewer. Admin confirms your slot and shares the meeting link here.
              </p>
            </div>

            <button
              onClick={() => setLiveModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3D5AFE] dark:text-[#00D9C0] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Live Interview</span>
            </button>
          </div>

          {liveLoading ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#00D9C0]" />
              <span>Loading live interview requests...</span>
            </div>
          ) : liveInterviews.length === 0 ? (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  No Live 1-on-1 interviews scheduled yet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Request a live session with a human interviewer for realistic technical &amp; HR practice.
                </p>
              </div>
              <button
                onClick={() => setLiveModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Schedule Live Interview</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveInterviews.map((item) => (
                <div
                  key={item._id}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.experienceLevel}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          item.status === 'SCHEDULED'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                            : item.status === 'PENDING'
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                            : item.status === 'COMPLETED'
                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {item.status === 'PENDING' ? 'PENDING CONFIRMATION' : item.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {item.targetRole}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.scheduledAt
                          ? `Confirmed: ${new Date(item.scheduledAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}`
                          : `Preferred: ${item.preferredDate} • ${item.preferredTimeSlot}`}
                      </p>
                      {item.interviewerName && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          Interviewer: <strong>{item.interviewerName}</strong>
                        </p>
                      )}
                      {item.adminNotes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          Note: {item.adminNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    {item.status === 'SCHEDULED' && item.meetingLink ? (
                      <a
                        href={item.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3D5AFE] to-[#00D9C0] hover:opacity-95 text-white text-xs font-bold shadow-xs transition-all"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Live Interview</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="flex-1 text-[11px] text-slate-400 font-medium">
                        {item.status === 'PENDING'
                          ? 'Waiting for Admin confirmation'
                          : item.status === 'COMPLETED'
                          ? 'Session completed'
                          : 'Request cancelled'}
                      </span>
                    )}

                    {(item.status === 'PENDING' || item.status === 'SCHEDULED') && (
                      <button
                        type="button"
                        onClick={() => handleCancelLiveInterview(item._id)}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Sessions History & Itinerary ────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Your Interview Sessions</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {sessions.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Practice role-specific mock interviews and track readiness across each target position.
              </p>
            </div>

            {sessions.length > 0 && (
              <button
                onClick={() => setIsWizardOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3D5AFE] dark:text-cyan-300 hover:underline self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Another Session</span>
              </button>
            )}
          </div>

          {/* Loading Spinner */}
          {loading ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#3D5AFE] animate-spin" />
              <p className="text-xs text-slate-500">Loading interview sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            /* Empty State */
            <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-[#3D5AFE] flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40">
                <Bot className="w-8 h-8 text-[#3D5AFE]" />
              </div>

              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  No interview sessions created yet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Launch your first mock interview to generate role-specific questions and practice under realistic industry hiring conditions.
                </p>
              </div>

              <button
                onClick={() => setIsWizardOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#3D5AFE] hover:bg-[#304FFE] text-white font-bold text-xs shadow-md shadow-[#3D5AFE]/20 transition-all cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Configure Your First Session</span>
              </button>
            </div>
          ) : (
            /* Sessions Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((sess) => (
                <div
                  key={sess._id}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-indigo-200 dark:hover:border-indigo-900/60 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#3D5AFE] dark:text-cyan-300 border border-indigo-200/50 dark:border-indigo-800/50 uppercase tracking-wider">
                        {sess.interviewType}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          sess.status === 'completed'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200'
                            : sess.status === 'in_progress'
                            ? 'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-300 border-cyan-200 animate-pulse'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200'
                        }`}
                      >
                        {sess.status.toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {sess.role}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">
                        {sess.experienceLevel} Tier • {sess.difficulty} Difficulty
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {sess.durationMinutes} mins
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                        {sess.totalQuestions} Questions
                      </span>
                    </div>
                  </div>

                  {/* Clean Direct Action CTA without question spoiling */}
                  <div className="pt-2">
                    {sess.status === 'completed' ? (
                      <Link
                        href={`/dashboard/interview-coach/report/${sess._id}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold border border-slate-200/80 dark:border-slate-700/80 transition-all cursor-pointer shadow-xs"
                      >
                        <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                        <span>View Readiness Report</span>
                      </Link>
                    ) : sess.status === 'in_progress' ? (
                      <Link
                        href={`/dashboard/interview-coach/session/${sess._id}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Resume Interview</span>
                      </Link>
                    ) : (
                      <Link
                        href={`/dashboard/interview-coach/session/${sess._id}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3D5AFE] via-indigo-600 to-[#00D9C0] hover:opacity-95 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Interview</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Setup Wizard Modal ────────────────────────────────────────────── */}
        <InterviewSetupWizard
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onSuccess={handleWizardSuccess}
        />

        {/* ── Schedule Live 1-on-1 Interview Modal ─────────────────────────── */}
        {liveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#00D9C0]/15 text-[#00D9C0] flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Schedule Live 1-on-1 Interview
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Admin will confirm your slot &amp; send the meeting link
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLiveModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleScheduleLiveSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Role *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Developer, .NET, React"
                    value={liveForm.targetRole}
                    onChange={(e) => setLiveForm({ ...liveForm, targetRole: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#3D5AFE]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Experience Level
                  </label>
                  <select
                    value={liveForm.experienceLevel}
                    onChange={(e) => setLiveForm({ ...liveForm, experienceLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#3D5AFE]"
                  >
                    <option value="Fresher / Entry-Level">Fresher / Entry-Level</option>
                    <option value="Junior (1-3 Years)">Junior (1-3 Years)</option>
                    <option value="Mid-Level (3-5 Years)">Mid-Level (3-5 Years)</option>
                    <option value="Senior (5+ Years)">Senior (5+ Years)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={liveForm.preferredDate}
                      onChange={(e) => setLiveForm({ ...liveForm, preferredDate: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#3D5AFE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Time Slot (IST)
                    </label>
                    <select
                      value={liveForm.preferredTimeSlot}
                      onChange={(e) => setLiveForm({ ...liveForm, preferredTimeSlot: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#3D5AFE]"
                    >
                      <option value="10:00 - 11:00 IST">10:00 - 11:00 IST</option>
                      <option value="12:00 - 13:00 IST">12:00 - 13:00 IST</option>
                      <option value="15:00 - 16:00 IST">15:00 - 16:00 IST</option>
                      <option value="17:00 - 18:00 IST">17:00 - 18:00 IST</option>
                      <option value="19:00 - 20:00 IST">19:00 - 20:00 IST</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Focus Topics / Notes <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="e.g. DSA, System Design, React hooks, or HR behavioral round"
                    value={liveForm.notes}
                    onChange={(e) => setLiveForm({ ...liveForm, notes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#3D5AFE]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setLiveModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={liveSubmitting}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#3D5AFE] to-[#00D9C0] text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {liveSubmitting ? 'Submitting...' : 'Request Live Interview'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── First-Time User Experience (FTUX) Arena Orientation Guide ───────── */}
        <InterviewArenaIntroGuide />
      </div>
    </DashboardLayout>
  );
}
