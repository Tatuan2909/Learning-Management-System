import React from 'react';
import {
  UserPlus
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const AddStudentModal: React.FC = () => {
  const {
    t,
    isEn,
    showAddStudentModal,
    setShowAddStudentModal,
    newStudentCode,
    setNewStudentCode,
    newStudentName,
    setNewStudentName,
    newStudentEmail,
    setNewStudentEmail,
    newStudentClass,
    setNewStudentClass,
    currentCourse,
    handleAddStudentToCourse
  } = useTeacherDashboard();

  return (
    <>
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                {isEn ? `Add Student to ${currentCourse?.courseCode}` : `Thêm Sinh viên vào lớp ${currentCourse?.courseCode}`}
              </h3>
              <button
                onClick={() => setShowAddStudentModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStudentToCourse} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Student Code (ID):' : 'Mã sinh viên (MSSV):'}</label>
                <input
                  type="text"
                  placeholder={isEn ? "E.g.: SV2024009" : "Ví dụ: SV2024009"}
                  value={newStudentCode}
                  onChange={(e) => setNewStudentCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Student Full Name:' : 'Họ và tên sinh viên:'}</label>
                <input
                  type="text"
                  placeholder={isEn ? "E.g.: John Doe" : "Ví dụ: Hoàng Minh Tuấn"}
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Student Email:' : 'Email sinh viên:'}</label>
                <input
                  type="email"
                  placeholder="tuanhm@lms.edu.vn"
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Class:' : 'Lớp sinh hoạt:'}</label>
                <input
                  type="text"
                  placeholder={isEn ? "E.g.: CS-K65" : "Ví dụ: CNTT-K65"}
                  value={newStudentClass}
                  onChange={(e) => setNewStudentClass(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg"
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs"
                >
                  {isEn ? 'Enroll to Class' : 'Ghi danh vào lớp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
