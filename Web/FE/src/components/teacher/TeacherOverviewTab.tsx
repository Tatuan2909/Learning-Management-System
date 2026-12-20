import React from 'react';
import {
  BookOpen,
  PlusCircle,
  Award,
  Users,
  Edit3,
  CheckCircle2,
  ChevronRight,
  Lock,
  Unlock
} from 'lucide-react';
import { courseHasEnrollmentPassword } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const TeacherOverviewTab: React.FC = () => {
  const {
    user,
    t,
    isEn,
    mainTab,
    setMainTab,
    setSelectedCourseId,
    courses,
    lessons,
    studentsList,
    submissions,
    overviewData,
    setShowAddCourseModal,
    totalPendingSubmissions,
    handleOpenCourse,
    openCoursePasswordModal
  } = useTeacherDashboard();

  return (
    <>
      {mainTab === 'overview' && (
        <div className="space-y-8 w-full">
          {/* Gentle Welcome Banner */}
          <div className="relative w-full border-b border-slate-200 pb-6 text-slate-800">
            <div className="max-w-3xl">
              <span className="inline-block mb-2 text-sm text-slate-500">
                {t('teacherPortal')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold leading-tight text-slate-900">
                {t('teacherHomeTitle')}
              </h2>
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                {user.fullName}{user.teacherCode ? ` · ${user.teacherCode}` : ''}. {t('teacherWelcomeSub')}
              </p>
            </div>
          </div>

          {/* 4 Metric KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            <div
              onClick={() => {
                setSelectedCourseId(null);
                setMainTab('courses');
              }}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4 cursor-pointer hover:border-blue-300 hover:shadow-xs transition-colors"
              title={isEn ? "View all assigned courses list" : "Xem danh sách tất cả các khóa học phụ trách"}
            >
              <div>
                <span className="text-sm text-slate-500">{t('assignedCoursesKpi')}</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">
                  {overviewData ? overviewData.totalCourses : courses.length}<span className="font-sans text-sm text-slate-500 ml-1">{isEn ? 'courses' : 'môn'}</span>
                </h3>
                <span className="text-xs text-slate-500 mt-1 block">{isEn ? 'Active courses' : 'Đang giảng dạy'}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">{t('totalStudentsKpi')}</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">
                  {overviewData ? overviewData.totalStudents : courses.reduce((acc, c) => acc + c.enrolledStudents, 0)}<span className="font-sans text-sm text-slate-500 ml-1">{isEn ? 'students' : 'học viên'}</span>
                </h3>
                <span className="text-xs text-slate-500 mt-1 block">{isEn ? 'Across all enrolled classes' : 'Trên toàn bộ các lớp'}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">{t('pendingGradingKpi')}</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">
                  {overviewData ? overviewData.pendingSubmissions : totalPendingSubmissions}<span className="font-sans text-sm text-slate-500 ml-1">{isEn ? 'items' : 'bài'}</span>
                </h3>
                <span className="text-xs text-slate-500 mt-1 block">{isEn ? 'Needs urgent grading' : 'Cần xử lý sớm'}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">{t('avgProgressKpi')}</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">
                  {overviewData !== null
                    ? overviewData.averageProgress
                    : (studentsList.length > 0
                        ? Math.round(studentsList.reduce((acc, s) => acc + s.progressPercentage, 0) / studentsList.length)
                        : 0)}%
                </h3>
                <span className="text-xs text-slate-500 mt-1 block">{t('avgProgressUnit')}</span>
              </div>
            </div>
          </div>

          {/* Quick Tasks Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
            {/* Left: Pending Submissions Preview */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-medium text-slate-900 text-base flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-blue-600" />
                  {t('pendingSubmissionsTitle')}
                </h3>
                <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  {(overviewData ? overviewData.pendingSubmissions : totalPendingSubmissions)} {t('pendingSubsUnit')}
                </span>
              </div>

              <div className="space-y-3">
                {(() => {
                  const overviewSubmissions = (overviewData?.recentSubmissions && overviewData.recentSubmissions.length > 0)
                    ? overviewData.recentSubmissions
                    : submissions;

                  if (overviewSubmissions.length === 0) {
                    return (
                      <div className="py-8 text-center text-slate-400 text-xs">
                        {t('noSubmissionsPending')}
                      </div>
                    );
                  }

                  return overviewSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="figure text-xs text-slate-500">
                            {sub.courseCode}
                          </span>
                          <span className="text-xs font-medium text-slate-900">{sub.studentName}</span>
                          <span className="text-xs text-slate-500">({sub.studentCode})</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">{sub.assignmentTitle}</p>
                      </div>

                      <div>
                        {sub.status === 'GRADED' ? (
                          <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                            {isEn ? 'Graded' : 'Đã chấm'}: {sub.grade}{t('points')}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleOpenCourse(sub.courseId, 'grading')}
                            className="px-3 py-1.5 bg-white border border-slate-300 hover:border-blue-600 hover:text-blue-700 text-slate-700 font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{t('gradeAction')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Right: Active Courses Overview */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-medium text-slate-900 text-base flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  {t('activeCoursesListTitle')}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedCourseId(null);
                      setMainTab('courses');
                    }}
                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 border border-slate-200 transition-colors"
                    title={isEn ? "View courses list" : "Xem danh sách từng khóa học một"}
                  >
                    <span>{t('allWithCount')} ({courses.length})</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowAddCourseModal(true)}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>{t('createCourseBtn')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {courses.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between"
                  >
                    <div>
                      <span className="figure text-xs text-slate-500">{c.courseCode}</span>
                      <h4 className="font-medium text-slate-900 text-sm">{c.title}</h4>
                      <span className="text-xs text-slate-500 mt-1 block">
                        {c.enrolledStudents} {t('studentsUnit')} • {c.lessonsCount} {t('lessonsUnit')}
                      </span>
                      <span
                        className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
                          courseHasEnrollmentPassword(c)
                            ? 'border-amber-200 bg-amber-50 text-amber-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {courseHasEnrollmentPassword(c) ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                        {courseHasEnrollmentPassword(c) ? t('hasPasswordBadge') : t('openEnrollmentBadge')}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        onClick={() => openCoursePasswordModal(c)}
                        className="px-3.5 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t('passwordBtn')}</span>
                      </button>
                      <button
                        onClick={() => handleOpenCourse(c.id, 'lessons')}
                        className="px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium text-xs rounded-lg transition-colors border border-blue-200 flex items-center justify-center gap-1"
                      >
                        <span>{isEn ? 'Open Class' : 'Vào lớp'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
