import { createContext, useContext } from 'react';
import type { useTeacherDashboardState } from './useTeacherDashboardState';

export type TeacherDashboardState = ReturnType<typeof useTeacherDashboardState>;

export const TeacherDashboardContext = createContext<TeacherDashboardState | null>(null);

export const useTeacherDashboard = (): TeacherDashboardState => {
  const ctx = useContext(TeacherDashboardContext);
  if (!ctx) throw new Error('useTeacherDashboard must be used inside TeacherDashboardContext.Provider');
  return ctx;
};
