import { AuthUser } from '../../types';

export interface TeacherDashboardProps {
  user: AuthUser;
  activeTab?: 'overview' | 'courses';
  onTabChange?: (tab: 'overview' | 'courses') => void;
  selectedCourseId?: string | null;
  onSelectCourse?: (courseId: string | null) => void;
}

export interface TeacherCourse {
  id: string;
  courseCode: string;
  title: string;
  department: string;
  enrolledStudents: number;
  lessonsCount: number;
  accessPassword?: string;
  weightAttendance: number;
  weightAssignments: number;
  weightFinalExam: number;
  credits?: number;
  sectionCode?: string;
  semesterName?: string | null;
  isCurrentSemester?: boolean;
}

export type CourseTab = 'lessons' | 'students' | 'attendance' | 'grading' | 'gradebook' | 'exam' | 'announcements';

export type TeacherActivityType = 'LECTURE' | 'DOCUMENT' | 'PRACTICE' | 'QUIZ' | 'FORUM';

export interface TeacherLesson {
  id: string;
  courseId: string;
  weekNumber: number;
  activityType: TeacherActivityType;
  lessonNumber: number;
  title: string;
  subtitle?: string;
  durationMinutes: number;
  isUnlocked: boolean;
  description?: string;
  resourceUrl?: string;
  password?: string;
  dueDate?: string;
  sectionTitle?: string;
  isIntro?: boolean;
}

export interface CourseStudent {
  id: string;
  courseId: string;
  studentCode: string;
  fullName: string;
  email: string;
  className: string;
  enrolledAt: string;
  progressPercentage: number;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface StudentGradeRow {
  studentId: string;
  courseId: string;
  studentCode: string;
  fullName: string;
  className: string;
  attendanceScore: number;
  assignmentScore: number;
  examScore: number;
  totalScore: number;
  letterGrade: string;
  progressPercentage: number;
  isPassed?: boolean;
  isFinalized?: boolean;
  isLocked?: boolean;
  attendanceFromRecords?: boolean;
}

export interface AttendanceSessionSummary {
  id: string;
  sessionDate: string;
  weekNo?: number | null;
  title: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
}

export interface StudentAttendanceSummary {
  studentId: string;
  studentCode: string;
  fullName: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
  attendanceScore: number;
  statuses: Record<string, string>;
}

export interface GradeAppeal {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  oldExamScore: number;
  newExamScore?: number | null;
  response?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface TeacherSubmissionFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType?: string;
}

export interface TeacherSubmission {
  id: string;
  courseId: string;
  courseCode: string;
  assignmentTitle: string;
  studentName: string;
  studentCode: string;
  submittedAt: string;
  fileUrl: string;
  gitRepoUrl?: string;
  submissionText: string;
  files?: TeacherSubmissionFile[];
  grade?: number;
  feedback?: string;
  status: 'SUBMITTED' | 'GRADED';
}

export interface TeacherAnnouncement {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export interface TeacherQuizOption {
  id?: string;
  optionText: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface TeacherQuizQuestion {
  id?: string;
  questionText: string;
  points: number;
  explanation?: string;
  options: TeacherQuizOption[];
}
