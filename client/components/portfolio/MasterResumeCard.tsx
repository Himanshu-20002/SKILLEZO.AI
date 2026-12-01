'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Star,
  RefreshCw,
  ArrowUpRight,
  Calendar,
  ShieldCheck,
  Download,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ResumePortfolioItem } from '@/types/resume';
import { resumeService } from '@/services/resume.service';

interface MasterResumeCardProps {
  master: ResumePortfolioItem;
  onSync: () => void;
  syncing: boolean;
  isActive?: boolean;
  onSelect?: () => void;
  onOpenEditor?: (resumeId?: string) => void;
}

export const MasterResumeCard: React.FC<MasterResumeCardProps> = ({
  master,
  onSync,
  syncing,
  isActive,
  onSelect,
  onOpenEditor,
}) => {
  const [downloadingOriginal, setDownloadingOriginal] = useState(false);

  const handleDownloadOriginal = async () => {
    if (downloadingOriginal) return;
    setDownloadingOriginal(true);
    try {
      const blob = await resumeService.getResumeBlob(master.id, false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const baseName = (master.displayName || 'original-resume').replace(/\.pdf$/i, '');
      a.href = url;
      a.download = `${baseName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Original uploaded resume downloaded.');
    } catch {
      toast.error('Original uploaded PDF is not available for this resume.');
    } finally {
      setDownloadingOriginal(false);
    }
  };

  const formattedDate = master.updatedAt
    ? new Date(master.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border transition-all p-5 overflow-hidden ${
        isActive
          ? 'border-orange-500 ring-2 ring-orange-500/20 bg-gradient-to-br from-amber-50/95 via-orange-50/40 to-white dark:from-[#25180f] dark:via-[#1c140d] dark:to-slate-900 shadow-md'
          : 'border-amber-200/90 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/60 via-orange-50/20 to-white dark:from-[#1e130b]/80 dark:via-[#160f0a]/60 dark:to-slate-900 hover:border-orange-400 dark:hover:border-orange-600 hover:shadow-md'
      }`}
    >
      <div>
        {/* Top: Badges & Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Distinct Master Resume Orange Badge */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow-xs">
              <Star className="w-3 h-3 fill-current" />
              <span>Master Resume</span>
            </span>

            {/* Active in Studio Indicator */}
            {isActive && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Active in Studio
              </span>
            )}

          </div>

          {/* Top-Right Actions: Download Original & Sync */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDownloadOriginal}
              disabled={downloadingOriginal}
              data-testid="btn-download-original-resume"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800/80 transition-colors disabled:opacity-50 cursor-pointer"
              title="Download original uploaded resume file"
              aria-label="Download original uploaded resume"
            >
              {downloadingOriginal ? (
                <Loader2 className="w-3 h-3 animate-spin text-orange-500" />
              ) : (
                <Download className="w-3 h-3 text-orange-500" />
              )}
              <span className="hidden sm:inline">Original</span>
            </button>

            <button
              onClick={onSync}
              disabled={syncing}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800/80 transition-colors disabled:opacity-50 cursor-pointer"
              title="Sync with Career Profile facts"
              aria-label="Synchronize Master Resume with Profile"
            >
              <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin text-orange-600' : 'text-orange-500'}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3 line-clamp-1 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
          {master.displayName || 'Master Resume'}
        </h3>

        {/* Description / Baseline facts */}
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          Your primary, comprehensive resume. All job-tailored versions are built and customized from this profile.
        </p>

        {/* Meta info */}
        <div className="mt-3 flex items-center gap-2 text-[11px] text-amber-800/80 dark:text-amber-400/80 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          <span>Primary Master Resume</span>
          {master.sourceProfileVersion && (
            <span className="text-slate-400 dark:text-slate-500">• v{master.sourceProfileVersion}</span>
          )}
        </div>
      </div>

      {/* Bottom: Date and Open in Studio CTA */}
      <div className="mt-5 pt-3 border-t border-amber-200/60 dark:border-amber-900/40 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
          <Calendar className="w-3 h-3 text-orange-400" />
          {formattedDate}
        </span>

        {isActive ? (
          <button
            onClick={() => onOpenEditor?.(master.id)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <span>Edit in Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            {onSelect && (
              <button
                onClick={onSelect}
                className="text-[11px] font-medium text-amber-800/80 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-200 px-2 py-1 rounded-lg hover:bg-amber-100/50 dark:hover:bg-amber-900/40 transition cursor-pointer"
                title="Select master to view ATS diagnostics"
              >
                Select
              </button>
            )}
            <button
              onClick={() => onOpenEditor?.(master.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-all cursor-pointer active:scale-95"
              title="Open and edit Master Resume in Visual Editor"
            >
              <span>Edit in Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
