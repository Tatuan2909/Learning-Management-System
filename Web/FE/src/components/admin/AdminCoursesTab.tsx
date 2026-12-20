import React, { useEffect, useMemo, useState } from 'react';
import { PlusCircle, Edit3, Trash2, Archive, ArchiveRestore, LockOpen, X, Search } from 'lucide-react';
import api from '../../api/axios';
import { errorMessage } from '../../api/semesters';
import type { Semester } from '../../types';
import { useAdminDashboard } from './AdminDashboardContext';
import type { AdminCourse } from './types';

interface CourseForm {
  courseCode: string;
  title: string;
  department: string;
  teacherId: string;
  semesterId: string;
  credits: number;
  sectionCode: string;
  maxStudents: string;
  status: 'ACTIVE' | 'ARCHIVED';
}

const ALL = 'all';

// Lớp học phần: mỗi dòng là một lớp (mã học phần + mã lớp) trong một học kỳ
export const AdminCoursesTab: React.FC = () => {
  const { coursesList, setCoursesList, usersList, departmentsList } = useAdminDashboard();
  const teachers = useMemo(() => usersList.filter((u) => u.role === 'TEACHER'), [usersList]);

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterFilter, setSemesterFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<AdminCourse | 'new' | null>(null);
  const [form, setForm] = useState<CourseForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Semester[]>('/admin/semesters').then((res) => {
      setSemesters(res.data);
      const current = res.data.find((s) => s.isCurrent);
      setSemesterFilter(current?.id ?? ALL);
    });
  }, []);

  const reload = async () => {
    const res = await api.get<AdminCourse[]>('/admin/courses');
    setCoursesList(res.data || []);
  };

  const visible = coursesList.filter((c) => {
    if (semesterFilter && semesterFilter !== ALL && c.semesterId !== semesterFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || c.courseCode.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.teacherName.toLowerCase().includes(q);
  });

  const openNew = () => {
    const current = semesters.find((s) => s.isCurrent);
    setForm({
      courseCode: '',
      title: '',
      department: departmentsList[0]?.name ?? '',
      teacherId: teachers[0]?.id ?? '',
      semesterId: semesterFilter && semesterFilter !== ALL ? semesterFilter : current?.id ?? '',
      credits: 3,
      sectionCode: '',
      maxStudents: '',
      status: 'ACTIVE',
    });
    setError('');
    setEditing('new');
  };

  const openEdit = (c: AdminCourse) => {
    setForm({
      courseCode: c.courseCode,
      title: c.title,
      department: c.department,
      teacherId: c.teacherId,
      semesterId: c.semesterId ?? '',
      credits: c.credits,
      sectionCode: c.sectionCode,
      maxStudents: c.maxStudents ? String(c.maxStudents) : '',
      status: c.status,
    });
    setError('');
    setEditing(c);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError('');
    const body = {
      courseCode: form.courseCode.trim().toUpperCase(),
      title: form.title.trim(),
      department: form.department,
      teacherId: form.teacherId || null,
      semesterId: form.semesterId || null,
      credits: form.credits,
      sectionCode: form.sectionCode.trim() || null,
      maxStudents: form.maxStudents ? Number(form.maxStudents) : editing === 'new' ? null : 0,
      isPublished: form.status === 'ACTIVE',
    };
    try {
      if (editing === 'new') await api.post('/admin/courses', body);
      else if (editing) await api.put(`/admin/courses/${editing.id}`, body);
      setEditing(null);
      await reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (c: AdminCourse) => {
    try {
      await api.put(`/admin/courses/${c.id}`, { isPublished: c.status !== 'ACTIVE' });
      await reload();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const remove = async (c: AdminCourse) => {
    if (!confirm(`Xóa lớp ${c.courseCode}-${c.sectionCode}? Lớp đã có sinh viên sẽ được chuyển sang lưu trữ.`)) return;
    try {
      const res = await api.delete(`/admin/courses/${c.id}`);
      alert(res.data.message);
      await reload();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const unlockGrades = async (c: AdminCourse) => {
    if (!confirm(`Mở khóa bảng điểm lớp ${c.courseCode}-${c.sectionCode} để giảng viên sửa điểm?`)) return;
    try {
      const res = await api.post(`/admin/courses/${c.id}/gradebook/unlock`);
      alert(res.data.message);
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const input = 'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500';
  const totalCredits = visible.reduce((sum, c) => sum + c.credits, 0);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h3 className="font-semibold text-slate-900 text-lg">Lớp học phần</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            <span className="figure">{visible.length}</span> lớp · <span className="figure">{totalCredits}</span> tín chỉ · {' '}
            <span className="figure">{visible.reduce((s, c) => s + c.studentsCount, 0)}</span> lượt ghi danh
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900">
            <option value={ALL}>Tất cả học kỳ</option>
            {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}{s.isCurrent ? ' (hiện hành)' : ''}</option>)}
          </select>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm mã, tên, giảng viên"
              className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg w-56" />
          </div>
          <button onClick={openNew} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            <span>Mở lớp</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="p-4">Lớp</th>
                <th className="p-4">Học phần</th>
                <th className="p-4">Học kỳ</th>
                <th className="p-4 text-right">TC</th>
                <th className="p-4">Giảng viên</th>
                <th className="p-4 text-right">Sinh viên</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 && (
                <tr><td colSpan={8} className="p-6 text-center text-slate-500">Không có lớp nào</td></tr>
              )}
              {visible.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="p-4 figure font-medium text-slate-900 whitespace-nowrap">{c.courseCode}-{c.sectionCode}</td>
                  <td className="p-4">
                    <div className="font-medium text-slate-900">{c.title}</div>
                    <div className="text-slate-500">{c.department}</div>
                  </td>
                  <td className="p-4 text-slate-600">{c.semesterName ?? 'Chưa xếp'}</td>
                  <td className="p-4 figure text-right">{c.credits}</td>
                  <td className="p-4 text-slate-700">{c.teacherName}</td>
                  <td className="p-4 figure text-right whitespace-nowrap">
                    {c.studentsCount}{c.maxStudents ? <span className="text-slate-400">/{c.maxStudents}</span> : null}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      {c.status === 'ACTIVE' ? 'Đang mở' : 'Lưu trữ'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(c)} title="Sửa" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => unlockGrades(c)} title="Mở khóa bảng điểm" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <LockOpen className="w-4 h-4" />
                      </button>
                      <button onClick={() => toggleStatus(c)} title={c.status === 'ACTIVE' ? 'Lưu trữ' : 'Mở lại'}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        {c.status === 'ACTIVE' ? <Archive className="w-4 h-4" /> : <ArchiveRestore className="w-4 h-4" />}
                      </button>
                      <button onClick={() => remove(c)} title="Xóa" className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600">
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

      {editing && form && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form onSubmit={save} className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-sm p-6 text-slate-900 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-base">
                {editing === 'new' ? 'Mở lớp học phần' : `Sửa lớp ${editing.courseCode}-${editing.sectionCode}`}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Mã học phần</span>
                <input required placeholder="INT2210" value={form.courseCode}
                  onChange={(e) => setForm({ ...form, courseCode: e.target.value.toUpperCase() })} className={`${input} figure`} />
              </label>
              <label className="block col-span-2">
                <span className="block font-medium text-slate-700 mb-1">Tên học phần</span>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={input} />
              </label>
              <label className="block col-span-2">
                <span className="block font-medium text-slate-700 mb-1">Học kỳ</span>
                <select required value={form.semesterId} onChange={(e) => setForm({ ...form, semesterId: e.target.value })} className={input}>
                  <option value="" disabled>Chọn học kỳ</option>
                  {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Mã lớp</span>
                <input placeholder="Tự động" value={form.sectionCode} maxLength={10}
                  onChange={(e) => setForm({ ...form, sectionCode: e.target.value })} className={`${input} figure`} />
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Số tín chỉ</span>
                <input type="number" min={1} max={10} required value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} className={`${input} figure`} />
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Sĩ số tối đa</span>
                <input type="number" min={1} placeholder="Không giới hạn" value={form.maxStudents}
                  onChange={(e) => setForm({ ...form, maxStudents: e.target.value })} className={`${input} figure`} />
              </label>
              <label className="block">
                <span className="block font-medium text-slate-700 mb-1">Trạng thái</span>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CourseForm['status'] })} className={input}>
                  <option value="ACTIVE">Đang mở</option>
                  <option value="ARCHIVED">Lưu trữ</option>
                </select>
              </label>
              <label className="block col-span-3">
                <span className="block font-medium text-slate-700 mb-1">Giảng viên phụ trách</span>
                <select required value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} className={input}>
                  <option value="" disabled>Chọn giảng viên</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName} ({t.code || t.email})</option>)}
                </select>
              </label>
              <label className="block col-span-3">
                <span className="block font-medium text-slate-700 mb-1">Khoa</span>
                <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={input}>
                  <option value="">Không ghi</option>
                  {departmentsList.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </label>
            </div>

            {error && <p className="text-rose-600">{error}</p>}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg">Hủy</button>
              <button type="submit" disabled={saving} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50">
                {saving ? 'Đang lưu…' : editing === 'new' ? 'Mở lớp' : 'Lưu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
