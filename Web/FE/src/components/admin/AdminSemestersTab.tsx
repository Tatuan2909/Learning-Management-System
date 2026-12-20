import React, { useEffect, useState } from 'react';
import { CalendarRange, PlusCircle, Edit3, Trash2, X } from 'lucide-react';
import api from '../../api/axios';
import { errorMessage, fetchCurrentSemester, formatDate } from '../../api/semesters';
import type { Semester } from '../../types';

interface SemesterForm {
  academicYear: string;
  termNo: number;
  startDate: string;
  endDate: string;
  name: string;
}

const TERM_LABEL: Record<number, string> = { 1: 'Học kỳ I', 2: 'Học kỳ II', 3: 'Học kỳ hè' };

/** Năm học kế tiếp từ học kỳ mới nhất, để biểu mẫu có sẵn giá trị hợp lý. */
const suggestNext = (list: Semester[]): SemesterForm => {
  const latest = [...list].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  if (!latest) {
    const y = new Date().getFullYear();
    return { academicYear: `${y}-${y + 1}`, termNo: 1, startDate: `${y}-08-15`, endDate: `${y + 1}-01-15`, name: '' };
  }
  const [y1] = latest.academicYear.split('-').map(Number);
  if (latest.termNo === 1) return { academicYear: latest.academicYear, termNo: 2, startDate: `${y1 + 1}-01-18`, endDate: `${y1 + 1}-06-13`, name: '' };
  return { academicYear: `${y1 + 1}-${y1 + 2}`, termNo: 1, startDate: `${y1 + 1}-08-15`, endDate: `${y1 + 2}-01-15`, name: '' };
};

export const AdminSemestersTab: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Semester | 'new' | null>(null);
  const [form, setForm] = useState<SemesterForm>(suggestNext([]));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.get<Semester[]>('/admin/semesters');
      setSemesters(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(suggestNext(semesters));
    setError('');
    setEditing('new');
  };

  const openEdit = (s: Semester) => {
    setForm({ academicYear: s.academicYear, termNo: s.termNo, startDate: s.startDate, endDate: s.endDate, name: s.name });
    setError('');
    setEditing(s);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = { ...form, name: form.name.trim() || null };
      if (editing === 'new') await api.post('/admin/semesters', body);
      else if (editing) await api.put(`/admin/semesters/${editing.id}`, body);
      setEditing(null);
      await load();
      fetchCurrentSemester(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const setCurrent = async (s: Semester) => {
    if (!confirm(`Đặt "${s.name}" làm học kỳ hiện hành? Sinh viên và giảng viên sẽ thấy học kỳ này trên trang chủ.`)) return;
    try {
      await api.post(`/admin/semesters/${s.id}/set-current`);
      await load();
      fetchCurrentSemester(true);
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const remove = async (s: Semester) => {
    if (!confirm(`Xóa "${s.name}"?`)) return;
    try {
      await api.delete(`/admin/semesters/${s.id}`);
      await load();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const input = 'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h3 className="font-semibold text-slate-900 text-lg">Học kỳ</h3>
          <p className="text-xs text-slate-500 mt-0.5">Mỗi lớp học phần thuộc một học kỳ. Học kỳ hiện hành dùng cho trang chủ, mở lớp mới và lịch thi</p>
        </div>
        <button onClick={openNew} className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2">
          <PlusCircle className="w-4 h-4" />
          <span>Thêm học kỳ</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="p-4">Mã</th>
                <th className="p-4">Học kỳ</th>
                <th className="p-4">Thời gian</th>
                <th className="p-4 text-right">Lớp học phần</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Đang tải…</td></tr>
              )}
              {!loading && semesters.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Chưa có học kỳ nào</td></tr>
              )}
              {semesters.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="p-4 figure text-slate-600">{s.code}</td>
                  <td className="p-4 font-medium text-slate-900">{s.name}</td>
                  <td className="p-4 figure text-slate-600 whitespace-nowrap">{formatDate(s.startDate)} – {formatDate(s.endDate)}</td>
                  <td className="p-4 figure text-right text-slate-900">{s.courseCount}</td>
                  <td className="p-4 text-center">
                    {s.isCurrent ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Hiện hành
                      </span>
                    ) : (
                      <button onClick={() => setCurrent(s)} className="text-slate-500 hover:text-blue-700 underline-offset-2 hover:underline">
                        Đặt làm hiện hành
                      </button>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => openEdit(s)} title="Sửa" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => remove(s)}
                        disabled={s.isCurrent || s.courseCount > 0}
                        title={s.isCurrent || s.courseCount > 0 ? 'Học kỳ hiện hành hoặc đã có lớp, không xóa được' : 'Xóa'}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form onSubmit={save} className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-sm p-6 text-slate-900 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <CalendarRange className="w-5 h-5 text-slate-500" />
                {editing === 'new' ? 'Thêm học kỳ' : 'Sửa học kỳ'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Năm học</span>
                <input required pattern="\d{4}-\d{4}" placeholder="2026-2027" value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value.trim() })} className={`${input} figure`} />
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Học kỳ</span>
                <select value={form.termNo} onChange={(e) => setForm({ ...form, termNo: Number(e.target.value) })} className={input}>
                  {[1, 2, 3].map((t) => <option key={t} value={t}>{TERM_LABEL[t]}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Bắt đầu</span>
                <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={input} />
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Kết thúc</span>
                <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={input} />
              </label>
            </div>
            <label className="block">
              <span className="block font-medium text-slate-700 mb-1">Tên hiển thị</span>
              <input placeholder={`${TERM_LABEL[form.termNo]} năm học ${form.academicYear.replace('-', '–')}`} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
              <span className="block text-slate-500 mt-1">Để trống để dùng tên mặc định</span>
            </label>
            {error && <p className="text-rose-600">{error}</p>}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg">Hủy</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50">
                {saving ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
