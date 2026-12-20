import React from 'react';
import { Search, Filter, PlusCircle, Edit3, GraduationCap, Trash2 } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Tab: Majors Management
export const AdminMajorsTab: React.FC = () => {
  const {
    departmentsList,
    majorsList,
    majorSearchTerm,
    setMajorSearchTerm,
    selectedDeptFilterForMajors,
    setSelectedDeptFilterForMajors,
    handleOpenAddMajor,
    handleOpenEditMajor,
    handleDeleteMajor,
    filteredMajors,
  } = useAdminDashboard();

  return (
        <div className="space-y-6 w-full">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-200">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg">Quản lý Chuyên ngành / Ngành Đào tạo</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Quản lý mã ngành, bậc đào tạo, chuẩn thời gian và tổng số tín chỉ tích lũy theo từng ngành học</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleOpenAddMajor}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-2xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Thêm Chuyên ngành mới</span>
            </button>
          </div>

          {/* Search & Department Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 w-full">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={majorSearchTerm}
                onChange={(e) => setMajorSearchTerm(e.target.value)}
                placeholder="Tìm theo Mã ngành, Tên chuyên ngành hoặc Tên khoa..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Lọc theo Khoa:
              </span>
              <select
                value={selectedDeptFilterForMajors}
                onChange={(e) => setSelectedDeptFilterForMajors(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Tất cả các Khoa ({majorsList.length})</option>
                {departmentsList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Majors Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold ">
                    <th className="p-4">Mã ngành</th>
                    <th className="p-4">Tên Chuyên ngành</th>
                    <th className="p-4">Khoa trực thuộc</th>
                    <th className="p-4 text-center">Bậc đào tạo</th>
                    <th className="p-4 text-center">Tín chỉ</th>
                    <th className="p-4 text-center">Thời gian</th>
                    <th className="p-4 text-center">Sinh viên</th>
                    <th className="p-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredMajors.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 figure font-medium text-indigo-700">{m.code}</td>
                      <td className="p-4 font-medium text-slate-900">{m.name}</td>
                      <td className="p-4 text-slate-600 font-medium">{m.departmentName}</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                          {m.degreeLevel}
                        </span>
                      </td>
                      <td className="p-4 text-center font-medium text-slate-800">{m.totalCredits} TC</td>
                      <td className="p-4 text-center text-slate-600">{m.durationYears} năm</td>
                      <td className="p-4 text-center font-medium text-blue-700">{m.studentsCount} SV</td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditMajor(m)}
                            title="Chỉnh sửa Chuyên ngành"
                            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMajor(m)}
                            title="Xóa Chuyên ngành"
                            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
  );
};
