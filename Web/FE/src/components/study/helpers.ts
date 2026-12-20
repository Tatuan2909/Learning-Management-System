import { ActivityType, CurriculumItem } from './types';

export const getQuizAccessKey = (item: CurriculumItem) => item.quizId || item.id;

// Video và tài liệu (PDF, DOCX, TEXT, LINK...) tự động hoàn thành khi vào xem
// Luyện tập (PRACTICE) và trắc nghiệm (QUIZ) phải làm/nộp thì mới hoàn thành
export const isAutoCompletedOnView = (type: ActivityType): boolean => {
  return type !== 'PRACTICE' && type !== 'QUIZ';
};

export const isPracticeOrQuiz = (type: ActivityType): boolean => {
  return type === 'PRACTICE' || type === 'QUIZ';
};

export const getActivityTypeLabel = (type: ActivityType, subtitle?: string): string => {
  const typeMap: Record<ActivityType, string> = {
    QUIZ: 'Trắc nghiệm',
    PRACTICE: 'Thực hành',
    VIDEO: 'Video bài giảng',
    LECTURE: 'Bài giảng',
    PDF: 'Tài liệu PDF',
    DOCX: 'Tài liệu Word',
    LINK: 'Liên kết',
    SCORM: 'Bài giảng SCORM',
    TEXT: 'Bài đọc',
    ANNOUNCEMENT: 'Thông báo',
    OVERVIEW: 'Tổng quan'
  };

  const baseLabel = typeMap[type] || type;
  if (!subtitle) return baseLabel;

  const normalizedSub = subtitle.trim().toUpperCase();
  const isRedundant =
    normalizedSub === type.toUpperCase() ||
    (type === 'QUIZ' && (normalizedSub.includes('TR') && normalizedSub.includes('NGHI') || normalizedSub.includes('QUIZ') || normalizedSub.includes('?'))) ||
    (type === 'PRACTICE' && (normalizedSub.includes('THỰC HÀNH') || normalizedSub.includes('TH?C') || normalizedSub.includes('PRACTICE'))) ||
    (normalizedSub === 'TRẮC NGHIỆM' && type === 'QUIZ') ||
    (normalizedSub === 'THỰC HÀNH' && type === 'PRACTICE') ||
    (normalizedSub === 'VIDEO' && type === 'VIDEO') ||
    (normalizedSub === 'BÀI GIẢNG' && type === 'LECTURE') ||
    (normalizedSub === 'PDF' && type === 'PDF') ||
    (normalizedSub === 'DOCX' && type === 'DOCX') ||
    (normalizedSub === 'SCORM' && type === 'SCORM') ||
    (normalizedSub === 'TÀI LIỆU' && (type === 'PDF' || type === 'DOCX'));

  if (isRedundant) {
    return baseLabel;
  }

  // Loại bỏ các ký tự dấu hỏi chấm ? bị lỗi encoding nếu có
  const cleanSubtitle = subtitle.trim().replace(/\?/g, '');
  return cleanSubtitle ? `${baseLabel} • ${cleanSubtitle}` : baseLabel;
};

// Practice helper functions
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
