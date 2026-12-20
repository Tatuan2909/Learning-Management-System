import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Save, Check, X, Lock } from 'lucide-react';
import api from '../../api/axios';
import { errorMessage, formatDateTime } from '../../api/semesters';
import { EXAM_FORMAT_LABEL, type ExamFormat, type ExamSchedule } from '../../types';
import { useTeacherDashboard } from './TeacherDashboardContext';
import type { GradeAppeal, StudentGradeRow } from './types';

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

interface ExamForm {
  examDate: string;
  durationMinutes: number;
  room: string;
  format: ExamFormat;
  note: string;
}

const APPEAL_LABEL: Record<GradeAppeal['status'], string> = { PENDING: 'Chờ xử lý', APPROVED: 'Đã chấp nhận', REJECTED: 'Không chấp nhận' };

export const CourseExamTab: React.FC = () => {
  const { courseTab, currentCourse, courseGradebookRows, setGradebookRows } = useTeacherDashboard();
  const courseId = currentCourse?.id;

  const [exam, setExam] = useState<ExamSchedule | null>(null);
  const [form, setForm] = useState<ExamForm | null>(null);
  const [savingExam, setSavingExam] = useState(false);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [savingScores, setSavingScores] = useState(false);
  const [bulkErrors, setBulkErrors] = useState<string[]>([]);
  const [appeals, setAppeals] = useState<GradeAppeal[]>([]);
  const [resolving, setResolving] = useState<{ appeal: GradeAppeal; approve: boolean } | null>(null);
  const [newScore, setNewScore] = useState('');
  const [responseText, setResponseText] = useState('');

  const refreshGradebook = useCallback(async () => {
    if (!courseId) return;
    const res = await api.get<StudentGradeRow[]>(`/teacher/courses/${courseId}/gradebook`);
    setGradebookRows((prev: StudentGradeRow[]) => [...prev.filter((r) => r.courseId !== courseId), ...(res.data || [])]);
  }, [courseId, setGradebookRows]);

  const load = useCallback(async () => {
    if (!courseId) return;
    try {
      const [examRes, appealRes] = await Promise.all([
        api.get<ExamSchedule | null>(`/teacher/courses/${courseId}/exam`),
        api.get<GradeAppeal[]>(`/teacher/courses/${courseId}/appeals`),
      ]);
      const e = examRes.data || null;
      setExam(e);
      setForm(
        e
          ? { examDate: toLocalInput(e.examDate), durationMinutes: e.durationMinutes, room: e.room ?? '', format: e.format, note: e.note ?? '' }
          : { examDate: '', durationMinutes: 90, room: '', format: 'WRITTEN', note: '' }
      );
      setAppeals(appealRes.data);
      await refreshGradebook();
    } catch (err) {
      alert(errorMessage(err));
    }
  }, [courseId, refreshGradebook]);

  useEffect(() => {
    if (courseTab === 'exam') load();
  }, [courseTab, load]);

  useEffect(() => {
    const next: Record<string, string> = {};
    courseGradebookRows.forEach((r) => {
      next[r.studentId] = r.isFinalized ? String(r.examScore) : '';
    });
    setScores(next);
  }, [courseGradebookRows]);

  if (courseTab !== 'exam' || !currentCourse || !form) return null;

  const locked = courseGradebookRows.some((r) => r.isLocked);
  const changed = courseGradebookRows.filter((r) => {
    const v = scores[r.studentId];
    if (v === '' || v === undefined) return false;
    return !r.isFinalized || Number(v) !== r.examScore;
  });

  const saveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExam(true);
    try {
      const res = await api.put<ExamSchedule>(`/teacher/courses/${courseId}/exam`, {
        examDate: new Date(form.examDate).toISOString(),
        durationMinutes: form.durationMinutes,
        room: form.room.trim() || null,
        format: form.format,
        note: form.note.trim() || null,
      });
      setExam(res.data);
      alert('Đã lưu lịch thi và gửi thông báo cho sinh viên');
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setSavingExam(false);
    }
  };

  const saveScores = async () => {
    const items = changed.map((r) => ({ studentId: r.studentId, examScore: Number(scores[r.studentId]) }));
    const bad = items.find((i) => Number.isNaN(i.examScore) || i.examScore < 0 || i.examScore > 10);
    if (bad) {
      alert('Điểm thi phải từ 0 đến 10');
      return;
    }
    setSavingScores(true);
    try {
      const res = await api.post<{ saved: number; errors: string[] }>(`/teacher/courses/${courseId}/gradebook/bulk`, items);
      setBulkErrors(res.data.errors);
      await refreshGradebook();
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setSavingScores(false);
    }
  };

  const openResolve = (appeal: GradeAppeal, approve: boolean) => {
    setResolving({ appeal, approve });
    setNewScore(approve ? String(appeal.oldExamScore) : '');
    setResponseText('');
  };

  const resolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolving) return;
    try {
      await api.post(`/teacher/appeals/${resolving.appeal.id}/resolve`, {
        approve: resolving.approve,
        newExamScore: resolving.approve ? Number(newScore) : null,
        response: responseText.trim() || null,
      });
      setResolving(null);
      await load();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const input = 'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500';
  const pending = appeals.filter((a) => a.status === 'PENDING');

  return (
    <div className="space-y-6 w-full">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Lịch thi */}
        <form onSubmit={saveExam} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 text-xs">
          <div>
            <h4 className="font-semibold text-slate-900 text-base flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-slate-500" /> Lịch thi kết thúc học phần
            </h4>
            <p className="text-slate-500 mt-0.5">
              {exam ? `${formatDateTime(exam.examDate)} · ${exam.room || 'chưa có phòng'}` : 'Chưa xếp lịch thi'}
            </p>
          </div>
          <label className="block">
            <span className="block font-medium text-slate-700 mb-1">Thời gian bắt đầu</span>
            <input type="datetime-local" required value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} className={input} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block font-medium text-slate-700 mb-1">Thời lượng (phút)</span>
              <input type="number" min={15} max={300} required value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} className={`${input} figure`} />
            </label>
            <label className="block">
              <span className="block font-medium text-slate-700 mb-1">Phòng</span>
              <input value={form.room} placeholder="P.A2-301" onChange={(e) => setForm({ ...form, room: e.target.value })} className={input} />
            </label>
          </div>
          <label className="block">
            <span className="block font-medium text-slate-700 mb-1">Hình thức</span>
            <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as ExamFormat })} className={input}>
              {(Object.keys(EXAM_FORMAT_LABEL) as ExamFormat[]).map((f) => <option key={f} value={f}>{EXAM_FORMAT_LABEL[f]}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="block font-medium text-slate-700 mb-1">Ghi chú cho sinh viên</span>
            <textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={input} />
          </label>
          <button type="submit" disabled={savingExam} className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50">
            {savingExam ? 'Đang lưu…' : exam ? 'Cập nhật lịch thi' : 'Xếp lịch thi'}
          </button>
        </form>

        {/* Nhập điểm thi cả lớp */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
            <div>
              <h4 className="font-semibold text-slate-900 text-base">Điểm thi cả lớp</h4>
              <p className="text-xs text-slate-500 mt-0.5">Chuyên cần và bài tập tự tính khi lưu. Thi dưới 5 điểm là F dù tổng kết đạt</p>
            </div>
            {locked ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600"><Lock className="w-3.5 h-3.5" /> Bảng điểm đã khóa</span>
            ) : (
              <button onClick={saveScores} disabled={changed.length === 0 || savingScores}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-40">
                <Save className="w-4 h-4" /> {savingScores ? 'Đang lưu…' : changed.length ? `Lưu ${changed.length} điểm` : 'Đã lưu'}
              </button>
            )}
          </div>
          {bulkErrors.length > 0 && (
            <div className="px-5 py-3 text-xs text-rose-700 bg-rose-50 border-b border-rose-100">{bulkErrors.join(' · ')}</div>
          )}
          <div className="max-h-[520px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="p-3">MSSV</th>
                  <th className="p-3">Họ và tên</th>
                  <th className="p-3 text-right">CC</th>
                  <th className="p-3 text-right">BT</th>
                  <th className="p-3 text-right w-28">Thi</th>
                  <th className="p-3 text-right">Tổng</th>
                  <th className="p-3 text-right">Chữ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courseGradebookRows.map((r) => {
                  const v = scores[r.studentId] ?? '';
                  const low = v !== '' && Number(v) < 5;
                  return (
                    <tr key={r.studentId}>
                      <td className="p-3 figure text-slate-600">{r.studentCode}</td>
                      <td className="p-3 text-slate-900">{r.fullName}</td>
                      <td className="p-3 figure text-right text-slate-600">{r.attendanceScore.toFixed(2)}</td>
                      <td className="p-3 figure text-right text-slate-600">{r.assignmentScore.toFixed(2)}</td>
                      <td className="p-2 text-right">
                        <input
                          type="number" min={0} max={10} step={0.25} value={v} disabled={locked || r.isLocked}
                          onChange={(e) => setScores({ ...scores, [r.studentId]: e.target.value })}
                          className={`figure w-20 px-2 py-1.5 text-right rounded-md border ${low ? 'border-rose-300 text-rose-700' : 'border-slate-200'} bg-slate-50 disabled:bg-transparent disabled:border-transparent`}
                        />
                      </td>
                      <td className="p-3 figure text-right font-medium text-slate-900">{r.isFinalized ? r.totalScore.toFixed(2) : '–'}</td>
                      <td className={`p-3 figure text-right font-medium ${r.isFinalized && r.letterGrade === 'F' ? 'text-rose-600' : 'text-slate-900'}`}>
                        {r.isFinalized ? r.letterGrade : '–'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Phúc khảo */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h4 className="font-semibold text-slate-900 text-base">Phúc khảo</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {pending.length ? `${pending.length} đơn chờ xử lý` : 'Không có đơn chờ'} · sinh viên gửi trong 7 ngày sau khi có điểm
          </p>
        </div>
        {appeals.length === 0 ? (
          <p className="p-5 text-xs text-slate-500">Chưa có đơn phúc khảo</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-xs">
            {appeals.map((a) => (
              <li key={a.id} className="p-5 flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">{a.fullName}</span>
                    <span className="figure text-slate-500">{a.studentCode}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{formatDateTime(a.createdAt)}</span>
                  </div>
                  <p className="text-slate-700">{a.reason}</p>
                  {a.response && <p className="text-slate-500">Phản hồi: {a.response}</p>}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="figure text-slate-900">
                      {a.oldExamScore.toFixed(2)}{a.newExamScore != null && a.status === 'APPROVED' ? ` → ${a.newExamScore.toFixed(2)}` : ''}
                    </div>
                    <div className={a.status === 'PENDING' ? 'text-amber-700' : a.status === 'APPROVED' ? 'text-emerald-700' : 'text-slate-500'}>
                      {APPEAL_LABEL[a.status]}
                    </div>
                  </div>
                  {a.status === 'PENDING' && (
                    <div className="flex gap-1.5">
                      <button onClick={() => openResolve(a, true)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Chấp nhận
                      </button>
                      <button onClick={() => openResolve(a, false)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Từ chối
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {resolving && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form onSubmit={resolve} className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 space-y-4 text-xs text-slate-900">
            <h3 className="font-semibold text-base">
              {resolving.approve ? 'Chấp nhận phúc khảo' : 'Không chấp nhận phúc khảo'} · {resolving.appeal.fullName}
            </h3>
            <p className="text-slate-600">Điểm thi hiện tại <span className="figure">{resolving.appeal.oldExamScore.toFixed(2)}</span></p>
            {resolving.approve && (
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Điểm thi sau phúc khảo</span>
                <input type="number" min={0} max={10} step={0.25} required value={newScore} onChange={(e) => setNewScore(e.target.value)} className={`${input} figure`} />
                <span className="block text-slate-500 mt-1">Điểm tổng kết được tính lại, kể cả khi bảng điểm đã khóa</span>
              </label>
            )}
            <label className="block">
              <span className="block font-medium text-slate-700 mb-1">Phản hồi cho sinh viên</span>
              <textarea rows={3} value={responseText} onChange={(e) => setResponseText(e.target.value)} className={input}
                placeholder={resolving.approve ? 'Chấm lại câu 4, cộng 1 điểm' : 'Đã chấm lại, kết quả giữ nguyên'} />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setResolving(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium">Hủy</button>
              <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">Xác nhận</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
