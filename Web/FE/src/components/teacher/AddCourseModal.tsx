import React from 'react';
import {
  PlusCircle
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const AddCourseModal: React.FC = () => {
  const {
    t,
    isEn,
    showAddCourseModal,
    setShowAddCourseModal,
    newCourseCode,
    setNewCourseCode,
    newCourseTitle,
    setNewCourseTitle,
    newCourseDept,
    setNewCourseDept,
    handleCreateCourse
  } = useTeacherDashboard();

  return (
    <>
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600" />
                {isEn ? 'Create New Course' : 'Tạo Khóa học mới'}
              </h3>
              <button
                onClick={() => setShowAddCourseModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Course Code:' : 'Mã môn học (Course Code):'}</label>
                <input
                  type="text"
                  placeholder={isEn ? "E.g.: INT3306, CS101..." : "Ví dụ: INT3306, CS101..."}
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Course Title:' : 'Tên khóa học:'}</label>
                <input
                  type="text"
                  placeholder={isEn ? "Enter course title" : "Nhập tên khóa học"}
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Department:' : 'Khoa / Bộ môn:'}</label>
                <input
                  type="text"
                  value={newCourseDept}
                  onChange={(e) => setNewCourseDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg"
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs"
                >
                  {isEn ? 'Create Course' : 'Tạo khóa học'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
