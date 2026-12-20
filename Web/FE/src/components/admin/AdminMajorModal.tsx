import React from 'react';
import { GraduationCap } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Add / Edit Major Modal
export const AdminMajorModal: React.FC = () => {
  const {
    departmentsList,
    showAddMajorModal,
    setShowAddMajorModal,
    editingMajor,
    majorDeptIdInput,
    setMajorDeptIdInput,
    majorCodeInput,
    setMajorCodeInput,
    majorNameInput,
    setMajorNameInput,
    majorDegreeInput,
    setMajorDegreeInput,
    majorCreditsInput,
    setMajorCreditsInput,
    majorYearsInput,
    setMajorYearsInput,
    majorDescInput,
    setMajorDescInput,
    savingMajor,
    handleSaveMajor,
  } = useAdminDashboard();

  return (
    <>
      {/* Add / Edit Major Modal */}
      {showAddMajorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-sm p-6 text-slate-900 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                {editingMajor ? 'Cập nhật Chuyên ngành' : 'Thêm Chuyên ngành Đào tạo Mới'}
              </h3>
              <button
                onClick={() => setShowAddMajorModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMajor} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Khoa trực thuộc: *</label>
                <select
                  required
                  value={majorDeptIdInput}
                  onChange={(e) => setMajorDeptIdInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Chọn Khoa trực thuộc --</option>
                  {departmentsList.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mã Chuyên ngành: *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: CS-SE, CS-AI, EE-TEL..."
                    value={majorCodeInput}
                    onChange={(e) => setMajorCodeInput(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 figure font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Hệ đào tạo:</label>
                  <select
                    value={majorDegreeInput}
                    onChange={(e) => setMajorDegreeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Đại học Chính quy">Đại học Chính quy</option>
                    <option value="Chất lượng cao">Chất lượng cao</option>
                    <option value="Cử nhân">Cử nhân</option>
                    <option value="Kỹ sư">Kỹ sư</option>
                    <option value="Thạc sĩ">Thạc sĩ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Tên Chuyên ngành: *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Kỹ thuật Phần mềm (Software Engineering)"
                  value={majorNameInput}
                  onChange={(e) => setMajorNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Tổng số tín chỉ đào tạo:</label>
                  <input
                    type="number"
                    min={60}
                    max={250}
                    value={majorCreditsInput}
                    onChange={(e) => setMajorCreditsInput(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Thời gian chuẩn (năm):</label>
                  <input
                    type="number"
                    step={0.5}
                    min={1}
                    max={7}
                    value={majorYearsInput}
                    onChange={(e) => setMajorYearsInput(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mô tả / Chuẩn đầu ra:</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả mục tiêu đào tạo, cơ hội việc làm sau tốt nghiệp..."
                  value={majorDescInput}
                  onChange={(e) => setMajorDescInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddMajorModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingMajor}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs disabled:opacity-50"
                >
                  {savingMajor ? 'Đang lưu...' : editingMajor ? 'Lưu cập nhật' : 'Tạo mới Chuyên ngành'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
