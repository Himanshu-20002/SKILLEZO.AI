'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Video,
  Calendar,
  Search,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import {
  adminService,
  AdminLiveInterviewItem,
} from '@/services/admin.service';
import { toast } from 'sonner';

export const AdminLiveInterviewsPanel: React.FC = () => {
  const [items, setItems] = useState<AdminLiveInterviewItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Schedule Modal State
  const [selected, setSelected] = useState<AdminLiveInterviewItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    scheduledAt: '',
    interviewerName: '',
    meetingLink: '',
    adminNotes: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getLiveInterviews({
        status: statusFilter || undefined,
        search: search || undefined,
        limit: 50,
      });
      setItems(res.interviews || []);
      setPendingCount(res.pendingCount || 0);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load live interview requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openScheduleModal = (item: AdminLiveInterviewItem) => {
    setSelected(item);
    const defaultDate = item.scheduledAt
      ? new Date(item.scheduledAt).toISOString().slice(0, 16)
      : item.preferredDate
      ? `${item.preferredDate}T15:00`
      : '';
    setForm({
      scheduledAt: defaultDate,
      interviewerName: item.interviewerName || '',
      meetingLink: item.meetingLink || '',
      adminNotes: item.adminNotes || '',
    });
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminService.scheduleLiveInterview(selected._id, {
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        interviewerName: form.interviewerName.trim(),
        meetingLink: form.meetingLink.trim(),
        adminNotes: form.adminNotes.trim() || undefined,
      });
      toast.success(`Scheduled live interview for ${selected.candidateName}`);
      setSelected(null);
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to schedule live interview');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: 'COMPLETED' | 'CANCELLED'
  ) => {
    try {
      await adminService.updateLiveInterviewStatus(id, { status });
      toast.success(`Marked interview as ${status}`);
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#0B1130] p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate, role, interviewer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-[#3D5AFE]"
            />
          </div>
          {pendingCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/30 text-[11px] font-bold shrink-0">
              {pendingCount} Pending
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white dark:bg-[#0B1130] rounded-2xl border border-slate-200 dark:border-slate-800/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3 font-semibold">Candidate</th>
                <th className="px-5 py-3 font-semibold">Role &amp; Tier</th>
                <th className="px-5 py-3 font-semibold">Preferred / Confirmed Slot</th>
                <th className="px-5 py-3 font-semibold">Interviewer &amp; Link</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Loading live interview requests...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No live interview requests found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.candidateName}
                      </div>
                      <div className="text-[11px] text-slate-500">{item.candidateEmail}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.targetRole}
                      </div>
                      <div className="text-[11px] text-slate-500">{item.experienceLevel}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      {item.scheduledAt ? (
                        <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                          {new Date(item.scheduledAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      ) : (
                        <div className="text-slate-600 dark:text-slate-300">
                          {item.preferredDate} • {item.preferredTimeSlot}
                        </div>
                      )}
                      {item.notes && (
                        <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                          {item.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {item.interviewerName ? (
                        <div className="space-y-0.5">
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {item.interviewerName}
                          </div>
                          {item.meetingLink && (
                            <a
                              href={item.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#3D5AFE] dark:text-[#00D9C0] hover:underline"
                            >
                              <span>Meeting Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Not assigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          item.status === 'SCHEDULED'
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            : item.status === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                            : item.status === 'COMPLETED'
                            ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                            : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.status !== 'COMPLETED' && item.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            onClick={() => openScheduleModal(item)}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-[#3D5AFE]/30 text-[#3D5AFE] dark:text-[#6B82FF] hover:bg-[#3D5AFE]/10 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Calendar className="w-3 h-3" />
                            <span>{item.status === 'SCHEDULED' ? 'Edit Link' : 'Schedule'}</span>
                          </button>
                        )}
                        {item.status === 'SCHEDULED' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item._id, 'COMPLETED')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Complete</span>
                          </button>
                        )}
                        {(item.status === 'PENDING' || item.status === 'SCHEDULED') && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item._id, 'CANCELLED')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule & Send Link Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0B1130] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-white">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#00D9C0]/15 text-[#00D9C0] flex items-center justify-center">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Schedule Live Interview</h3>
                  <p className="text-[11px] text-slate-400">
                    {selected.candidateName} • {selected.targetRole}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Confirmed Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-[#3D5AFE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Interviewer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ananya Sharma (Senior Tech Lead)"
                  value={form.interviewerName}
                  onChange={(e) => setForm({ ...form, interviewerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#3D5AFE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Meeting Link (Google Meet / Zoom) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#3D5AFE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Notes for Candidate <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="e.g. Please join 5 minutes early with your resume ready."
                  value={form.adminNotes}
                  onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#3D5AFE]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#3D5AFE] to-[#00D9C0] text-xs font-semibold text-white shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Confirm & Notify Candidate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
