import React from 'react';
import {
  BookOpen,
  Award,
  Bell,
  Users,
  Edit3,
  Lock,
  Unlock,
  ClipboardCheck,
  CalendarClock
} from 'lucide-react';
import { courseHasEnrollmentPassword } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CourseWorkspaceHeader: React.FC = () => {
  const {
    t,
    courseTab,
    setCourseTab,
    lessons,
    announcements,
    currentCourse,
    courseLessons,
    courseStudents,
    coursePendingSubmissionsCount,
    courseGradebookRows,
    courseAnnouncements,
    openCoursePasswordModal
  } = useTeacherDashboard();

  return (
    <>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="figure text-sm text-slate-500">
                          {currentCourse.courseCode}{currentCourse.sectionCode ? `-${currentCourse.sectionCode}` : ''}
                        </span>
                        <h3 className="font-semibold text-slate-900 text-lg sm:text-xl">
                          {currentCourse.title}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {currentCourse.semesterName ? `${currentCourse.semesterName} • ` : ''}
                        {currentCourse.credits ? `${currentCourse.credits} tín chỉ • ` : ''}
                        {currentCourse.department ? `${currentCourse.department} • ` : ''}{courseStudents.length || currentCourse.enrolledStudents} {t('studentsUnit')} • {courseLessons.length || currentCourse.lessonsCount} {t('lessonsUnit')}
                      </p>
                      <span
                        className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                          courseHasEnrollmentPassword(currentCourse)
                            ? 'border-amber-200 bg-amber-50 text-amber-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {courseHasEnrollmentPassword(currentCourse) ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                        {courseHasEnrollmentPassword(currentCourse) ? t('enrollmentPasswordRequired') : t('noEnrollmentPasswordRequired')}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openCoursePasswordModal(currentCourse)}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{t('passwordBtn')}</span>
                    </button>
                  </div>
                </div>

                {/* Sub-tabs inside this specific Course (Settings removed, Students added) */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                  <button
                    onClick={() => setCourseTab('lessons')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'lessons'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{t('courseTabLessons')} ({courseLessons.length})</span>
                  </button>

                  <button
                    onClick={() => setCourseTab('students')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'students'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>{t('courseTabStudents')} ({courseStudents.length})</span>
                  </button>

                  <button
                    onClick={() => setCourseTab('attendance')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'attendance'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Điểm danh</span>
                  </button>

                  <button
                    onClick={() => setCourseTab('grading')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'grading'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>
                      {t('courseTabGrading')}{' '}
                      {coursePendingSubmissionsCount > 0 && `(${coursePendingSubmissionsCount} ${t('pendingToGradeBadge')})`}
                    </span>
                  </button>

                  <button
                    onClick={() => setCourseTab('gradebook')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'gradebook'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>{t('courseTabGradebook')} ({courseGradebookRows.length})</span>
                  </button>

                  <button
                    onClick={() => setCourseTab('exam')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'exam'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <CalendarClock className="w-4 h-4" />
                    <span>Kỳ thi & phúc khảo</span>
                  </button>

                  <button
                    onClick={() => setCourseTab('announcements')}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                      courseTab === 'announcements'
                        ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    <span>{t('courseTabAnnouncements')} ({courseAnnouncements.length})</span>
                  </button>
                </div>
              </div>
    </>
  );
};
