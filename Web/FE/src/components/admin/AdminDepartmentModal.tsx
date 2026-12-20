import React from 'react';
import { Building2 } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Add / Edit Department Modal
export const AdminDepartmentModal: React.FC = () => {
  const {
    showAddDeptModal,
    setShowAddDeptModal,
    editingDept,
    deptCodeInput,
    setDeptCodeInput,
    deptNameInput,
    setDeptNameInput,
    deptDeanInput,
    setDeptDeanInput,
    deptEmailInput,
    setDeptEmailInput,
    deptPhoneInput,
    setDeptPhoneInput,
    deptLocationInput,
    setDeptLocationInput,
    deptDescInput,
    setDeptDescInput,
    savingDept,
    handleSaveDepartment,
  } = useAdminDashboard();

  return (
    <>
      {/* Add / Edit Department Modal */}
      {showAddDeptModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-sm p-6 text-slate-900 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                {editingDept ? 'Cập nhật thông tin Khoa / Viện' : 'Thêm Khoa / Viện Đào tạo Mới'}
              </h3>
              <button
                onClick={() => setShowAddDeptModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDepartment} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mã Khoa (Viết tắt): *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: FIT, FEE, FBA..."
                    value={deptCodeInput}
                    onChange={(e) => setDeptCodeInput(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 figure font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Trưởng Khoa / Lãnh đạo:</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: PGS.TS. Nguyễn Văn A"
                    value={deptDeanInput}
                    onChange={(e) => setDeptDeanInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Tên Khoa / Viện đầy đủ: *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Khoa Công nghệ Thông tin"
                  value={deptNameInput}
                  onChange={(e) => setDeptNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email liên hệ:</label>
                  <input
                    type="email"
                    placeholder="fit@university.edu.vn"
                    value={deptEmailInput}
                    onChange={(e) => setDeptEmailInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Số điện thoại:</label>
                  <input
                    type="text"
                    placeholder="(024) 3869 1234"
                    value={deptPhoneInput}
                    onChange={(e) => setDeptPhoneInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Văn phòng / Địa điểm:</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Tòa nhà B1, Phòng 302"
                  value={deptLocationInput}
                  onChange={(e) => setDeptLocationInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mô tả / Giới thiệu chức năng:</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tóm tắt về khoa, sứ mệnh đào tạo..."
                  value={deptDescInput}
                  onChange={(e) => setDeptDescInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDeptModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingDept}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs disabled:opacity-50"
                >
                  {savingDept ? 'Đang lưu...' : editingDept ? 'Lưu cập nhật' : 'Tạo mới Khoa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
