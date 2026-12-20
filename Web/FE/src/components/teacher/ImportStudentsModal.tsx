import React from 'react';
import {
  Upload,
  Loader2,
  FolderUp
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const ImportStudentsModal: React.FC = () => {
  const {
    t,
    isEn,
    showImportStudentsModal,
    setShowImportStudentsModal,
    importCsvText,
    setImportCsvText,
    importingStudents,
    currentCourse,
    handleImportStudents
  } = useTeacherDashboard();

  return (
    <>
      {showImportStudentsModal && currentCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-sm p-6 text-slate-900 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <FolderUp className="w-5 h-5 text-emerald-600" />
                  {isEn ? `Import Students to ${currentCourse.courseCode}` : `Import sinh viên vào lớp ${currentCourse.courseCode}`}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isEn ? 'Upload a CSV file or paste student roster directly' : 'Tải lên tệp CSV hoặc dán trực tiếp danh sách sinh viên'}
                </p>
              </div>
              <button
                onClick={() => setShowImportStudentsModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <strong className="text-slate-700 block">{isEn ? 'Line format (separated by comma):' : 'Định dạng mỗi dòng (phân cách bằng dấu phẩy):'}</strong>
                <code className="text-blue-700 block figure text-xs">
                  {isEn ? 'StudentCode, FullName, Email, Class' : 'MSSV, Họ và tên, Email, Lớp'}
                </code>
                <span className="text-xs text-slate-500 block">
                  {isEn ? 'E.g.: SV2024002, John Doe, johndoe@lms.edu.vn, CS-K65' : 'Ví dụ: SV2024002, Lê Văn C, levanc@lms.edu.vn, CNTT-K65'}
                </span>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">
                  {isEn ? 'Upload CSV file from computer:' : 'Tải file CSV từ máy tính:'}
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        const content = evt.target?.result as string;
                        if (content) setImportCsvText(content);
                      };
                      reader.readAsText(file);
                    }
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {isEn ? 'Or paste CSV text directly here:' : 'Hoặc dán nội dung CSV trực tiếp tại đây:'}
                </label>
                <textarea
                  rows={6}
                  value={importCsvText}
                  onChange={(e) => setImportCsvText(e.target.value)}
                  placeholder={`SV2024002, Lê Văn C, levanc@lms.edu.vn, CNTT-K65\nSV2024003, Phạm Thị D, phamthid@lms.edu.vn, CNTT-K65`}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 figure text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowImportStudentsModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="button"
                  onClick={handleImportStudents}
                  disabled={importingStudents || !importCsvText.trim()}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  {importingStudents ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderUp className="w-4 h-4" />}
                  <span>{importingStudents ? (isEn ? 'Importing...' : 'Đang Import...') : (isEn ? 'Proceed Import' : 'Tiến hành Import')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
