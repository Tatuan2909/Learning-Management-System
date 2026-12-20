import React, { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import api from '../api/axios';
import { EXAM_FORMAT_LABEL, type ExamSchedule } from '../types';

const p2 = (n: number) => String(n).padStart(2, '0');

/** Lịch thi kết thúc học phần sắp tới của sinh viên đang đăng nhập. */
export const UpcomingExamsWidget: React.FC = () => {
  const [exams, setExams] = useState<ExamSchedule[] | null>(null);

  useEffect(() => {
    api.get<ExamSchedule[]>('/student/exams')
      .then((r) => setExams((r.data || []).filter((e) => new Date(e.examDate).getTime() > Date.now() - 3 * 3600_000)))
      .catch(() => setExams([]));
  }, []);

  if (!exams || exams.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
        <CalendarClock className="w-4 h-4 text-slate-500" /> Lịch thi sắp tới
      </h3>
      <ul className="divide-y divide-slate-100">
        {exams.map((e) => {
          const d = new Date(e.examDate);
          const days = Math.ceil((d.getTime() - Date.now()) / 86_400_000);
          return (
            <li key={e.courseId} className="py-3 first:pt-0 last:pb-0 flex gap-4">
              <div className="w-12 shrink-0 text-center">
                <div className="figure text-lg font-medium text-slate-900 leading-none">{p2(d.getDate())}</div>
                <div className="figure text-xs text-slate-500 mt-1">th{d.getMonth() + 1}</div>
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-medium text-slate-900 truncate">{e.courseTitle}</div>
                <div className="text-slate-500 mt-0.5">
                  <span className="figure">{p2(d.getHours())}:{p2(d.getMinutes())}</span> · {e.durationMinutes} phút · {e.room || 'chưa có phòng'} · {EXAM_FORMAT_LABEL[e.format]}
                </div>
                {e.note && <div className="text-slate-500 mt-0.5">{e.note}</div>}
              </div>
              <div className={`figure text-xs whitespace-nowrap ${days <= 3 ? 'text-rose-600' : 'text-slate-500'}`}>
                {days <= 0 ? 'Hôm nay' : `còn ${days} ngày`}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
