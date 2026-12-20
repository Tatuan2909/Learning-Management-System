import React from 'react';
import {
  FileText,
  Award
} from 'lucide-react';
import { CourseDetail } from '../../types';

interface CourseGradesModalProps {
  course: CourseDetail | null;
  courseGrades: any;
  loadingGrades: boolean;
  setShowCourseGradesModal: React.Dispatch<React.SetStateAction<boolean>>;
}

/* Course Grades Quick Modal */
export const CourseGradesModal: React.FC<CourseGradesModalProps> = ({
  course,
  courseGrades,
  loadingGrades,
  setShowCourseGradesModal
}) => (
  <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
    <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-sm p-6 text-slate-900 space-y-5 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base text-slate-900">
              Bảng điểm học phần: {courseGrades?.courseCode || course?.courseCode}
            </h3>
            <p className="text-xs text-slate-500">
              {courseGrades?.courseTitle || course?.title} &bull; GV: {courseGrades?.teacherName || course?.teacherName}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowCourseGradesModal(false)}
          className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
        >
          ✕
        </button>
      </div>

      {loadingGrades ? (
        <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Đang tải bảng điểm từ cơ sở dữ liệu...</span>
        </div>
      ) : courseGrades ? (
        <div className="space-y-5 text-xs">
          {/* 4 Score Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
              <span className="text-xs font-medium text-slate-500 block">Chuyên cần ({courseGrades.weightAttendance}%)</span>
              <span className="text-lg font-semibold text-slate-800 mt-1 block">
                {courseGrades.attendanceScore.toFixed(1)} <span className="text-xs text-slate-400">/ 10</span>
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
              <span className="text-xs font-medium text-slate-500 block">Bài tập / TH ({courseGrades.weightAssignments}%)</span>
              <span className="text-lg font-semibold text-slate-800 mt-1 block">
                {courseGrades.assignmentScore.toFixed(1)} <span className="text-xs text-slate-400">/ 10</span>
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
              <span className="text-xs font-medium text-slate-500 block">Thi cuối kỳ ({courseGrades.weightFinalExam}%)</span>
              <span className="text-lg font-semibold text-slate-800 mt-1 block">
                {courseGrades.examScore.toFixed(1)} <span className="text-xs text-slate-400">/ 10</span>
              </span>
            </div>

            <div className={`p-3 rounded-2xl border text-center ${courseGrades.isPassed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
              <span className="text-xs font-medium block opacity-80">Điểm tổng kết</span>
              <div className="flex items-center justify-center gap-1.5 mt-1">
                <span className="text-lg font-semibold">{courseGrades.totalScore.toFixed(1)}</span>
                <span className="text-xs font-medium px-1.5 py-0.5 rounded-md bg-white/80 border border-current">
                  {courseGrades.letterGrade} ({courseGrades.gpa4.toFixed(1)})
                </span>
              </div>
            </div>
          </div>

          {/* Status Notice */}
          <div className="flex items-center justify-between p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-900">
            <div className="flex items-center gap-2">
              <span className="font-medium">Trạng thái:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${courseGrades.isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                {courseGrades.isFinalized ? (courseGrades.isPassed ? 'ĐÃ ĐẠT (HOÀN THÀNH)' : 'CHƯA ĐẠT') : 'ĐANG HỌC (ĐIỂM TẠM TÍNH)'}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              Tiến độ hoàn thành: <strong className="text-slate-800">{courseGrades.progressPercentage}%</strong>
            </span>
          </div>

          {/* Assignments Breakdown Table */}
          <div className="space-y-2">
            <h4 className="font-medium text-slate-800 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              Chi tiết Bài tập & Luyện tập đã nộp:
            </h4>
            {courseGrades.assignments && courseGrades.assignments.length > 0 ? (
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <tr>
                      <th className="p-3">Tên bài tập</th>
                      <th className="p-3">Hạn nộp</th>
                      <th className="p-3 text-center">Trạng thái</th>
                      <th className="p-3 text-right">Điểm số</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courseGrades.assignments.map((a: any) => (
                      <tr key={a.id} className="hover:bg-slate-50/60">
                        <td className="p-3">
                          <span className="font-medium text-slate-800 block">{a.title}</span>
                          {a.feedback && (
                            <span className="text-xs text-blue-700 italic block mt-0.5">
                              GV phản hồi: "{a.feedback}"
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-500">{a.dueDate}</td>
                        <td className="p-3 text-center">
                          {a.isSubmitted ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                              Đã nộp ({a.submittedAt})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                              Chưa nộp
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-medium text-slate-900">
                          {a.grade !== null && a.grade !== undefined ? (
                            <span className="text-emerald-700 text-sm">{a.grade} / {a.maxScore}</span>
                          ) : (
                            <span className="text-slate-400 font-normal">Chưa chấm</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Môn học này hiện chưa có bài tập nộp riêng.</p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-center text-slate-500 py-6 text-xs">Không tìm thấy thông tin bảng điểm của môn học này.</p>
      )}

      <div className="flex justify-end pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowCourseGradesModal(false)}
          className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium rounded-lg text-xs"
        >
          Đóng
        </button>
      </div>
    </div>
  </div>
);
