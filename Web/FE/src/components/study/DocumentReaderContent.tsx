import React from 'react';
import { CurriculumItem } from './types';
import { getActivityTypeLabel } from './helpers';

export const renderDocumentReaderContent = (item: CurriculumItem) => {
  return (
    <div className="space-y-6 text-left">
      <div className="border-b border-slate-200 pb-5 text-center">
        <p className="text-xs font-semibold text-blue-700 ">
          Tài liệu học phần • {getActivityTypeLabel(item.type)}
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-2 ">
          {item.title}
        </h2>
        {item.subtitle && !['TRẮC NGHIỆM', 'THỰC HÀNH', 'PDF', 'DOCX', 'VIDEO', 'SCORM', 'TÀI LIỆU'].includes(item.subtitle.trim().toUpperCase()) && (
          <p className="text-xs text-slate-500 mt-1">{item.subtitle}</p>
        )}
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
        {item.bodyMarkdown ? (
          <div className="prose prose-slate max-w-none text-slate-800 text-sm leading-relaxed whitespace-pre-line">
            {item.bodyMarkdown}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm italic">
            Chưa có nội dung văn bản cho bài học này. Bạn có thể xem hoặc tải tài liệu đính kèm bên trên.
          </div>
        )}
      </div>
    </div>
  );
};
