import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft, Wrench } from 'lucide-react';
import { AuthUser } from '../types';
import api from '../api/axios';

interface Props {
  onLoginSuccess: (user: AuthUser) => void;
  onBackToUserLogin: () => void;
}

export const AdminLoginPage: React.FC<Props> = ({ onLoginSuccess, onBackToUserLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');

  useEffect(() => {
    // Check system status
    api.get('/auth/system-status')
      .then((res) => {
        setIsMaintenance(res.data?.isMaintenance || false);
        setMaintenanceMessage(res.data?.message || '');
      })
      .catch((err) => {
        console.error('Lỗi kiểm tra trạng thái hệ thống:', err);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Vui lòng nhập đầy đủ Email và Mật khẩu Quản trị viên.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call dedicated admin-login endpoint
      const response = await api.post('/auth/admin-login', { email, password });
      const data = response.data;

      const user: AuthUser = {
        userId: data.userId,
        email: data.email,
        fullName: data.fullName,
        role: data.role as 'ADMIN' | 'TEACHER' | 'STUDENT',
        token: data.token,
        refreshToken: data.refreshToken,
        studentCode: data.studentCode,
        teacherCode: data.teacherCode
      };

      localStorage.setItem('access_token', user.token);
      localStorage.setItem('refresh_token', user.refreshToken);
      localStorage.setItem('user_info', JSON.stringify(user));

      onLoginSuccess(user);
    } catch (err: any) {
      console.error('Lỗi đăng nhập Quản trị viên:', err);
      const msg = err.response?.data?.message || 'Email hoặc mật khẩu Quản trị viên không chính xác.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="flex justify-center">
          <div className="p-2.5 bg-blue-600 rounded-xl">
            <ShieldCheck className="w-7 h-7 text-white" strokeWidth={1.5} />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-semibold text-slate-900">
          Hệ thống LMS
        </h2>
        <p className="mt-1 text-center text-xs sm:text-sm text-slate-500 font-medium">
          Cổng đăng nhập Quản trị viên
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-white border border-slate-200/80 py-8 px-6 shadow-sm rounded-2xl sm:px-10">
          {isMaintenance && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-xs">
              <Wrench className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <strong className="block font-medium text-amber-900">Hệ thống đang bảo trì</strong>
                <p className="mt-0.5 leading-relaxed">
                  Giảng viên và sinh viên tạm thời không đăng nhập được. Quản trị viên vẫn đăng nhập tại đây để quản lý hệ thống.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700 text-xs font-semibold">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Tên đăng nhập
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tài khoản quản trị"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Mật khẩu
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang xác thực...</span>
                </>
              ) : (
                <span>Đăng nhập vào hệ thống</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onBackToUserLogin}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Đăng nhập Giảng viên & Sinh viên</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
