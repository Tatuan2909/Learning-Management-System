import React from 'react';
import { Database, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAdminDashboard } from './AdminDashboardContext';
import { useCurrentSemester } from '../../api/semesters';

// Tab 5: System Settings & Academic Calendar
export const AdminSettingsTab: React.FC = () => {
  const navigate = useNavigate();
  const currentSemester = useCurrentSemester();
  const {
    maintenanceMode,
    handleToggleMaintenance,
  } = useAdminDashboard();

  return (
        <div className="space-y-6 w-full max-w-4xl">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-500" />
                  Học kỳ hiện hành
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentSemester ? currentSemester.name : 'Chưa thiết lập học kỳ'} · đổi trong mục Học kỳ
                </p>
              </div>
              <button type="button" onClick={() => navigate('/admin/semesters')}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200">
                Quản lý học kỳ
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-slate-900 text-sm">Chế độ Bảo trì Hệ thống (Maintenance Mode)</h4>
                <p className="text-xs text-slate-500">Khi bật, sinh viên và giảng viên sẽ không thể đăng nhập. Quản trị viên vẫn truy cập qua Cổng Quản trị.</p>
              </div>
              <button
                type="button"
                onClick={handleToggleMaintenance}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                  maintenanceMode ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {maintenanceMode ? 'Đang Bật Bảo trì' : 'Đang Tắt'}
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-slate-900 text-sm">Sao lưu Toàn bộ Cơ sở Dữ liệu (.SQL Dump)</h4>
                <p className="text-xs text-slate-500">Tạo bản sao lưu lưu trữ an toàn cấu trúc bảng PostgreSQL và lịch sử điểm số.</p>
              </div>
              <button
                type="button"
                onClick={() => alert('Đang thực thi lệnh pg_dump xuất file sao lưu lms_backup.sql...')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg flex items-center gap-1.5 shadow-2xs"
              >
                <Database className="w-4 h-4" />
                <span>Sao lưu ngay</span>
              </button>
            </div>
          </div>
        </div>
  );
};
