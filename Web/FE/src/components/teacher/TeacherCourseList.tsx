import React from 'react';
import {
  BookOpen,
  PlusCircle,
  Lock,
  Unlock
} from 'lucide-react';
import { courseHasEnrollmentPassword } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const TeacherCourseList: React.FC = () => {
  const {
    t,
    isEn,
    courses,
    lessons,
    studentsList,
    submissions,
    announcements,
    setShowAddCourseModal,
    handleOpenCourse,
    openCoursePasswordModal
  } = useTeacherDashboard();

  return (
    <>
            <div className="space-y-6 w-full">
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg">{t('coursesManagementTitle')}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isEn ? 'Select a course below to manage lessons, student enrollments, grading, gradebook, and announcements' : 'Chọn môn học bên dưới để quản lý bài giảng, danh sách sinh viên, chấm điểm bài tập, sổ điểm và thông báo'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddCourseModal(true)}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-xs transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{t('createCourseBtn')}</span>
                </button>
              </div>

              {/* Courses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {courses.length === 0 ? (
                  <div className="col-span-2 bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                    <h4 className="font-medium text-slate-700 text-base">{isEn ? 'No assigned courses' : 'Chưa có môn học phụ trách'}</h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      {isEn ? 'You are not assigned to any courses yet. Click "Create Course" or contact Administrator.' : 'Bạn chưa được phân công môn học nào. Hãy bấm "Tạo Khóa học mới" hoặc liên hệ Quản trị viên để được phân công.'}
                    </p>
                  </div>
                ) : (
                  courses.map((c) => {
                    const pendingCount = submissions.filter((s) => s.courseId === c.id && s.status === 'SUBMITTED').length;
                    const studentCount = c.enrolledStudents || studentsList.filter((st) => st.courseId === c.id).length;
                    return (
                      <div
                        key={c.id}
                        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4 hover:border-blue-300 hover:shadow-sm transition-colors cursor-pointer group flex flex-col justify-between"
                        onClick={() => handleOpenCourse(c.id, 'lessons')}
                      >
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="figure text-xs text-slate-500">
                                {c.courseCode}{c.sectionCode ? `-${c.sectionCode}` : ''}
                              </span>
                              <h4 className="font-semibold text-slate-900 text-lg mt-2 group-hover:text-blue-600 transition-colors">
                                {c.title}
                              </h4>
                              <span className="text-xs text-slate-500 block mt-0.5">
                                {[c.semesterName, c.credits ? `${c.credits} tín chỉ` : null, c.department].filter(Boolean).join(' · ')}
                                {c.isCurrentSemester === false && <span className="ml-1.5 text-slate-400">(đã kết thúc)</span>}
                              </span>
                              <span
                                className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                                  courseHasEnrollmentPassword(c)
                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {courseHasEnrollmentPassword(c) ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                                {courseHasEnrollmentPassword(c) ? t('hasPasswordBadge') : (isEn ? 'No Password' : 'Không yêu cầu mật khẩu')}
                              </span>
                            </div>
                            <span className="text-xs text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex-shrink-0">
                              {isEn ? 'Currently Teaching' : 'Đang giảng dạy'}
                            </span>
                          </div>

                          {/* Course Quick Stats */}
                          <div className="p-3.5 rounded-xl bg-slate-50 text-xs space-y-1.5 text-slate-600 border border-slate-200">
                            <div className="flex justify-between">
                              <span>{isEn ? 'Enrolled students:' : 'Sinh viên ghi danh:'}</span>
                              <strong className="text-blue-700 font-medium">{studentCount} {t('studentsUnit')}</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>{isEn ? 'Lessons count:' : 'Số bài giảng:'}</span>
                              <strong className="text-slate-900">{c.lessonsCount} {t('lessonsUnit')}</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>{isEn ? 'Pending grading:' : 'Bài tập chờ chấm:'}</span>
                              <strong className={pendingCount > 0 ? 'text-amber-600 font-medium' : 'text-slate-900'}>
                                {pendingCount} {t('pendingSubsUnit')}
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons inside course card */}
                        <div
                          className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleOpenCourse(c.id, 'lessons')}
                            className="flex-1 py-2 px-3.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Enter & Manage' : 'Vào lớp & Quản lý'}</span>
                          </button>
                          <button
                            onClick={() => handleOpenCourse(c.id, 'students')}
                            className="py-2 px-3 bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs rounded-lg transition-colors border border-slate-200"
                          >
                            {t('courseTabStudents')} ({studentCount})
                          </button>
                          <button
                            onClick={() => openCoursePasswordModal(c)}
                            className="py-2 px-3 bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs rounded-lg transition-colors border border-slate-200 inline-flex items-center gap-1"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>{t('passwordBtn')}</span>
                          </button>
                          <button
                            onClick={() => handleOpenCourse(c.id, 'grading')}
                            className={`py-2 px-3 font-medium text-xs rounded-xl transition-colors border ${
                              pendingCount > 0
                                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {t('courseTabGrading')} ({pendingCount})
                          </button>
                          <button
                            onClick={() => handleOpenCourse(c.id, 'gradebook')}
                            className="py-2 px-3 bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs rounded-lg transition-colors border border-slate-200"
                          >
                            {t('courseTabGradebook')}
                          </button>
                          <button
                            onClick={() => handleOpenCourse(c.id, 'announcements')}
                            className="py-2 px-3 bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs rounded-lg transition-colors border border-slate-200"
                          >
                            {t('courseTabAnnouncements')}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
    </>
  );
};
