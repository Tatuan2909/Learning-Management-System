import React, { useState } from 'react';
import { ShieldCheck, Users, BookOpen, Activity, Settings, FileText, Building2, GraduationCap, CalendarRange } from 'lucide-react';
import { AuthUser } from '../types';
import { AdminTabType } from './admin/types';
import { useAdminDashboardState } from './admin/useAdminDashboardState';
import { AdminDashboardContext } from './admin/AdminDashboardContext';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminUsersTab } from './admin/AdminUsersTab';
import { AdminDepartmentsTab } from './admin/AdminDepartmentsTab';
import { AdminMajorsTab } from './admin/AdminMajorsTab';
import { AdminCoursesTab } from './admin/AdminCoursesTab';
import { AdminLogsTab } from './admin/AdminLogsTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminUserModals } from './admin/AdminUserModals';
import { AdminSemestersTab } from './admin/AdminSemestersTab';
import { AdminDepartmentModal } from './admin/AdminDepartmentModal';
import { AdminMajorModal } from './admin/AdminMajorModal';

export type { AdminTabType } from './admin/types';

interface Props {
  user: AuthUser;
  activeTab?: AdminTabType;
  onTabChange?: (tab: AdminTabType) => void;
}

export const AdminDashboard: React.FC<Props> = ({ user, activeTab: propActiveTab, onTabChange }) => {
  const [internalActiveTab, setInternalActiveTab] = useState<AdminTabType>('overview');

  const activeTab = propActiveTab !== undefined ? propActiveTab : internalActiveTab;
  const setActiveTab = (tab: AdminTabType) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  const state = useAdminDashboardState();
  const { usersList, coursesList, departmentsList, majorsList } = state;

  return (
    <AdminDashboardContext.Provider value={{ ...state, activeTab, setActiveTab }}>
    <div className="space-y-8 w-full text-slate-800">
      {/* Soothing, Gentle Admin Welcome Banner */}
      <div className="relative w-full border-b border-slate-200 pb-6 text-slate-800">
        <div className="max-w-3xl">
          <span className="inline-block mb-2 text-sm text-slate-500">
            Quản trị hệ thống
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold leading-tight text-slate-900">
            Tổng quan hệ thống
          </h2>
          <p className="text-slate-600 text-sm mt-2 leading-relaxed">
            Giám sát toàn bộ người dùng, quản lý học phần, nhật ký an ninh bảo mật và cấu hình hệ thống máy chủ LMS.
          </p>
        </div>
      </div>

      {/* Admin Navigation Tabs - Shown only if not controlled by top navbar */}
      {!propActiveTab && (
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Tổng quan Hệ thống</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Quản lý Người dùng ({usersList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'departments'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Quản lý Khoa ({departmentsList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('majors')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'majors'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Quản lý Chuyên ngành ({majorsList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('semesters')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'semesters'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <CalendarRange className="w-4 h-4" />
            <span>Học kỳ</span>
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'courses'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Lớp học phần ({coursesList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'logs'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Nhật ký An ninh (Audit Logs)</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Cấu hình hệ thống</span>
          </button>
        </div>
      )}

      {activeTab === 'overview' && <AdminOverviewTab />}
      {activeTab === 'users' && <AdminUsersTab />}
      {activeTab === 'departments' && <AdminDepartmentsTab />}
      {activeTab === 'majors' && <AdminMajorsTab />}
      {activeTab === 'semesters' && <AdminSemestersTab />}
      {activeTab === 'courses' && <AdminCoursesTab />}
      {activeTab === 'logs' && <AdminLogsTab />}
      {activeTab === 'settings' && <AdminSettingsTab />}

      <AdminUserModals />
      <AdminDepartmentModal />
      <AdminMajorModal />
    </div>
    </AdminDashboardContext.Provider>
  );
};
