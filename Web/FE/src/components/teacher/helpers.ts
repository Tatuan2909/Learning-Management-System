import {
  BookOpen,
  FileText,
  Edit3,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import api from '../../api/axios';
import type { TeacherCourse, TeacherActivityType, TeacherSubmissionFile } from './types';

export const API_ORIGIN = (api.defaults.baseURL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
export const getSubmissionFileDownloadUrl = (file: TeacherSubmissionFile) =>
  file.fileUrl.startsWith('http') ? file.fileUrl : `${API_ORIGIN}/api/teacher/submission-files/${file.id}/download`;
export const getUploadedFileUrl = (fileUrl: string) =>
  fileUrl.startsWith('http') ? fileUrl : `${API_ORIGIN}${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;

export const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const courseHasEnrollmentPassword = (course: TeacherCourse) => Boolean((course.accessPassword || '').trim());
export const teacherActivityOrder: TeacherActivityType[] = ['LECTURE', 'DOCUMENT', 'PRACTICE', 'QUIZ'];
export const addableTeacherActivityTypes: TeacherActivityType[] = teacherActivityOrder;

export const mapToActivityCategory = (typeOrContentType: string): TeacherActivityType => {
  const t = (typeOrContentType || '').toUpperCase();
  if (t === 'LECTURE' || t === 'VIDEO' || t === 'SCORM' || t === 'OVERVIEW') return 'LECTURE';
  if (t === 'DOCUMENT' || t === 'PDF' || t === 'DOCX' || t === 'LINK') return 'DOCUMENT';
  if (t === 'PRACTICE') return 'PRACTICE';
  if (t === 'QUIZ') return 'QUIZ';
  if (t === 'FORUM' || t === 'ANNOUNCEMENT' || t === 'TEXT') return 'FORUM';
  return 'LECTURE';
};

export const getActivityMeta = (type: TeacherActivityType, isEn: boolean = false) => {
  switch (type) {
    case 'LECTURE':
      return {
        label: isEn ? 'Lecture / Video' : 'Bài giảng',
        icon: BookOpen,
        color: 'bg-blue-50 text-blue-700 border-blue-200'
      };
    case 'DOCUMENT':
      return {
        label: isEn ? 'Document' : 'Tài liệu',
        icon: FileText,
        color: 'bg-rose-50 text-rose-700 border-rose-200'
      };
    case 'PRACTICE':
      return {
        label: isEn ? 'Practice' : 'Luyện tập',
        icon: Edit3,
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
      };
    case 'QUIZ':
      return {
        label: isEn ? 'Quiz / Test' : 'Bài trắc nghiệm',
        icon: HelpCircle,
        color: 'bg-indigo-50 text-indigo-700 border-indigo-200'
      };
    case 'FORUM':
      return {
        label: isEn ? 'Discussion' : 'Diễn đàn',
        icon: MessageSquare,
        color: 'bg-amber-50 text-amber-700 border-amber-200'
      };
  }
};
