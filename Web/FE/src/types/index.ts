export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  token: string;
  refreshToken: string;
  studentCode?: string;
  teacherCode?: string;
  department?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface UpcomingDeadline {
  id: string;
  title: string;
  courseCode: string;
  courseTitle: string;
  type: 'ASSIGNMENT' | 'QUIZ';
  dueDate: string;
  remainingSeconds: number;
  urgency: 'RED' | 'YELLOW' | 'GREEN';
  maxScore: number;
  targetUrl: string;
}

export type ActivityType =
  | 'OVERVIEW'
  | 'SCORM'
  | 'PDF'
  | 'DOCX'
  | 'LINK'
  | 'ANNOUNCEMENT'
  | 'PRACTICE'
  | 'QUIZ'
  | 'VIDEO'
  | 'TEXT';

export interface LessonSummary {
  id: string;
  title: string;
  orderIndex: number;
  contentType: ActivityType;
  subtitle?: string;
  contentUrl?: string;
  bodyMarkdown?: string;
  isLocked: boolean;
  isCompleted: boolean;
  quizPassed: boolean;
  quizId?: string;
  assignmentId?: string;
  hasPassword?: boolean;
  password?: string;
}

export interface SectionSummary {
  id: string;
  title: string;
  orderIndex: number;
  isLocked: boolean;
  isExpanded: boolean;
  items: LessonSummary[];
}

export interface CourseDetail {
  id: string;
  courseCode: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  teacherName: string;
  progressPercentage: number;
  isEnrolled: boolean;
  sections: SectionSummary[];
  semesterName?: string | null;
  credits?: number;
  sectionCode?: string;
}

export interface CourseItem {
  id: string;
  courseCode: string;
  title: string;
  description: string;
  teacherName: string;
  progressPercentage: number;
  isEnrolled: boolean;
  accessPassword?: string;
  hasPassword?: boolean;
  lessonsCount: number;
  weightAttendance?: number;
  weightAssignments?: number;
  weightFinalExam?: number;
  credits?: number;
  sectionCode?: string;
  semesterName?: string | null;
  isCurrentSemester?: boolean;
}

export interface QuizOption {
  optionId: string;
  optionText: string;
}

export interface QuizQuestion {
  questionId: string;
  questionText: string;
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
  points: number;
  explanation?: string;
  options: QuizOption[];
}

export interface QuizDetail {
  quizId: string;
  lessonId: string;
  title: string;
  passingScore: number;
  timeLimitMinutes: number;
  remainingSeconds?: number | null;
  questions: QuizQuestion[];
}

export interface QuestionAnswer {
  questionId: string;
  selectedOptionIds: string[];
}

export interface SubmitQuizRequest {
  quizId: string;
  studentId: string;
  answers: QuestionAnswer[];
}

export interface SubmitQuizResponse {
  quizAttemptId: string;
  score: number;
  passingScore: number;
  isPassed: boolean;
  lessonProgressUpdated: boolean;
  message: string;
}

export interface SubmissionFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType?: string;
}

export interface SubmissionDetail {
  id: string;
  submissionText?: string;
  gitRepoUrl?: string;
  fileUrl?: string;
  status: 'DRAFT' | 'SUBMITTED' | 'LATE' | 'GRADED';
  grade?: number;
  feedback?: string;
  submittedAt: string;
  files: SubmissionFile[];
}

export interface AssignmentDetail {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  instructions: string;
  attachmentUrl?: string;
  dueDate: string;
  maxScore: number;
  allowGitRepo: boolean;
  allowedExtensions?: string;
  mySubmission?: SubmissionDetail;
}

export interface QuizReviewOption {
  optionId: string;
  optionText: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface QuizReviewQuestion {
  questionId: string;
  questionText: string;
  questionType: string;
  points: number;
  pointsEarned: number;
  isCorrect: boolean;
  explanation?: string;
  selectedOptionIds: string[];
  options: QuizReviewOption[];
}

export interface QuizReview {
  attemptId: string;
  quizId: string;
  title: string;
  attemptNumber: number;
  scoreAchieved: number;
  passingScore: number;
  maxScore: number;
  isPassed: boolean;
  submittedAt?: string;
  questions: QuizReviewQuestion[];
}

export interface QuizAttemptSummary {
  attemptId: string;
  quizId: string;
  attemptNumber: number;
  scoreAchieved: number;
  passingScore: number;
  maxScore: number;
  isPassed: boolean;
  submittedAt?: string;
}

export interface AdminDepartment {
  id: string;
  code: string;
  name: string;
  deanName: string;
  email: string;
  phone: string;
  officeLocation: string;
  description: string;
  majorsCount: number;
  majors?: { id: string; code: string; name: string }[];
  teachersCount: number;
  studentsCount: number;
  createdAt: string;
}

export interface AdminMajor {
  id: string;
  departmentId: string;
  departmentCode: string;
  departmentName: string;
  code: string;
  name: string;
  degreeLevel: string;
  totalCredits: number;
  durationYears: number;
  description: string;
  studentsCount: number;
  createdAt: string;
}



// ---------------------------------------------------------------- Học kỳ, điểm danh, kỳ thi, phúc khảo

export interface Semester {
  id: string;
  code: string;
  name: string;
  academicYear: string;
  termNo: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  courseCount: number;
}

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED';
export type ExamFormat = 'WRITTEN' | 'MCQ' | 'ORAL' | 'PROJECT';
export type AppealStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ExamSchedule {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  sectionCode: string;
  examDate: string;
  durationMinutes: number;
  room?: string | null;
  format: ExamFormat;
  note?: string | null;
}

export const EXAM_FORMAT_LABEL: Record<ExamFormat, string> = {
  WRITTEN: 'Tự luận',
  MCQ: 'Trắc nghiệm',
  ORAL: 'Vấn đáp',
  PROJECT: 'Đồ án / báo cáo',
};

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  PRESENT: 'Có mặt',
  LATE: 'Muộn',
  ABSENT: 'Vắng',
  EXCUSED: 'Có phép',
};
