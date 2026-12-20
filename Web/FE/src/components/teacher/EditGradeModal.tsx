import React from 'react';
import {
  Award,
  Save,
  Loader2
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const EditGradeModal: React.FC = () => {
  const {
    t,
    isEn,
    editingGradeRow,
    setEditingGradeRow,
    editAttScore,
    setEditAttScore,
    editAssScore,
    setEditAssScore,
    editExamScore,
    setEditExamScore,
    savingGrade,
    currentCourse,
    handleSaveStudentGrade
  } = useTeacherDashboard();

  return (
    <>
      {editingGradeRow && currentCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  {isEn ? `Enter Grades for ${currentCourse.courseCode}` : `Nhập điểm môn ${currentCourse.courseCode}`}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isEn ? 'Student:' : 'Sinh viên:'} <strong className="text-slate-900">{editingGradeRow.fullName}</strong> ({editingGradeRow.studentCode})
                </p>
              </div>
              <button
                onClick={() => setEditingGradeRow(null)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {isEn
                    ? `Attendance Score (${currentCourse.weightAttendance}%) - Scale 0-10:`
                    : `Điểm Chuyên cần (${currentCourse.weightAttendance}%) - Thang điểm 10:`}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={editAttScore}
                  onChange={(e) => setEditAttScore(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {isEn
                    ? `Assignments Score (${currentCourse.weightAssignments}%) - Scale 0-10:`
                    : `Điểm Bài tập / Thực hành (${currentCourse.weightAssignments}%) - Thang điểm 10:`}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={editAssScore}
                  onChange={(e) => setEditAssScore(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {isEn
                    ? `Final Exam Score (${currentCourse.weightFinalExam}%) - Scale 0-10:`
                    : `Điểm Thi kết thúc học phần (${currentCourse.weightFinalExam}%) - Thang điểm 10:`}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={editExamScore}
                  onChange={(e) => setEditExamScore(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium"
                />
              </div>

              {/* Calculated Preview Box */}
              {(() => {
                const total = (
                  (editAttScore * currentCourse.weightAttendance +
                    editAssScore * currentCourse.weightAssignments +
                    editExamScore * currentCourse.weightFinalExam) /
                  100
                ).toFixed(2);
                return (
                  <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-600">{isEn ? 'Estimated Total Score:' : 'Điểm tổng kết ước tính:'}</span>
                      <strong className="text-base font-semibold text-blue-700">{total} / 10</strong>
                    </div>
                    {editExamScore < 5 && (
                      <p className="text-xs font-medium text-rose-700">
                        {isEn
                          ? 'Final exam below 5: the course is graded F (failed) regardless of the total score.'
                          : 'Điểm thi kết thúc học phần dưới 5: học phần bị điểm F (không đạt) dù điểm tổng kết cao.'}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      {isEn
                        ? 'The system automatically converts to letter grades and updates the database upon confirmation.'
                        : 'Hệ thống tự động quy đổi điểm chữ và lưu trực tiếp vào CSDL khi bạn xác nhận.'}
                    </p>
                  </div>
                );
              })()}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingGradeRow(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveStudentGrade}
                  disabled={savingGrade}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  {savingGrade ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{savingGrade ? (isEn ? 'Saving...' : 'Đang lưu...') : (isEn ? 'Save Grade to DB' : 'Lưu điểm vào CSDL')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
