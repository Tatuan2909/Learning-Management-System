import React from 'react';
import {
  PlayCircle,
  FileText,
  MessageSquare,
  Box,
  HelpCircle,
  Award,
  Link as LinkIcon
} from 'lucide-react';
import { ActivityType } from './types';

// Helper to render activity icon
export const renderActivityIcon = (type: ActivityType, subtitle?: string) => {
  switch (type) {
    case 'OVERVIEW':
    case 'PDF':
      if (subtitle === 'PDF') {
        return (
          <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 font-semibold text-xs shadow-2xs">
            PDF
          </div>
        );
      }
      return (
        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
          <FileText className="w-4 h-4" />
        </div>
      );
    case 'SCORM':
      return (
        <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
          <Box className="w-4.5 h-4.5" />
        </div>
      );
    case 'VIDEO':
    case 'LECTURE':
      return (
        <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shadow-2xs">
          <PlayCircle className="w-4.5 h-4.5" />
        </div>
      );
    case 'DOCX':
      return (
        <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 font-semibold text-xs shadow-2xs">
          DOCX
        </div>
      );
    case 'LINK':
      return (
        <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 shadow-2xs">
          <LinkIcon className="w-4 h-4" />
        </div>
      );
    case 'ANNOUNCEMENT':
      return (
        <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shadow-2xs">
          <MessageSquare className="w-4 h-4" />
        </div>
      );
    case 'PRACTICE':
      return (
        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-2xs">
          <Award className="w-4 h-4" />
        </div>
      );
    case 'QUIZ':
      return (
        <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-2xs">
          <HelpCircle className="w-4 h-4" />
        </div>
      );
    default:
      return <FileText className="w-5 h-5 text-slate-400" />;
  }
};
