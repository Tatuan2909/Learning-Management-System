import { useTeacherDashboardCore } from './useTeacherDashboardCore';
import { useTeacherDashboardHandlers } from './useTeacherDashboardHandlers';
import type { TeacherDashboardProps } from './types';

// Combines all TeacherDashboard state + handlers into one object shared via TeacherDashboardContext.
export const useTeacherDashboardState = (props: TeacherDashboardProps) => {
  const core = useTeacherDashboardCore(props);
  const handlers = useTeacherDashboardHandlers(core);
  return { ...core, ...handlers };
};
