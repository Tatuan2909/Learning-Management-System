import React from 'react';
import {
  Save,
  Lock,
  Unlock
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CoursePasswordModal: React.FC = () => {
  const {
    t,
    isEn,
    coursePasswordDraft,
    setCoursePasswordDraft,
    showCoursePasswordModal,
    passwordEditingCourse,
    closeCoursePasswordModal,
    handleSaveCoursePassword
  } = useTeacherDashboard();

  return (
    <>
      {showCoursePasswordModal && passwordEditingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-sm p-6 text-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  {isEn ? 'Course Enrollment Password' : 'Mật khẩu ghi danh khóa học'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {passwordEditingCourse.courseCode} - {passwordEditingCourse.title}
                </p>
              </div>
              <button
                onClick={closeCoursePasswordModal}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveCoursePassword} className="space-y-4 text-xs">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <label className="block font-medium text-slate-700">{isEn ? 'Course Password' : 'Mật khẩu khóa học'}</label>
                <input
                  type="text"
                  value={coursePasswordDraft}
                  onChange={(e) => setCoursePasswordDraft(e.target.value)}
                  placeholder={isEn ? "Leave empty to allow open enrollment" : "Để trống nếu cho phép ghi danh tự do"}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isEn
                    ? 'When a password is set, unenrolled students must enter the correct password to join. When empty, students can enroll freely.'
                    : 'Khi có mật khẩu, sinh viên chưa ghi danh phải nhập đúng mật khẩu mới được ghi danh. Khi để trống, sinh viên có thể ghi danh ngay.'}
                </p>
              </div>

              <div className="flex justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCoursePasswordDraft('')}
                  className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium rounded-lg inline-flex items-center gap-1.5"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Remove Password' : 'Bỏ mật khẩu'}</span>
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeCoursePasswordModal}
                    className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg"
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Save' : 'Lưu'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
