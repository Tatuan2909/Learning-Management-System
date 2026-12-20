import { useEffect, useState } from 'react';
import api from './axios';
import type { Semester } from '../types';

let cached: Promise<Semester | null> | null = null;

/** Học kỳ hiện hành do quản trị viên đặt; gọi API một lần cho cả phiên làm việc. */
export const fetchCurrentSemester = (refresh = false): Promise<Semester | null> => {
  if (!cached || refresh) {
    cached = api
      .get<Semester>('/semesters/current')
      .then((r) => r.data)
      .catch(() => {
        cached = null;
        return null;
      });
  }
  return cached;
};

/** userKey: đổi khi người dùng đăng nhập/đăng xuất để nạp lại; chưa có token thì không gọi API. */
export const useCurrentSemester = (userKey?: string | null): Semester | null => {
  const [semester, setSemester] = useState<Semester | null>(null);
  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      setSemester(null);
      return;
    }
    let alive = true;
    fetchCurrentSemester().then((s) => alive && setSemester(s));
    return () => {
      alive = false;
    };
  }, [userKey]);
  return semester;
};

/** "2026-12-25T00:30:00Z" -> "07:30 · 25/12/2026" theo giờ máy người dùng. */
export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())} · ${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const formatDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const errorMessage = (err: any, fallback = 'Có lỗi xảy ra'): string =>
  err?.response?.data?.message || err?.message || fallback;
