import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Award,
  List,
  Clock
} from 'lucide-react';
import { CourseDetail } from '../../types';
import { CurriculumItem } from './types';
import { isPracticeOrQuiz } from './helpers';

interface StudyHeaderProps {
  onBack: () => void;
  course: CourseDetail | null;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  completedCount: number;
  allItems: CurriculumItem[];
  progressPercent: number;
  selectedActivity: CurriculumItem | null;
  prevActivity: CurriculumItem | null;
  nextActivity: CurriculumItem | null;
  handleOpenCourseGrades: () => void;
  handleOpenActivity: (item: CurriculumItem) => void;
  toggleItemCompletion: (itemId: string, e?: React.MouseEvent) => void | Promise<void>;
}

/* Top Header Navbar */
export const StudyHeader: React.FC<StudyHeaderProps> = ({
  onBack,
  course,
  mobileSidebarOpen,
  setMobileSidebarOpen,
  completedCount,
  allItems,
  progressPercent,
  selectedActivity,
  prevActivity,
  nextActivity,
  handleOpenCourseGrades,
  handleOpenActivity,
  toggleItemCompletion
}) => (
  <header className="bg-white text-slate-900 border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs sticky top-0 z-40">
    <div className="flex items-center gap-3 min-w-0">
      {/* Back button */}
      <button
        onClick={onBack}
        className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-800 transition-colors flex items-center gap-1.5 text-xs font-medium border border-slate-200 flex-shrink-0"
        title="Quay lại danh sách Khóa học"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline">Quay lại Khóa học</span>
      </button>

      {/* Mobile Drawer Trigger Button */}
      <button
        onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        className="lg:hidden p-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors border border-blue-200"
      >
        <List className="w-4 h-4" />
        <span>Danh mục học phần ({completedCount}/{allItems.length})</span>
      </button>

      {/* Course Title Navbar Header (Permanent Course Name, does NOT change by category) */}
      <div className="min-w-0 border-l border-slate-200 pl-3">
        <div className="flex items-center gap-2">
          <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-md">
            {course?.courseCode || 'KHÓA HỌC'}
          </span>
          <span className="text-xs text-slate-500 font-medium hidden sm:inline truncate">
            {course?.teacherName ? `Giảng viên: ${course.teacherName}` : (course?.description || '')}
          </span>
        </div>

        <h1 className="font-semibold text-xs sm:text-sm text-slate-900 leading-tight truncate max-w-[200px] sm:max-w-md lg:max-w-lg mt-0.5">
          {course?.title || 'Đang tải khóa học...'}
        </h1>
      </div>
    </div>

    {/* Right Section: Progress Indicator & Quick Nav Controls */}
    <div className="flex items-center gap-3">
      <button
        onClick={handleOpenCourseGrades}
        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 border bg-white hover:bg-blue-50 text-blue-700 border-blue-200 shadow-2xs"
        title="Xem bảng điểm chi tiết của môn học này"
      >
        <Award className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden md:inline">Bảng điểm môn học</span>
      </button>

      {selectedActivity ? (
        <div className="flex items-center gap-2">
          {/* Mark Completed Toggle Button */}
          {isPracticeOrQuiz(selectedActivity.type) ? (
            selectedActivity.isCompleted ? (
              <div className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">
                  {selectedActivity.type === 'PRACTICE' ? 'Đã nộp bài tập' : 'Đã đạt bài kiểm tra'}
                </span>
                <span className="sm:hidden">Đã xong</span>
              </div>
            ) : (
              <div
                className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 cursor-default"
                title={
                  selectedActivity.type === 'PRACTICE'
                    ? 'Cần nộp bài tập thực hành để đánh dấu hoàn thành'
                    : 'Cần làm bài trắc nghiệm để đánh dấu hoàn thành'
                }
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">
                  {selectedActivity.type === 'PRACTICE' ? 'Cần nộp bài' : 'Cần làm kiểm tra'}
                </span>
                <span className="sm:hidden">Chưa làm</span>
              </div>
            )
          ) : (
            <button
              onClick={() => toggleItemCompletion(selectedActivity.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 border ${
                selectedActivity.isCompleted
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
              }`}
            >
              <Check className={`w-3.5 h-3.5 ${selectedActivity.isCompleted ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">{selectedActivity.isCompleted ? 'Đã hoàn thành' : 'Đánh dấu Hoàn thành'}</span>
            </button>
          )}

          {/* Prev / Next activity buttons */}
          <div className="flex items-center gap-1">
            <button
              disabled={!prevActivity || prevActivity.isLocked}
              onClick={() => prevActivity && handleOpenActivity(prevActivity)}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
              title={prevActivity ? `Bài trước: ${prevActivity.title}` : 'Không có bài trước'}
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              disabled={!nextActivity || nextActivity.isLocked}
              onClick={() => nextActivity && handleOpenActivity(nextActivity)}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
              title={nextActivity ? `Bài tiếp theo: ${nextActivity.title}` : 'Không có bài tiếp theo'}
            >
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-xs text-slate-500 block">Tiến độ khóa học</span>
            <span className="text-xs font-medium text-emerald-600">{progressPercent}% Hoàn thành ({completedCount}/{allItems.length})</span>
          </div>
          <div className="w-20 sm:w-28 bg-slate-100 border border-slate-200 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full shadow-2xs transition-colors duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  </header>
);
