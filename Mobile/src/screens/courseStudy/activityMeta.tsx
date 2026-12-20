import React from 'react';
import { Feather } from '@expo/vector-icons';
import { ActivityType } from '../../types';

// Clean activity type label matching Web
export const getActivityTypeLabel = (type: ActivityType, subtitle?: string): string => {
  const typeMap: Record<ActivityType, string> = {
    QUIZ: 'Trắc nghiệm',
    PRACTICE: 'Bài tập thực hành',
    VIDEO: 'Video bài giảng',
    LECTURE: 'Bài giảng',
    PDF: 'Tài liệu PDF',
    DOCX: 'Tài liệu Word',
    LINK: 'Liên kết',
    SCORM: 'Bài giảng SCORM',
    TEXT: 'Bài đọc lý thuyết',
    ANNOUNCEMENT: 'Thông báo',
    OVERVIEW: 'Tổng quan'
  };
  return typeMap[type] || type;
};

export const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case 'VIDEO':
    case 'LECTURE':
    case 'SCORM':
      return <Feather name="play-circle" size={17} color="#2563EB" />;
    case 'PDF':
    case 'DOCX':
    case 'TEXT':
      return <Feather name="file-text" size={17} color="#0D9488" />;
    case 'PRACTICE':
      return <Feather name="edit-3" size={17} color="#EA580C" />;
    case 'QUIZ':
      return <Feather name="help-circle" size={17} color="#7C3AED" />;
    case 'LINK':
      return <Feather name="external-link" size={17} color="#2563EB" />;
    default:
      return <Feather name="book-open" size={17} color="#475569" />;
  }
};

export const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};
