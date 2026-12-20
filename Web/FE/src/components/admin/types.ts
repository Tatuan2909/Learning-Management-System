export type AdminTabType = 'overview' | 'users' | 'departments' | 'majors' | 'semesters' | 'courses' | 'logs' | 'settings';

export interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  code: string;
  departmentOrClass: string;
  status: 'ACTIVE' | 'LOCKED';
  createdAt: string;
}

export interface AdminCourse {
  id: string;
  courseCode: string;
  title: string;
  department: string;
  teacherId: string;
  teacherName: string;
  studentsCount: number;
  status: 'ACTIVE' | 'ARCHIVED';
  semesterId: string | null;
  semesterName: string | null;
  credits: number;
  sectionCode: string;
  maxStudents: number | null;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  details: string;
  ipAddress: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}
