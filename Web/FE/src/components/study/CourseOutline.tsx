import React from 'react';
import {
  ArrowRight,
  Lock,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Check,
  HelpCircle,
  Clock,
  KeyRound
} from 'lucide-react';
import { CourseDetail } from '../../types';
import { CurriculumItem, Section } from './types';
import { getActivityTypeLabel, getQuizAccessKey, isPracticeOrQuiz } from './helpers';
import { renderActivityIcon } from './ActivityIcon';

interface CourseOutlineProps {
  course: CourseDetail | null;
  sections: Section[];
  allCollapsed: boolean;
  unlockedQuizKeys: Record<string, boolean>;
  handleToggleCollapseAll: () => void;
  toggleSection: (sectionId: string) => void;
  handleOpenActivity: (item: CurriculumItem) => void;
  toggleItemCompletion: (itemId: string, e?: React.MouseEvent) => void | Promise<void>;
}

/* ------------------------------------------------------------------- */
/* CASE 2: COURSE OUTLINE PAGE (KHI CHƯA CHỌN HOẠT ĐỘNG HOẶC ẤN VỀ ĐỀ CƯƠNG) */
/* ------------------------------------------------------------------- */
export const CourseOutline: React.FC<CourseOutlineProps> = ({
  course,
  sections,
  allCollapsed,
  unlockedQuizKeys,
  handleToggleCollapseAll,
  toggleSection,
  handleOpenActivity,
  toggleItemCompletion
}) => (
  <div className="space-y-6">
    {/* Course Banner Card */}
    <div className="border-b border-slate-200 pb-6 text-slate-900 space-y-3">
      <div className="flex items-center gap-2">
        <span className="figure text-sm text-slate-500">
          {course?.courseCode}{course?.sectionCode ? `-${course.sectionCode}` : ''}
        </span>
        {course?.semesterName && <span className="text-sm text-slate-500">· {course.semesterName}</span>}
        {course?.credits ? <span className="text-sm text-slate-500">· <span className="figure">{course.credits}</span> tín chỉ</span> : null}
      </div>
      <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight">
        {course?.title || 'Học phần'}
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
        Giảng viên {course?.teacherName || '—'}. Chọn bài học ở danh mục bên trái hoặc bên dưới để học hoặc làm bài trắc nghiệm.
      </p>
    </div>

    {/* Section Accordion Cards */}
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-1">
        <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <span>Nội dung chương trình học theo tuần</span>
        </h3>
        <button
          onClick={handleToggleCollapseAll}
          className="text-xs text-blue-600 hover:underline font-medium"
        >
          {allCollapsed ? 'Mở rộng tất cả' : 'Thu gọn tất cả'}
        </button>
      </div>

      {sections.map((section) => (
        <div
          key={section.id}
          className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-colors ${
            section.isLocked ? 'border-slate-200 opacity-75' : 'border-slate-200'
          }`}
        >
          {/* Section Header */}
          <div className="p-4 bg-white flex items-center justify-between border-b border-slate-100">
            <button
              onClick={() => toggleSection(section.id)}
              className="flex items-center gap-2.5 text-left font-semibold text-base text-slate-900 hover:text-blue-600 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                {section.isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </div>
              <span className="truncate">{section.title}</span>
            </button>

            <div className="flex items-center gap-2">
              {section.isLocked && (
                <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Đang khóa (Yêu cầu qua bài trắc nghiệm Tuần 1)
                </span>
              )}
              <span className="text-xs text-slate-400 font-medium">
                {section.items.filter((i) => i.isCompleted).length} / {section.items.length} xong
              </span>
            </div>
          </div>

          {/* Section Body */}
          {section.isExpanded && (
            <div className="p-4 sm:p-5 space-y-4">
              {section.description && (
                <div className="bg-slate-50 p-4 rounded-xl space-y-1.5 text-xs text-slate-700 border border-slate-200">
                  <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                    {section.description.map((desc, idx) => (
                      <li key={idx}>{desc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Activities List */}
              <div className="space-y-2">
                {section.items.map((item) => {
                  const isLocked = section.isLocked || item.isLocked;

                  return (
                    <div
                      key={item.id}
                      onClick={() => !isLocked && handleOpenActivity(item)}
                      className={`p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${
                        isLocked
                          ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                          : 'bg-white hover:bg-blue-50/40 border-slate-200 hover:border-blue-300 cursor-pointer shadow-2xs group'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {renderActivityIcon(item.type, item.subtitle)}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className={`font-medium text-xs sm:text-sm truncate ${
                              isLocked ? 'text-slate-500' : 'text-slate-900 group-hover:text-blue-700'
                            }`}>
                              {item.title}
                            </h4>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-slate-500 font-medium">
                              Loại: {getActivityTypeLabel(item.type, item.subtitle)}
                            </span>
                            {item.type === 'QUIZ' && !item.isLocked && (item.hasPassword || !!item.password?.trim()) && !unlockedQuizKeys[getQuizAccessKey(item)] && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                                <KeyRound className="h-3 w-3" />
                                Cần mật khẩu
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Status Badge */}
                        {item.isCompleted ? (
                          <div
                            className="text-xs text-slate-600 flex items-center gap-1"
                            title="Đã hoàn thành"
                          >
                            <Check className="w-4 h-4 text-emerald-600" strokeWidth={1.5} />
                            <span>Đã xong</span>
                          </div>
                        ) : isPracticeOrQuiz(item.type) ? (
                          <div
                            className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-default"
                            title={
                              item.type === 'PRACTICE'
                                ? 'Cần nộp bài thực hành để đánh dấu hoàn thành'
                                : 'Cần vượt qua bài trắc nghiệm để đánh dấu hoàn thành'
                            }
                          >
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>{item.type === 'PRACTICE' ? 'Chưa nộp' : 'Chưa làm'}</span>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => toggleItemCompletion(item.id, e)}
                            className="px-2.5 py-1 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 hover:bg-slate-100"
                            title="Bấm để đánh dấu hoàn thành"
                          >
                            <span>To do</span>
                          </button>
                        )}

                        {/* Action to Open Separate Page */}
                        {isLocked ? (
                          <div className="p-2 text-slate-400">
                            <Lock className="w-4 h-4" />
                          </div>
                        ) : item.type === 'QUIZ' ? (
                          <button
                            onClick={() => handleOpenActivity(item)}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>Làm bài trắc nghiệm</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenActivity(item)}
                            className="p-2 text-slate-400 group-hover:text-blue-600 transition-colors"
                            title="Mở bài học"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);
