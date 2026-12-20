import React from 'react';
import { Users, BookOpen, Server, Activity, Database, Building2, GraduationCap, Award } from 'lucide-react';
import { useAdminDashboard } from './AdminDashboardContext';

// Tab 1: Overview Metrics & Health
export const AdminOverviewTab: React.FC = () => {
  const {
    usersList,
    coursesList,
    departmentsList,
    majorsList,
    auditLogs,
    overviewMetrics,
    setActiveTab,
  } = useAdminDashboard();

  return (
        <div className="space-y-8 w-full">
          {/* Top KPI Cards (6 metrics) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Tổng người dùng</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">{usersList.length}<span className="font-sans text-sm text-slate-500 ml-1">tài khoản</span></h3>
                <span className="text-xs text-slate-500 mt-1 block">
                  {usersList.filter((u) => u.role === 'STUDENT').length} Sinh viên • {usersList.filter((u) => u.role === 'TEACHER').length} Giảng viên
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Khoa & Viện Đào tạo</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">{departmentsList.length}<span className="font-sans text-sm text-slate-500 ml-1">Khoa</span></h3>
                <span className="text-xs text-slate-500 mt-1 block">
                  Cơ cấu tổ chức đào tạo toàn trường
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Chuyên ngành Đào tạo</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">{majorsList.length}<span className="font-sans text-sm text-slate-500 ml-1">Ngành</span></h3>
                <span className="text-xs text-slate-500 mt-1 block">
                  Đại học chính quy & Chất lượng cao
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Khóa học toàn trường</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">{coursesList.length}<span className="font-sans text-sm text-slate-500 ml-1">môn học</span></h3>
                <span className="text-xs text-slate-500 mt-1 block">Đang mở giảng dạy</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Lượt ghi danh học phần</span>
                <h3 className="figure text-2xl font-medium text-slate-900 mt-1">{overviewMetrics?.totalEnrollments || 0}<span className="font-sans text-sm text-slate-500 ml-1">lượt</span></h3>
                <span className="text-xs text-slate-500 mt-1 block">Đã đăng ký kỳ này</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-4">
              <div>
                <span className="text-sm text-slate-500">Máy chủ Backend API</span>
                <h3 className="text-2xl font-medium text-slate-900 mt-1">Online</h3>
                <span className="text-xs text-slate-500 mt-0.5 block">.NET 8 & Microsoft SQL Server</span>
              </div>
            </div>
          </div>

          {/* Quick System Oversight Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
            {/* Server Status Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-medium text-slate-900 text-base flex items-center gap-2">
                  <Server className="w-5 h-5 text-blue-600" />
                  Trạng thái Cơ sở Hạ tầng & Dịch vụ
                </h3>
                <span className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-0.5 rounded-full font-medium border border-emerald-200">
                  Hoạt động bình thường
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="font-medium text-slate-800">.NET 8 Web API Core</span>
                  </div>
                  <span className="text-slate-500 figure">Port 5000 / HTTPS • Uptime 99.98%</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="font-medium text-slate-800">Microsoft SQL Server Database (lms_db)</span>
                  </div>
                  <span className="text-slate-500 figure">20 Tables • Connected Pool: Active</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="font-medium text-slate-800">JWT Token Security Service</span>
                  </div>
                  <span className="text-slate-500 figure">BCrypt Hash • Auto Refresh Queue Active</span>
                </div>
              </div>
            </div>

            {/* Recent Audit Activities */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-medium text-slate-900 text-base flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-600" />
                  Hoạt động An ninh Hệ thống mới nhất
                </h3>
                <button
                  onClick={() => setActiveTab('logs')}
                  className="text-xs text-blue-600 font-medium hover:underline"
                >
                  Xem tất cả nhật ký
                </button>
              </div>

              <div className="space-y-2.5">
                {auditLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900">{log.action}</span>
                        <span className="text-slate-400 figure text-xs">• {log.actor}</span>
                      </div>
                      <p className="text-slate-500 text-xs truncate mt-0.5">{log.details}</p>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{log.timestamp.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
  );
};
