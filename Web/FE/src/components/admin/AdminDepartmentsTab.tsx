import React from 'react';
import { Users, Search, PlusCircle, Edit3, Building2, GraduationCap, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Tab: Departments Management
export const AdminDepartmentsTab: React.FC = () => {
  const {
    departmentsList,
    deptSearchTerm,
    setDeptSearchTerm,
    handleOpenAddDept,
    handleOpenEditDept,
    handleDeleteDepartment,
    filteredDepartments,
  } = useAdminDashboard();

  return (
        <div className="space-y-6 w-full">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
                  <Building2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg">Quản lý Khoa & Viện Đào tạo</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Quản lý cơ cấu tổ chức các Khoa, thông tin Trưởng khoa, văn phòng liên hệ và các chuyên ngành trực thuộc</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleOpenAddDept}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-2xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Thêm Khoa mới</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deptSearchTerm}
                onChange={(e) => setDeptSearchTerm(e.target.value)}
                placeholder="Tìm theo Mã Khoa, Tên Khoa hoặc Trưởng khoa..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              Hiển thị: <strong className="text-slate-800">{filteredDepartments.length}</strong> / {departmentsList.length} Khoa
            </span>
          </div>

          {/* Departments Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {filteredDepartments.map((d) => (
              <div key={d.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4 hover:border-blue-300 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 figure ">
                        {d.code}
                      </span>
                      <h4 className="font-semibold text-slate-900 text-base mt-2">{d.name}</h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditDept(d)}
                        title="Chỉnh sửa Khoa"
                        className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteDepartment(d)}
                        title="Xóa Khoa"
                        className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {d.description || 'Chưa có mô tả chi tiết cho đơn vị này.'}
                  </p>

                  <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" /> Trưởng khoa:
                      </span>
                      <strong className="text-slate-900 font-medium">{d.deanName || 'Chưa chỉ định'}</strong>
                    </div>

                    {d.officeLocation && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-600" /> Văn phòng:
                        </span>
                        <span className="text-slate-800 font-medium">{d.officeLocation}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-indigo-600" /> Email:
                      </span>
                      <span className="text-slate-800 figure text-xs">{d.email || 'N/A'}</span>
                    </div>

                    {d.phone && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" /> Hotline:
                        </span>
                        <span className="text-slate-800 figure text-xs">{d.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Majors Chips */}
                  {d.majors && d.majors.length > 0 && (
                    <div className="mt-3">
                      <span className="text-xs font-medium text-slate-500 block mb-1.5">Chuyên ngành đào tạo ({d.majors.length}):</span>
                      <div className="flex flex-wrap gap-1.5">
                        {d.majors.map((m) => (
                          <span key={m.id} className="px-2 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
                            {m.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-semibold text-blue-700">
                    <GraduationCap className="w-4 h-4" /> {d.majorsCount} Chuyên ngành
                  </span>
                  <span>{d.teachersCount} Giảng viên</span>
                </div>
              </div>
            ))}
          </div>
        </div>
  );
};
