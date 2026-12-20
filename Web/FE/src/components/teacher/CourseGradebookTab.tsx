import React, { useRef, useState } from 'react';
import { Download, Upload, Lock } from 'lucide-react';
import api from '../../api/axios';
import { errorMessage } from '../../api/semesters';
import { useTeacherDashboard } from './TeacherDashboardContext';
import type { StudentGradeRow } from './types';

export const CourseGradebookTab: React.FC = () => {
  const {
    t,
    isEn,
    courseTab,
    setEditingGradeRow,
    setEditAttScore,
    setEditAssScore,
    setEditExamScore,
    currentCourse,
    courseGradebookRows,
    setGradebookRows
  } = useTeacherDashboard();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  if (!currentCourse) return null;
  const locked = courseGradebookRows.some((r) => r.isLocked);
  const finalizedCount = courseGradebookRows.filter((r) => r.isFinalized).length;

  const refresh = async () => {
    const res = await api.get<StudentGradeRow[]>(`/teacher/courses/${currentCourse.id}/gradebook`);
    setGradebookRows((prev: StudentGradeRow[]) => [...prev.filter((r) => r.courseId !== currentCourse.id), ...(res.data || [])]);
  };

  const exportXlsx = async () => {
    try {
      const res = await api.get(`/teacher/courses/${currentCourse.id}/gradebook/export`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BangDiem_${currentCourse.courseCode}-${currentCourse.sectionCode ?? '01'}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const importXlsx = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    setBusy(true);
    try {
      const res = await api.post<{ saved: number; errors: string[] }>(`/teacher/courses/${currentCourse.id}/gradebook/import`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refresh();
      alert(`Đã nhập ${res.data.saved} điểm thi.` + (res.data.errors.length ? `\n\nBỏ qua:\n${res.data.errors.join('\n')}` : ''));
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const lockGradebook = async () => {
    if (!confirm(`Khóa bảng điểm ${finalizedCount} sinh viên đã có điểm? Sau khi khóa chỉ quản trị viên mở lại được, sinh viên nhận thông báo và có 7 ngày để phúc khảo.`)) return;
    setBusy(true);
    try {
      const res = await api.post(`/teacher/courses/${currentCourse.id}/gradebook/lock`);
      await refresh();
      alert(res.data.message);
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
              {courseTab === 'gradebook' && (
                <div className="space-y-6 w-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base">
                        {isEn ? `Gradebook for ${currentCourse.courseCode} - ${currentCourse.title}` : `Sổ điểm môn ${currentCourse.courseCode} - ${currentCourse.title}`}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isEn
                          ? `Formula: Total = (Attendance ${currentCourse.weightAttendance}%) + (Assignments ${currentCourse.weightAssignments}%) + (Exam ${currentCourse.weightFinalExam}%)`
                          : `Công thức: Điểm = (Chuyên cần ${currentCourse.weightAttendance}%) + (Bài tập ${currentCourse.weightAssignments}%) + (Thi ${currentCourse.weightFinalExam}%)`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <button onClick={exportXlsx} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg inline-flex items-center gap-1.5">
                        <Download className="w-4 h-4" /> {isEn ? 'Export .xlsx' : 'Xuất Excel'}
                      </button>
                      {!locked && (
                        <>
                          <input ref={fileRef} type="file" accept=".xlsx" className="hidden"
                            onChange={(e) => e.target.files?.[0] && importXlsx(e.target.files[0])} />
                          <button onClick={() => fileRef.current?.click()} disabled={busy} title="Tệp có cột Mã SV và Thi cuối kỳ, dùng được chính tệp đã xuất"
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50">
                            <Upload className="w-4 h-4" /> {isEn ? 'Import exam scores' : 'Nhập điểm thi từ Excel'}
                          </button>
                          <button onClick={lockGradebook} disabled={busy || finalizedCount === 0}
                            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-40">
                            <Lock className="w-4 h-4" /> {isEn ? 'Lock gradebook' : 'Khóa bảng điểm'}
                          </button>
                        </>
                      )}
                      {locked && (
                        <span className="inline-flex items-center gap-1.5 text-slate-600 px-2">
                          <Lock className="w-3.5 h-3.5" /> {isEn ? 'Locked' : 'Đã khóa, liên hệ quản trị viên để mở'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-700 text-xs border-b border-slate-200 font-semibold">
                            <th className="p-4">{isEn ? 'Student ID' : 'MSSV'}</th>
                            <th className="p-4">{isEn ? 'Student Full Name' : 'Họ và tên Sinh viên'}</th>
                            <th className="p-4">{isEn ? 'Class' : 'Lớp'}</th>
                            <th className="p-4 text-center">{isEn ? 'Attendance' : 'Chuyên cần'} ({currentCourse.weightAttendance}%)</th>
                            <th className="p-4 text-center">{isEn ? 'Assignments' : 'Bài tập'} ({currentCourse.weightAssignments}%)</th>
                            <th className="p-4 text-center">{isEn ? 'Final Exam' : 'Thi cuối kỳ'} ({currentCourse.weightFinalExam}%)</th>
                            <th className="p-4 text-center">{isEn ? 'Total Score' : 'Điểm Tổng kết'}</th>
                            <th className="p-4 text-center">{isEn ? 'Grade' : 'Xếp loại'}</th>
                            <th className="p-4 text-center">{isEn ? 'Actions' : 'Thao tác'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {courseGradebookRows.map((row) => (
                            <tr key={row.studentId} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-4 figure font-medium text-blue-700">{row.studentCode}</td>
                              <td className="p-4 font-medium text-slate-900">{row.fullName}</td>
                              <td className="p-4 text-slate-500">{row.className}</td>
                              <td className="p-4 text-center font-semibold" title={row.attendanceFromRecords ? 'Tính từ điểm danh' : 'Tính từ tiến độ học (chưa có buổi điểm danh)'}>
                                {row.attendanceScore}{!row.attendanceFromRecords && <span className="text-slate-400 font-normal">*</span>}
                              </td>
                              <td className="p-4 text-center font-semibold">{row.assignmentScore}</td>
                              <td className="p-4 text-center font-semibold">{row.examScore}</td>
                              <td className="p-4 text-center font-semibold text-blue-700">{row.totalScore}</td>
                              <td className="p-4 text-center">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                    !row.isFinalized
                                      ? 'bg-slate-100 text-slate-600 font-medium'
                                      : row.letterGrade.startsWith('A')
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : row.letterGrade.startsWith('B')
                                      ? 'bg-blue-100 text-blue-800'
                                      : row.letterGrade.startsWith('C')
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {row.isFinalized ? row.letterGrade : isEn ? 'Provisional' : 'Tạm tính'}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                {row.isLocked ? (
                                  <span className="inline-flex items-center gap-1 text-slate-500"><Lock className="w-3 h-3" /> Đã khóa</span>
                                ) : (
                                <button
                                  onClick={() => {
                                    setEditingGradeRow(row);
                                    setEditAttScore(row.attendanceScore);
                                    setEditAssScore(row.assignmentScore);
                                    setEditExamScore(row.examScore);
                                  }}
                                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium text-xs rounded-lg transition-colors shadow-2xs"
                                >
                                  {isEn ? 'Enter / Edit' : 'Nhập / Sửa điểm'}
                                </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
    </>
  );
};
