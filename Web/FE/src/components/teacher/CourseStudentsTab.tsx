import React from 'react';
import {
  Trash2,
  UserPlus,
  Search,
  Filter,
  Lock,
  Unlock,
  UserCheck,
  UserX,
  FolderUp
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CourseStudentsTab: React.FC = () => {
  const {
    t,
    isEn,
    courseTab,
    setShowAddStudentModal,
    setShowImportStudentsModal,
    studentSearchTerm,
    setStudentSearchTerm,
    studentStatusFilter,
    setStudentStatusFilter,
    currentCourse,
    courseStudents,
    displayedCourseStudents,
    toggleStudentStatus,
    handleRemoveStudent
  } = useTeacherDashboard();

  return (
    <>
              {courseTab === 'students' && (
                <div className="space-y-6 w-full">
                  {/* Action Bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base">
                        {isEn ? `Enrolled Students in ${currentCourse.courseCode}` : `Danh sách Sinh viên theo học môn ${currentCourse.courseCode}`}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isEn ? 'Manage student profiles, track lesson progress, and handle enrollments' : 'Quản lý hồ sơ học viên, theo dõi tiến độ hoàn thành bài giảng và phê duyệt tham gia lớp học'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowImportStudentsModal(true)}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-xs transition-colors"
                      >
                        <FolderUp className="w-4 h-4" />
                        <span>{isEn ? 'Import Excel / CSV' : 'Import từ Excel / CSV'}</span>
                      </button>
                      <button
                        onClick={() => setShowAddStudentModal(true)}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-xs transition-colors"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>{isEn ? 'Add Student' : 'Thêm Sinh viên'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Search & Status Filter */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 w-full">
                    <div className="relative w-full md:w-80">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={studentSearchTerm}
                        onChange={(e) => setStudentSearchTerm(e.target.value)}
                        placeholder={isEn ? "Search by Name, Student ID, Email, Class..." : "Tìm theo Tên, MSSV, Email, Lớp..."}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar">
                      <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
                        <Filter className="w-3.5 h-3.5" /> {isEn ? 'Status:' : 'Trạng thái:'}
                      </span>
                      <button
                        onClick={() => setStudentStatusFilter('ALL')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          studentStatusFilter === 'ALL'
                            ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isEn ? 'All' : 'Tất cả'} ({courseStudents.length})
                      </button>
                      <button
                        onClick={() => setStudentStatusFilter('ACTIVE')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          studentStatusFilter === 'ACTIVE'
                            ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isEn ? 'Active' : 'Đang học'} ({courseStudents.filter((s) => s.status === 'ACTIVE').length})
                      </button>
                      <button
                        onClick={() => setStudentStatusFilter('SUSPENDED')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          studentStatusFilter === 'SUSPENDED'
                            ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isEn ? 'Suspended' : 'Tạm dừng'} ({courseStudents.filter((s) => s.status === 'SUSPENDED').length})
                      </button>
                    </div>
                  </div>

                  {/* Student Table */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold ">
                            <th className="p-4">{isEn ? 'Student ID' : 'MSSV'}</th>
                            <th className="p-4">{isEn ? 'Full Name' : 'Họ và tên'}</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">{isEn ? 'Class' : 'Lớp sinh hoạt'}</th>
                            <th className="p-4">{isEn ? 'Enrolled Date' : 'Ngày ghi danh'}</th>
                            <th className="p-4">{isEn ? 'Progress' : 'Tiến độ bài học'}</th>
                            <th className="p-4 text-center">{isEn ? 'Status' : 'Trạng thái'}</th>
                            <th className="p-4 text-center">{isEn ? 'Actions' : 'Thao tác'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {displayedCourseStudents.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="p-8 text-center text-slate-500 font-semibold">
                                {isEn ? 'No students found matching the filter.' : 'Không tìm thấy sinh viên nào phù hợp với bộ lọc.'}
                              </td>
                            </tr>
                          ) : (
                            displayedCourseStudents.map((st) => (
                              <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="p-4 figure font-medium text-blue-700">{st.studentCode}</td>
                                <td className="p-4 font-medium text-slate-900">{st.fullName}</td>
                                <td className="p-4 text-slate-500">{st.email}</td>
                                <td className="p-4 text-slate-600 font-medium">{st.className}</td>
                                <td className="p-4 text-slate-400 figure text-xs">{st.enrolledAt}</td>
                                <td className="p-4 min-w-[130px]">
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                                      <div
                                        className="bg-blue-600 h-full rounded-full transition-colors"
                                        style={{ width: `${st.progressPercentage}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-xs font-medium text-slate-700 w-8">
                                      {st.progressPercentage}%
                                    </span>
                                  </div>
                                </td>
                                <td className="p-4 text-center">
                                  {st.status === 'ACTIVE' ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                      <UserCheck className="w-3 h-3" /> {isEn ? 'Active' : 'Đang học'}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                                      <UserX className="w-3 h-3" /> {isEn ? 'Suspended' : 'Tạm dừng'}
                                    </span>
                                  )}
                                </td>
                                <td className="p-4 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => toggleStudentStatus(st.id)}
                                      title={st.status === 'ACTIVE' ? (isEn ? 'Suspend student' : 'Tạm dừng học viên') : (isEn ? 'Reactivate student' : 'Kích hoạt lại học viên')}
                                      className={`p-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                                        st.status === 'ACTIVE'
                                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                                          : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                      }`}
                                    >
                                      {st.status === 'ACTIVE' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                    </button>

                                    <button
                                      onClick={() => handleRemoveStudent(st.id, st.fullName)}
                                      title={isEn ? "Remove student from course" : "Xóa sinh viên khỏi lớp"}
                                      className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
    </>
  );
};
