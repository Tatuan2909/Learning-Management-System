import { createContext, useContext } from 'react';
import { AdminTabType } from './types';
import { AdminDashboardState } from './useAdminDashboardState';

export type AdminDashboardContextValue = AdminDashboardState & {
  activeTab: AdminTabType;
  setActiveTab: (tab: AdminTabType) => void;
};

export const AdminDashboardContext = createContext<AdminDashboardContextValue | null>(null);

export const useAdminDashboard = (): AdminDashboardContextValue => {
  const ctx = useContext(AdminDashboardContext);
  if (!ctx) throw new Error('useAdminDashboard must be used inside AdminDashboardContext.Provider');
  return ctx;
};
