import React from 'react';
import {
  Check,
  Clock
} from 'lucide-react';
import { CurriculumItem } from './types';
import { getActivityTypeLabel } from './helpers';
import { renderActivityIcon } from './ActivityIcon';

interface ActivityHeaderCardProps {
  selectedActivity: CurriculumItem;
}

/* Activity Top Navigation Breadcrumb Card */
export const ActivityHeaderCard: React.FC<ActivityHeaderCardProps> = ({ selectedActivity }) => (
  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
    <div className="flex items-center gap-2.5 min-w-0">
      {renderActivityIcon(selectedActivity.type, selectedActivity.subtitle)}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
            {getActivityTypeLabel(selectedActivity.type)}
          </span>
          <span className="text-xs text-slate-400 font-medium">Hoạt động trong học phần</span>
        </div>
        <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate mt-0.5">
          {selectedActivity.title}
        </h2>
      </div>
    </div>

    <div className="flex items-center gap-2">
      <span
        className={`text-xs font-medium px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
          selectedActivity.isCompleted
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-amber-50 text-amber-700 border-amber-200'
        }`}
      >
        {selectedActivity.isCompleted ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {selectedActivity.type === 'PRACTICE'
                ? 'Đã nộp bài tập'
                : selectedActivity.type === 'QUIZ'
                ? 'Đã vượt qua bài kiểm tra'
                : 'Đã hoàn thành'}
            </span>
          </>
        ) : (
          <>
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {selectedActivity.type === 'PRACTICE'
                ? 'Chưa nộp bài'
                : selectedActivity.type === 'QUIZ'
                ? 'Chưa làm bài'
                : 'Chưa hoàn thành'}
            </span>
          </>
        )}
      </span>
    </div>
  </div>
);
