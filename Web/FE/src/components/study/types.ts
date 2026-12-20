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
  | 'LECTURE'
  | 'TEXT';

export interface CurriculumItem {
  id: string;
  title: string;
  subtitle?: string;
  type: ActivityType;
  contentUrl?: string;
  isCompleted: boolean;
  isLocked: boolean;
  quizId?: string;
  assignmentId?: string;
  hasPassword?: boolean;
  password?: string;
  bodyMarkdown?: string;
}

export interface Section {
  id: string;
  title: string;
  description?: string[];
  isExpanded: boolean;
  isLocked: boolean;
  items: CurriculumItem[];
}

export interface SubmittedFileMeta {
  name: string;
  size: number;
  type: string;
  lastModified?: number;
  url?: string;
}

export interface PracticeSubmission {
  activityId: string;
  submissionId?: string;
  status: 'SUBMITTED';
  gradingStatus: 'PENDING' | 'GRADED';
  grade?: string;
  feedback?: string;
  submittedAt: string;
  files: SubmittedFileMeta[];
  note?: string;
  gitRepoUrl?: string;
}
