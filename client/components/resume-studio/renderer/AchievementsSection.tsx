import React, { useCallback } from 'react';
import { ResumeAchievementItem } from '@/types/resume-document';
import { ResumeBuilderConfig } from '@/types/resume-builder.types';
import { ExternalLink } from 'lucide-react';
import { resolveConfigClasses } from './templates';
import { formatAchievementItem } from '../utils/resume-content.util';
import { InlineText } from './InlineText';

interface AchievementsSectionProps {
  achievements?: ResumeAchievementItem[];
  isHighlighted?: boolean;
  onClick?: () => void;
  config?: ResumeBuilderConfig | null;
  onUpdateAchievements?: (updatedAchievements: ResumeAchievementItem[]) => void;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = React.memo(({
  achievements,
  isHighlighted,
  onClick,
  config,
  onUpdateAchievements,
}) => {
  if (!achievements || achievements.length === 0) return null;

  const { template, sectionSpacingClass, lineHeightClass, accentTextClass } = resolveConfigClasses(config);
  const isCompact = config?.templateId === 'compact';

  const handleFieldChange = useCallback(
    (id: string, field: keyof ResumeAchievementItem, value: string) => {
      if (!onUpdateAchievements) return;
      const updated = achievements.map((ach) =>
        ach.id === id ? { ...ach, [field]: value } : ach
      );
      onUpdateAchievements(updated);
    },
    [achievements, onUpdateAchievements]
  );

  return (
    <section
      id="resume-section-achievements"
      onClick={onClick}
      className={`transition-all duration-200 break-inside-avoid print:break-inside-avoid ${sectionSpacingClass} ${
        isHighlighted
          ? 'ring-2 ring-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-950/20 rounded-lg p-3 -m-3'
          : onClick
          ? 'cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/30 rounded-lg p-1 -m-1'
          : ''
      }`}
    >
      <h2 className={template.sectionHeaderStyle}>
        Achievements & Certifications
      </h2>

      <ul className={`${template.bulletStyle} text-slate-700 dark:text-slate-300 ${lineHeightClass}`}>
        {achievements.map((ach) => {
          const formatted = formatAchievementItem(ach);
          const isBoldTitle = Boolean(ach.issuer) || (Boolean(formatted.boldPrefix) && !formatted.normalText);

          return (
            <li
              key={ach.id}
              className={`break-inside-avoid print:break-inside-avoid ${
                isCompact ? 'text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div className="flex flex-wrap items-baseline gap-1.5 flex-1 min-w-0">
                  {onUpdateAchievements ? (
                    <>
                      <InlineText
                        value={ach.title}
                        onChange={(val) => handleFieldChange(ach.id, 'title', val)}
                        placeholder="Achievement or certification title..."
                        multiline={true}
                        className={
                          isBoldTitle
                            ? 'font-semibold text-slate-900 dark:text-slate-100'
                            : 'font-normal text-slate-700 dark:text-slate-300'
                        }
                      />
                      {ach.issuer && (
                        <span className="inline-flex items-baseline gap-1 text-slate-700 dark:text-slate-300">
                          <span>—</span>
                          <InlineText
                            value={ach.issuer}
                            onChange={(val) => handleFieldChange(ach.id, 'issuer', val)}
                            placeholder="Issuer"
                            className="font-normal text-slate-700 dark:text-slate-300"
                          />
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      {formatted.boldPrefix && (
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatted.boldPrefix}
                        </span>
                      )}

                      {formatted.normalText && (
                        <span className="font-normal text-slate-700 dark:text-slate-300">
                          {formatted.normalText}
                        </span>
                      )}
                    </>
                  )}

                  {ach.url && (
                    <a
                      href={ach.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-0.5 text-xs hover:underline ${accentTextClass}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Credential</span>
                    </a>
                  )}
                </div>

                {(formatted.formattedDate || ach.date) && (
                  onUpdateAchievements ? (
                    <InlineText
                      value={ach.date || formatted.formattedDate || ''}
                      onChange={(val) => handleFieldChange(ach.id, 'date', val)}
                      placeholder="Date"
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0"
                    />
                  ) : (
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                      {formatted.formattedDate}
                    </span>
                  )
                )}
              </div>

              {ach.description && (
                onUpdateAchievements ? (
                  <InlineText
                    as="p"
                    multiline={true}
                    value={ach.description}
                    onChange={(val) => handleFieldChange(ach.id, 'description', val)}
                    placeholder="Achievement description..."
                    className={`text-slate-600 dark:text-slate-400 text-xs mt-0.5 w-full inline-block ${lineHeightClass}`}
                  />
                ) : (
                  <p className={`text-slate-600 dark:text-slate-400 text-xs mt-0.5 ${lineHeightClass}`}>
                    {ach.description}
                  </p>
                )
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
});

AchievementsSection.displayName = 'AchievementsSection';
