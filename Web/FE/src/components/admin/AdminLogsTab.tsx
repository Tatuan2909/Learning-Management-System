import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Tab 4: Security & Audit Logs
export const AdminLogsTab: React.FC = () => {
  const {
    auditLogs,
  } = useAdminDashboard();

  return (
        <div className="space-y-6 w-full">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 text-lg">Nhật ký An ninh & Truy vết Hoạt động (Audit Trail)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Ghi lại toàn bộ hành động đăng nhập, sửa đổi phân quyền, chấm điểm và sự kiện hệ thống</p>
            </div>
            <button
              onClick={() => alert('Đã làm mới dữ liệu nhật ký hệ thống')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg flex items-center gap-1.5 border border-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Làm mới Logs</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold ">
                    <th className="p-4">Thời gian</th>
                    <th className="p-4">Tài khoản thực hiện</th>
                    <th className="p-4">Hành động</th>
                    <th className="p-4">Chi tiết thao tác</th>
                    <th className="p-4">Địa chỉ IP</th>
                    <th className="p-4 text-center">Mức độ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs figure">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                      <td className="p-4 font-medium text-slate-900">{log.actor}</td>
                      <td className="p-4 font-medium text-blue-700">{log.action}</td>
                      <td className="p-4 text-slate-600 font-sans">{log.details}</td>
                      <td className="p-4 text-slate-500">{log.ipAddress}</td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold font-sans ${
                            log.severity === 'CRITICAL'
                              ? 'bg-rose-100 text-rose-700 border border-rose-200'
                              : log.severity === 'WARNING'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {log.severity}
                        </span>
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
