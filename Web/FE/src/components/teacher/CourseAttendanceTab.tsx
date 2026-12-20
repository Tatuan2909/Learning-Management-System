import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Save, Trash2, RotateCcw } from 'lucide-react';
import api from '../../api/axios';
import { errorMessage } from '../../api/semesters';
import { ATTENDANCE_LABEL, type AttendanceStatus } from '../../types';
import { useTeacherDashboard } from './TeacherDashboardContext';
import type { AttendanceSessionSummary, StudentAttendanceSummary } from './types';

const CYCLE: AttendanceStatus[] = ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'];

// Ký hiệu trong ô: giống sổ điểm danh giấy, màu chỉ dùng để phân biệt trạng thái
const CELL: Record<AttendanceStatus, { mark: string; className: string }> = {
  PRESENT: { mark: '·', className: 'text-slate-400' },
  LATE: { mark: 'M', className: 'text-amber-700 bg-amber-50' },
  ABSENT: { mark: 'V', className: 'text-rose-700 bg-rose-50' },
  EXCUSED: { mark: 'P', className: 'text-sky-700 bg-sky-50' },
};

const shortDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const CourseAttendanceTab: React.FC = () => {
  const { courseTab, currentCourse } = useTeacherDashboard();
  const courseId = currentCourse?.id;

  const [sessions, setSessions] = useState<AttendanceSessionSummary[]>([]);
  const [students, setStudents] = useState<StudentAttendanceSummary[]>([]);
  // sessionId -> studentId -> trạng thái đã sửa, chưa lưu
  const [changes, setChanges] = useState<Record<string, Record<string, AttendanceStatus>>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newDate, setNewDate] = useState(todayInput());

  const load = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await api.get<{ sessions: AttendanceSessionSummary[]; students: StudentAttendanceSummary[] }>(
        `/teacher/courses/${courseId}/attendance`
      );
      setSessions(res.data.sessions);
      setStudents(res.data.students);
      setChanges({});
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseTab === 'attendance') load();
  }, [courseTab, load]);

  const pendingCount = useMemo(
    () => Object.values(changes).reduce((n, m) => n + Object.keys(m).length, 0),
    [changes]
  );

  if (courseTab !== 'attendance' || !currentCourse) return null;

  const statusOf = (sessionId: string, s: StudentAttendanceSummary): AttendanceStatus =>
    changes[sessionId]?.[s.studentId] ?? ((s.statuses[sessionId] as AttendanceStatus) || 'ABSENT');

  const cycle = (sessionId: string, s: StudentAttendanceSummary) => {
    const original = (s.statuses[sessionId] as AttendanceStatus) || 'ABSENT';
    const next = CYCLE[(CYCLE.indexOf(statusOf(sessionId, s)) + 1) % CYCLE.length];
    setChanges((prev) => {
      const forSession = { ...(prev[sessionId] || {}) };
      if (next === original) delete forSession[s.studentId];
      else forSession[s.studentId] = next;
      return { ...prev, [sessionId]: forSession };
    });
  };

  const markAllPresent = (sessionId: string) => {
    setChanges((prev) => {
      const forSession: Record<string, AttendanceStatus> = {};
      students.forEach((s) => {
        if (s.statuses[sessionId] !== 'PRESENT') forSession[s.studentId] = 'PRESENT';
      });
      return { ...prev, [sessionId]: forSession };
    });
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      for (const [sessionId, map] of Object.entries(changes)) {
        const items = Object.entries(map).map(([studentId, status]) => ({ studentId, status }));
        if (items.length) await api.put(`/teacher/courses/${courseId}/attendance/sessions/${sessionId}`, items);
      }
      await load();
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const addSession = async () => {
    try {
      // 07:30 giờ địa phương của ngày được chọn
      const date = new Date(`${newDate}T07:30:00`);
      await api.post(`/teacher/courses/${courseId}/attendance/sessions`, {
        sessionDate: date.toISOString(),
        weekNo: sessions.length + 1,
        title: `Buổi ${sessions.length + 1}`,
      });
      await load();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const removeSession = async (s: AttendanceSessionSummary) => {
    if (!confirm(`Xóa ${s.title} (${shortDate(s.sessionDate)})? Điểm danh của buổi này sẽ mất.`)) return;
    try {
      await api.delete(`/teacher/courses/${courseId}/attendance/sessions/${s.id}`);
      await load();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const scoreFor = (s: StudentAttendanceSummary) => {
    if (sessions.length === 0) return null;
    let credit = 0;
    sessions.forEach((x) => {
      const st = statusOf(x.id, s);
      credit += st === 'PRESENT' || st === 'EXCUSED' ? 1 : st === 'LATE' ? 0.5 : 0;
    });
    return Math.round((credit / sessions.length) * 1000) / 100;
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h4 className="font-semibold text-slate-900 text-base">Điểm danh</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Chuyên cần = (có mặt + có phép + muộn × 0,5) / số buổi × 10. Bấm vào ô để đổi trạng thái
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900" />
          <button onClick={addSession} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg inline-flex items-center gap-1.5">
            <CalendarPlus className="w-4 h-4" /> Thêm buổi
          </button>
          {pendingCount > 0 && (
            <button onClick={() => setChanges({})} className="px-3 py-2 text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" /> Hoàn tác
            </button>
          )}
          <button onClick={saveAll} disabled={pendingCount === 0 || saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-40">
            <Save className="w-4 h-4" />
            {saving ? 'Đang lưu…' : pendingCount > 0 ? `Lưu ${pendingCount} thay đổi` : 'Đã lưu'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-600 px-1">
        {CYCLE.map((st) => (
          <span key={st} className="inline-flex items-center gap-1.5">
            <span className={`figure w-5 h-5 inline-flex items-center justify-center rounded ${CELL[st].className}`}>{CELL[st].mark}</span>
            {ATTENDANCE_LABEL[st]}
          </span>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="p-3 font-semibold sticky left-0 bg-slate-50 min-w-[220px]">Sinh viên</th>
                {sessions.map((s) => (
                  <th key={s.id} className="p-2 font-medium text-center group min-w-[52px]">
                    <div className="figure text-slate-900">{shortDate(s.sessionDate)}</div>
                    <div className="text-slate-400 font-normal">{s.weekNo ? `T${s.weekNo}` : s.title}</div>
                    <div className="flex justify-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => markAllPresent(s.id)} title="Cả lớp có mặt" className="text-slate-400 hover:text-emerald-700">✓</button>
                      <button onClick={() => removeSession(s)} title="Xóa buổi" className="text-slate-400 hover:text-rose-600">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </th>
                ))}
                <th className="p-3 font-semibold text-right whitespace-nowrap">Vắng</th>
                <th className="p-3 font-semibold text-right whitespace-nowrap">Chuyên cần</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr><td colSpan={sessions.length + 3} className="p-6 text-center text-slate-500">Đang tải…</td></tr>
              )}
              {!loading && sessions.length === 0 && (
                <tr><td colSpan={3} className="p-6 text-center text-slate-500">Chưa có buổi điểm danh. Chuyên cần đang tính theo tiến độ học</td></tr>
              )}
              {!loading && students.map((s) => {
                const absent = sessions.filter((x) => statusOf(x.id, s) === 'ABSENT').length;
                const score = scoreFor(s);
                const warn = sessions.length > 0 && absent / sessions.length > 0.2;
                return (
                  <tr key={s.studentId} className="hover:bg-slate-50/60">
                    <td className="p-3 sticky left-0 bg-white">
                      <div className="font-medium text-slate-900">{s.fullName}</div>
                      <div className="figure text-slate-500">{s.studentCode}</div>
                    </td>
                    {sessions.map((x) => {
                      const st = statusOf(x.id, s);
                      const dirty = changes[x.id]?.[s.studentId] !== undefined;
                      return (
                        <td key={x.id} className="p-1 text-center">
                          <button
                            onClick={() => cycle(x.id, s)}
                            title={`${ATTENDANCE_LABEL[st]} · bấm để đổi`}
                            className={`figure w-8 h-8 rounded-md font-medium ${CELL[st].className} ${dirty ? 'ring-2 ring-blue-400' : ''} hover:ring-1 hover:ring-slate-300`}
                          >
                            {CELL[st].mark}
                          </button>
                        </td>
                      );
                    })}
                    <td className={`p-3 figure text-right ${warn ? 'text-rose-600 font-medium' : 'text-slate-600'}`}>{sessions.length ? absent : '–'}</td>
                    <td className="p-3 figure text-right font-medium text-slate-900">{score === null ? '–' : score.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-slate-500 px-1">Vắng quá 20% số buổi được tô đỏ</p>
    </div>
  );
};
