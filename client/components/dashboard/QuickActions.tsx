'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, Compass, Briefcase, Target, ArrowUpRight, Zap, Video } from 'lucide-react';
import { CardHeader } from '@/components/dashboard/common/CardHeader';
import { QuickAction } from '@/types/dashboard';

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'qa-1',
    label: 'Resume Studio',
    description: 'AI-tailored resumes, ATS scoring & live editor',
    href: '/dashboard/resume-studio',
    iconName: 'FileText',
    badge: 'AI Studio',
    variant: 'primary'
  },
  {
    id: 'qa-2',
    label: 'Career GPS',
    description: 'Step-by-step milestone & promotion navigator',
    href: '/dashboard/career-gps',
    iconName: 'Compass',
    badge: 'Active Path',
    variant: 'accent'
  },
  {
    id: 'qa-3',
    label: 'Smart Job Center',
    description: 'Verified high-match roles & 1-click apply',
    href: '/dashboard/job-center',
    iconName: 'Briefcase',
    badge: '14+ Openings',
    variant: 'outline'
  },
  {
    id: 'qa-4',
    label: 'Skill Gap Analysis',
    description: 'Identify missing skills for your target role',
    href: '/dashboard/skill-gap-analysis',
    iconName: 'Target',
    badge: 'Smart Audit',
    variant: 'outline'
  },
  {
    id: 'qa-5',
    label: 'Interview Coach',
    description: 'Live 1-on-1 interviews & AI mock rehearsals with instant readiness reports',
    href: '/dashboard/interview-coach',
    iconName: 'Video',
    badge: 'LIVE + AI',
    variant: 'primary'
  }
];

interface ActionMetadata {
  icon: React.ReactNode;
  badgeColor: string;
  iconBg: string;
  cardBg: string;
  hoverBorder: string;
  colSpan?: string;
}

const actionMetadataMap: Record<string, ActionMetadata> = {
  'qa-1': {
    icon: <FileText className="w-4 h-4 text-[#3D5AFE] dark:text-indigo-400" />,
    badgeColor: 'bg-[#3D5AFE]/10 text-[#3D5AFE] dark:text-indigo-300 border-[#3D5AFE]/20',
    iconBg: 'bg-[#3D5AFE]/15 dark:bg-[#3D5AFE]/25',
    cardBg: 'bg-gradient-to-br from-indigo-50/70 to-white dark:from-indigo-950/30 dark:to-white/[0.02] border-indigo-200/60 dark:border-indigo-500/20',
    hoverBorder: 'hover:border-[#3D5AFE]/50 dark:hover:border-[#3D5AFE]/50'
  },
  'qa-2': {
    icon: <Compass className="w-4 h-4 text-[#00897B] dark:text-[#00D9C0]" />,
    badgeColor: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20',
    iconBg: 'bg-[#00D9C0]/20 dark:bg-[#00D9C0]/25',
    cardBg: 'bg-gradient-to-br from-teal-50/70 to-white dark:from-teal-950/30 dark:to-white/[0.02] border-teal-200/60 dark:border-teal-500/20',
    hoverBorder: 'hover:border-[#00D9C0]/50 dark:hover:border-[#00D9C0]/50'
  },
  'qa-3': {
    icon: <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    iconBg: 'bg-emerald-500/15 dark:bg-emerald-500/25',
    cardBg: 'bg-gradient-to-br from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-white/[0.02] border-emerald-200/60 dark:border-emerald-500/20',
    hoverBorder: 'hover:border-emerald-500/50 dark:hover:border-emerald-500/50'
  },
  'qa-4': {
    icon: <Target className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
    badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20',
    iconBg: 'bg-purple-500/15 dark:bg-purple-500/25',
    cardBg: 'bg-gradient-to-br from-purple-50/70 to-white dark:from-purple-950/30 dark:to-white/[0.02] border-purple-200/60 dark:border-purple-500/20',
    hoverBorder: 'hover:border-purple-500/50 dark:hover:border-purple-500/50'
  },
  'qa-5': {
    icon: <Video className="w-4 h-4 text-white" />,
    badgeColor: 'bg-gradient-to-r from-[#3D5AFE]/15 to-[#00D9C0]/20 text-[#3D5AFE] dark:text-[#00D9C0] border-[#00D9C0]/35',
    iconBg: 'bg-gradient-to-tr from-[#3D5AFE] to-[#00D9C0] shadow-sm shadow-[#3D5AFE]/25',
    cardBg: 'bg-gradient-to-r from-[#EEF2FF] via-[#F0FDFA] to-[#F5F3FF] dark:from-[#16215C]/70 dark:via-[#112A46]/60 dark:to-[#1F1A58]/70 border-indigo-200/80 dark:border-[#00D9C0]/30',
    hoverBorder: 'hover:border-[#3D5AFE]/60 dark:hover:border-[#00D9C0]/60',
    colSpan: 'sm:col-span-2'
  }
};

export const QuickActions: React.FC = () => {
  return (
    <div id="quick-actions-panel" className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.4)] flex flex-col justify-between h-full lg:h-[450px]">
      <div className="flex flex-col h-full justify-between">
        <div className="shrink-0">
          <CardHeader
            title="Career Acceleration Hub"
            subtitle="Direct access to AI career intelligence & job portals"
            icon={<Zap className="w-4 h-4 text-[#3D5AFE] dark:text-[#00D9C0]" />}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1 flex-1 items-stretch">
          {QUICK_ACTIONS.map((action) => {
            const meta = actionMetadataMap[action.id] || actionMetadataMap['qa-1'];
            const isWide = Boolean(meta.colSpan);

            return (
              <Link
                key={action.id}
                href={action.href}
                className={`relative group flex ${isWide ? 'flex-row items-center justify-between gap-4 py-3 px-4' : 'flex-col justify-between p-3.5'} ${meta.colSpan || ''} rounded-2xl ${meta.cardBg} border border-slate-200/80 dark:border-white/[0.08] ${meta.hoverBorder} transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5`}
              >
                {isWide ? (
                  <>
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`p-2.5 rounded-xl shrink-0 ${meta.iconBg} border border-black/[0.04] dark:border-white/[0.08] group-hover:scale-110 transition-transform duration-300`}>
                        {meta.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors truncate">
                            {action.label}
                          </h4>
                          {action.badge && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${meta.badgeColor}`}>
                              {action.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate">
                          {action.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-1.5 rounded-lg shrink-0 bg-white/60 dark:bg-white/[0.06] group-hover:bg-white dark:group-hover:bg-white/[0.12] transition-colors">
                      <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-rose-600 dark:group-hover:text-rose-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className={`p-2 rounded-xl ${meta.iconBg} border border-black/[0.04] dark:border-white/[0.08] group-hover:scale-110 transition-transform duration-300`}>
                        {meta.icon}
                      </div>

                      <div className="flex items-center gap-2">
                        {action.badge && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeColor}`}>
                            {action.badge}
                          </span>
                        )}
                        <div className="p-1 rounded-lg bg-transparent group-hover:bg-white/70 dark:group-hover:bg-white/[0.1] transition-colors">
                          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#3D5AFE] dark:group-hover:text-[#00D9C0] transition-colors">
                      {action.label}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {action.description}
                    </p>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};


