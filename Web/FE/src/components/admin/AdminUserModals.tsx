import React from 'react';
import { UserPlus, KeyRound, Edit3 } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Add User, Edit User and Reset Password modals
export const AdminUserModals: React.FC = () => {
  const {
    showAddUserModal,
    setShowAddUserModal,
    newUserName,
    setNewUserName,
    newUserEmail,
    setNewUserEmail,
    newUserRole,
    setNewUserRole,
    newUserCode,
    setNewUserCode,
    newUserClass,
    setNewUserClass,
    editingUser,
    setEditingUser,
    editUserName,
    setEditUserName,
    editUserEmail,
    setEditUserEmail,
    editUserRole,
    setEditUserRole,
    editUserCode,
    setEditUserCode,
    editUserClass,
    setEditUserClass,
    savingUser,
    resettingUser,
    setResettingUser,
    newPasswordInput,
    setNewPasswordInput,
    savingPassword,
    departmentsList,
    majorsList,
    handleAddUser,
    handleUpdateUser,
    handleExecuteResetPassword,
  } = useAdminDashboard();

  return (
    <>
      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                Thêm Người dùng mới
              </h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Họ và tên:</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Hoàng Minh T"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Email:</label>
                <input
                  type="email"
                  placeholder="name@lms.edu.vn"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Vai trò:</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="STUDENT">Sinh viên</option>
                    <option value="TEACHER">Giảng viên</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mã định danh:</label>
                  <input
                    type="text"
                    placeholder="MSSV hoặc Mã GV"
                    value={newUserCode}
                    onChange={(e) => setNewUserCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {newUserRole === 'TEACHER' ? 'Khoa công tác:' : newUserRole === 'STUDENT' ? 'Chuyên ngành đào tạo:' : 'Đơn vị / Phòng ban:'}
                </label>
                {newUserRole === 'TEACHER' ? (
                  <select
                    value={newUserClass}
                    onChange={(e) => setNewUserClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Chọn Khoa công tác --</option>
                    {departmentsList.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                ) : newUserRole === 'STUDENT' ? (
                  <select
                    value={newUserClass}
                    onChange={(e) => setNewUserClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Chọn Chuyên ngành --</option>
                    {majorsList.map((m) => (
                      <option key={m.id} value={`${m.code} - ${m.name}`}>
                        {m.code} - {m.name} ({m.departmentName || m.departmentCode})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Ví dụ: Ban Quản trị Hệ thống"
                    value={newUserClass}
                    onChange={(e) => setNewUserClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-600" />
                Cập nhật thông tin Người dùng
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Họ và tên:</label>
                <input
                  type="text"
                  required
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Email:</label>
                <input
                  type="email"
                  required
                  value={editUserEmail}
                  onChange={(e) => setEditUserEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Vai trò:</label>
                  <select
                    value={editUserRole}
                    onChange={(e) => setEditUserRole(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="STUDENT">Sinh viên</option>
                    <option value="TEACHER">Giảng viên</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mã định danh:</label>
                  <input
                    type="text"
                    required
                    value={editUserCode}
                    onChange={(e) => setEditUserCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {editUserRole === 'TEACHER' ? 'Khoa công tác:' : editUserRole === 'STUDENT' ? 'Khoa & Chuyên ngành đào tạo:' : 'Đơn vị / Phòng ban:'}
                </label>
                {editUserRole === 'TEACHER' ? (
                  <select
                    value={editUserClass}
                    onChange={(e) => setEditUserClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">-- Chọn Khoa công tác --</option>
                    {departmentsList.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                ) : editUserRole === 'STUDENT' ? (
                  <div className="space-y-1.5">
                    <select
                      value={editUserClass}
                      onChange={(e) => setEditUserClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">-- Chọn Chuyên ngành --</option>
                      {majorsList.map((m) => (
                        <option key={m.id} value={`${m.code} - ${m.name}`}>
                          {m.code} - {m.name} ({m.departmentName || m.departmentCode})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Hoặc nhập mã lớp sinh hoạt cụ thể (ví dụ: CNTT-K65)"
                      value={editUserClass}
                      onChange={(e) => setEditUserClass(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={editUserClass}
                    onChange={(e) => setEditUserClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg shadow-xs disabled:opacity-50"
                >
                  {savingUser ? 'Đang lưu...' : 'Lưu cập nhật'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resettingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-blue-600" />
                Đặt lại Mật khẩu
              </h3>
              <button
                onClick={() => setResettingUser(null)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-800">
                <p className="font-semibold">
                  Tài khoản: <span className="font-medium">{resettingUser.fullName}</span> ({resettingUser.code})
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Email: {resettingUser.email} &bull; Vai trò: {resettingUser.role}
                </p>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mật khẩu mới (tùy chọn):</label>
                <input
                  type="password"
                  placeholder="Để trống để reset về mặc định (student123 / teacher123 / admin123)"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Nếu không nhập gì, mật khẩu sẽ tự động chuyển về mật khẩu mặc định của hệ thống.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResettingUser(null)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleExecuteResetPassword}
                  disabled={savingPassword}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs disabled:opacity-50"
                >
                  {savingPassword ? 'Đang xử lý...' : 'Xác nhận Đặt lại Mật khẩu'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
