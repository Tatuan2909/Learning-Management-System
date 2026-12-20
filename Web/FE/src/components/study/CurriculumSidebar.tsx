import React from 'react';
import {
  Lock,
  ChevronDown,
  ChevronRight,
  BookOpen,
  KeyRound
} from 'lucide-react';
import { CurriculumItem, Section } from './types';
import { getQuizAccessKey } from './helpers';

interface CurriculumSidebarProps {
  sections: Section[];
  allItems: CurriculumItem[];
  completedCount: number;
  selectedActivity: CurriculumItem | null;
  unlockedQuizKeys: Record<string, boolean>;
  toggleSection: (sectionId: string) => void;
  handleOpenActivity: (item: CurriculumItem) => void;
}

// Reusable Sidebar Tree Component - Always available both on outline and on dedicated activity page!
export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  sections,
  allItems,
  completedCount,
  selectedActivity,
  unlockedQuizKeys,
  toggleSection,
  handleOpenActivity
}) => (
  <div className="space-y-3">
    {/* Sidebar Header */}
    <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-blue-600 rounded-lg text-white">
          <BookOpen className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-semibold text-xs text-slate-900 leading-none">
            Danh mục học phần
          </h3>
        </div>
      </div>

      <span className="figure text-xs text-slate-500">
        {completedCount}/{allItems.length}
      </span>
    </div>

    {/* Sections and Items List */}
    <div className="space-y-2">
      {sections.map((section) => {
        const hasCurrentItem = section.items.some((i) => i.id === selectedActivity?.id);

        return (
          <div key={section.id} className="space-y-1">
            {/* Section Header Button */}
            <button
              onClick={() => toggleSection(section.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors duration-150 ${
                hasCurrentItem
                  ? 'bg-blue-50/80 text-blue-900 border border-blue-200'
                  : section.isLocked
                  ? 'bg-slate-100/70 text-slate-400'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 pr-1">
                {section.isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />
                )}
                <span className="truncate">{section.title}</span>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                {section.isLocked ? (
                  <Lock className="w-3 h-3 text-slate-400" />
                ) : (
                  <span className="text-xs text-slate-400 font-semibold">
                    {section.items.filter((i) => i.isCompleted).length}/{section.items.length}
                  </span>
                )}
              </div>
            </button>

            {/* Sub-items list */}
            {section.isExpanded && (
              <div className="pl-2 space-y-1 mt-1 border-l-2 border-slate-200/80 ml-2">
                {section.items.map((item) => {
                  const isCurrent = selectedActivity?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      disabled={section.isLocked || item.isLocked}
                      onClick={() => handleOpenActivity(item)}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors duration-150 group ${
                        isCurrent
                          ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                          : item.isLocked || section.isLocked
                          ? 'opacity-40 cursor-not-allowed text-slate-400'
                          : 'hover:bg-slate-100/90 text-slate-700 bg-transparent'
                      }`}
                      title={item.title}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {/* Dot / Status Indicator */}
                        {item.isCompleted ? (
                          <span
                            className={`w-2 h-2 rounded-full flex-shrink-0 shadow-2xs ${
                              isCurrent ? 'bg-white' : 'bg-emerald-500'
                            }`}
                            title="Hoàn thành"
                          ></span>
                        ) : (
                          <span
                            className={`w-2 h-2 rounded-full border-2 flex-shrink-0 ${
                              isCurrent ? 'border-white' : 'border-slate-400'
                            }`}
                            title="Chưa xong"
                          ></span>
                        )}

                        <span className="truncate text-[11.5px] leading-snug">
                          {item.title}
                        </span>
                      </div>

                      {item.isLocked && (
                        <Lock className="w-3 h-3 flex-shrink-0 text-slate-400" />
                      )}
                      {item.type === 'QUIZ' && !item.isLocked && (item.hasPassword || !!item.password?.trim()) && !unlockedQuizKeys[getQuizAccessKey(item)] && (
                        <KeyRound className={`w-3 h-3 flex-shrink-0 ${isCurrent ? 'text-white' : 'text-indigo-500'}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);
