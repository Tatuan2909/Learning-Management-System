import React from 'react';
import { Users, UserPlus, Lock, Unlock, Search, Filter, CheckCircle2, KeyRound, Edit3 } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Tab 2: User Management Table
export const AdminUsersTab: React.FC = () => {
  const {
    userSearchTerm,
    setUserSearchTerm,
    roleFilter,
    setRoleFilter,
    setShowAddUserModal,
    usersList,
    toggleUserLock,
    handleStartEditUser,
    handleStartResetPassword,
    filteredUsers,
  } = useAdminDashboard();

  return (
        <div className="space-y-6 w-full">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="font-semibold text-slate-900 text-lg">Quản lý Tài khoản & Phân quyền</h3>
              <p className="text-xs text-slate-500 mt-0.5">Tạo tài khoản mới, phân quyền giảng viên/sinh viên và quản lý khóa tài khoản</p>
            </div>

            <button
              onClick={() => setShowAddUserModal(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-2xs transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm Người dùng mới</span>
            </button>
          </div>

          {/* Search & Role Filters */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 w-full">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
                placeholder="Tìm theo Tên, Email hoặc MSSV/Mã GV..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto no-scrollbar">
              <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Vai trò:
              </span>
              <button
                onClick={() => setRoleFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  roleFilter === 'ALL' ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({usersList.length})
              </button>
              <button
                onClick={() => setRoleFilter('STUDENT')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  roleFilter === 'STUDENT' ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Sinh viên ({usersList.filter((u) => u.role === 'STUDENT').length})
              </button>
              <button
                onClick={() => setRoleFilter('TEACHER')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  roleFilter === 'TEACHER' ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Giảng viên ({usersList.filter((u) => u.role === 'TEACHER').length})
              </button>
              <button
                onClick={() => setRoleFilter('ADMIN')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  roleFilter === 'ADMIN' ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Admin ({usersList.filter((u) => u.role === 'ADMIN').length})
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold ">
                    <th className="p-4">Mã số / Code</th>
                    <th className="p-4">Họ và tên</th>
                    <th className="p-4">Email liên hệ</th>
                    <th className="p-4 text-center">Vai trò</th>
                    <th className="p-4">Đơn vị / Lớp</th>
                    <th className="p-4 text-center">Trạng thái</th>
                    <th className="p-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 figure font-medium text-blue-700">{u.code}</td>
                      <td className="p-4 font-medium text-slate-900">{u.fullName}</td>
                      <td className="p-4 text-slate-500">{u.email}</td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-700 border border-purple-200'
                              : u.role === 'TEACHER'
                              ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                              : 'bg-blue-100 text-blue-700 border border-blue-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">{u.departmentOrClass}</td>
                      <td className="p-4 text-center">
                        {u.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                            <Lock className="w-3 h-3" /> Đã khóa
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleStartEditUser(u)}
                            title="Chỉnh sửa thông tin người dùng"
                            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => toggleUserLock(u.id)}
                            title={u.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            className={`p-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                              u.status === 'ACTIVE'
                                ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={() => handleStartResetPassword(u)}
                            title="Đặt lại mật khẩu"
                            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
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
