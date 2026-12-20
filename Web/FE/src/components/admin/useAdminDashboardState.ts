import React, { useState, useEffect } from 'react';
import { Users, Lock, Search, Filter, Settings } from 'lucide-react';
import { AdminDepartment, AdminMajor } from '../../types';
import api from '../../api/axios';
import { ManagedUser, AdminCourse, AuditLog } from './types';

// State, data loading and handlers of the admin dashboard (moved verbatim from AdminDashboard.tsx)
export const useAdminDashboardState = () => {
  // Search & Filter for Users
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'STUDENT' | 'TEACHER' | 'ADMIN'>('ALL');

  // Add User Modal State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const [newUserCode, setNewUserCode] = useState('');
  const [newUserClass, setNewUserClass] = useState('');

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserRole, setEditUserRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const [editUserCode, setEditUserCode] = useState('');
  const [editUserClass, setEditUserClass] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  // Reset Password Modal State
  const [resettingUser, setResettingUser] = useState<ManagedUser | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Dynamic state loaded from real database
  const [usersList, setUsersList] = useState<ManagedUser[]>([]);
  const [coursesList, setCoursesList] = useState<AdminCourse[]>([]);
  const [departmentsList, setDepartmentsList] = useState<AdminDepartment[]>([]);
  const [majorsList, setMajorsList] = useState<AdminMajor[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [overviewMetrics, setOverviewMetrics] = useState<{
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalSubmissions: number;
    totalDepartments?: number;
    totalMajors?: number;
  } | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(false);

  // Departments & Majors search/filter
  const [deptSearchTerm, setDeptSearchTerm] = useState('');
  const [majorSearchTerm, setMajorSearchTerm] = useState('');
  const [selectedDeptFilterForMajors, setSelectedDeptFilterForMajors] = useState<string>('ALL');

  // Add/Edit Department Modal State
  const [showAddDeptModal, setShowAddDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState<AdminDepartment | null>(null);
  const [deptCodeInput, setDeptCodeInput] = useState('');
  const [deptNameInput, setDeptNameInput] = useState('');
  const [deptDeanInput, setDeptDeanInput] = useState('');
  const [deptEmailInput, setDeptEmailInput] = useState('');
  const [deptPhoneInput, setDeptPhoneInput] = useState('');
  const [deptLocationInput, setDeptLocationInput] = useState('');
  const [deptDescInput, setDeptDescInput] = useState('');
  const [savingDept, setSavingDept] = useState(false);

  // Add/Edit Major Modal State
  const [showAddMajorModal, setShowAddMajorModal] = useState(false);
  const [editingMajor, setEditingMajor] = useState<AdminMajor | null>(null);
  const [majorDeptIdInput, setMajorDeptIdInput] = useState('');
  const [majorCodeInput, setMajorCodeInput] = useState('');
  const [majorNameInput, setMajorNameInput] = useState('');
  const [majorDegreeInput, setMajorDegreeInput] = useState('Đại học Chính quy');
  const [majorCreditsInput, setMajorCreditsInput] = useState(135);
  const [majorYearsInput, setMajorYearsInput] = useState(4.0);
  const [majorDescInput, setMajorDescInput] = useState('');
  const [savingMajor, setSavingMajor] = useState(false);

  // Fetch admin overview and datasets from real SQL database
  const fetchAdminData = async () => {
    try {
      setLoadingData(true);
      const [overviewRes, usersRes, deptsRes, majorsRes, coursesRes, logsRes, maintRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get<ManagedUser[]>('/admin/users'),
        api.get<AdminDepartment[]>('/admin/departments'),
        api.get<AdminMajor[]>('/admin/majors'),
        api.get<AdminCourse[]>('/admin/courses'),
        api.get<AuditLog[]>('/admin/logs'),
        api.get('/admin/maintenance').catch(() => ({ data: { isMaintenance: false } }))
      ]);

      setOverviewMetrics(overviewRes.data);
      const users: ManagedUser[] = Array.isArray(usersRes.data) ? usersRes.data : ((usersRes.data as any)?.items || []);
      const depts = deptsRes.data || [];
      setUsersList(users);
      setDepartmentsList(depts);
      setMajorsList(majorsRes.data || []);
      setCoursesList(coursesRes.data || []);
      const logs: AuditLog[] = Array.isArray(logsRes.data) ? logsRes.data : ((logsRes.data as any)?.items || []);
      setAuditLogs(logs);
      if (maintRes?.data?.isMaintenance !== undefined) {
        setMaintenanceMode(Boolean(maintRes.data.isMaintenance));
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu Quản trị từ CSDL:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggleMaintenance = async () => {
    const nextMode = !maintenanceMode;
    try {
      const res = await api.post('/admin/maintenance', {
        isMaintenance: nextMode,
        message: nextMode
          ? 'Hệ thống đang trong chế độ bảo trì định kỳ để nâng cấp cơ sở dữ liệu. Sinh viên và Giảng viên tạm thời không thể đăng nhập. Vui lòng quay lại sau.'
          : ''
      });
      setMaintenanceMode(res.data.isMaintenance);
      if (res.data.isMaintenance) {
        alert('Đã BẬT chế độ bảo trì hệ thống! Sinh viên và giảng viên sẽ không thể đăng nhập cho đến khi bảo trì hoàn tất.');
      } else {
        alert('Đã TẮT chế độ bảo trì hệ thống! Hệ thống đã mở lại hoạt động bình thường cho toàn bộ người dùng.');
      }
    } catch (err: any) {
      alert('Lỗi cập nhật chế độ bảo trì: ' + (err.response?.data?.message || err.message));
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Handle Add User into database
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserCode) {
      alert('Vui lòng điền đầy đủ Họ tên, Email và Mã định danh!');
      return;
    }

    try {
      const res = await api.post<ManagedUser>('/admin/users', {
        fullName: newUserName,
        email: newUserEmail,
        role: newUserRole,
        code: newUserCode,
        departmentOrClass: newUserClass || (newUserRole === 'STUDENT' ? 'CNTT-K65' : 'Khoa CNTT')
      });

      setUsersList([res.data, ...usersList]);
      setShowAddUserModal(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserCode('');
      setNewUserClass('');

      alert(`Tạo người dùng ${res.data.fullName} vào CSDL thành công!`);
    } catch (err: any) {
      alert('Lỗi tạo người dùng: ' + (err.response?.data?.message || err.message));
    }
  };

  // Toggle User Lock in database
  const toggleUserLock = async (userId: string) => {
    try {
      const res = await api.post<{ id: string; status: 'ACTIVE' | 'LOCKED' }>(
        `/admin/users/${userId}/toggle-status`
      );
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: res.data.status } : u))
      );
    } catch (err) {
      console.error('Lỗi thay đổi trạng thái người dùng:', err);
    }
  };

  const handleStartEditUser = (u: ManagedUser) => {
    setEditingUser(u);
    setEditUserName(u.fullName);
    setEditUserEmail(u.email);
    setEditUserRole(u.role);
    setEditUserCode(u.code);
    setEditUserClass(u.departmentOrClass);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      setSavingUser(true);
      const res = await api.put(`/admin/users/${editingUser.id}`, {
        fullName: editUserName,
        email: editUserEmail,
        role: editUserRole,
        code: editUserCode,
        departmentOrClass: editUserClass
      });

      setUsersList((prev) =>
        prev.map((u) => (u.id === editingUser.id ? { ...u, ...res.data } : u))
      );
      setEditingUser(null);
      alert('Đã cập nhật thông tin người dùng thành công vào CSDL!');
    } catch (err: any) {
      alert('Lỗi cập nhật: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingUser(false);
    }
  };

  const handleStartResetPassword = (u: ManagedUser) => {
    setResettingUser(u);
    setNewPasswordInput('');
  };

  const handleExecuteResetPassword = async () => {
    if (!resettingUser) return;
    try {
      setSavingPassword(true);
      const res = await api.post(`/admin/users/${resettingUser.id}/reset-password`, {
        newPassword: newPasswordInput.trim() || undefined
      });
      alert(res.data.message || `Đã đặt lại mật khẩu thành công!`);
      setResettingUser(null);
      setNewPasswordInput('');
    } catch (err: any) {
      alert('Lỗi đặt lại mật khẩu: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingPassword(false);
    }
  };

  // Department Handlers
  const handleOpenAddDept = () => {
    setEditingDept(null);
    setDeptCodeInput('');
    setDeptNameInput('');
    setDeptDeanInput('');
    setDeptEmailInput('');
    setDeptPhoneInput('');
    setDeptLocationInput('');
    setDeptDescInput('');
    setShowAddDeptModal(true);
  };

  const handleOpenEditDept = (dept: AdminDepartment) => {
    setEditingDept(dept);
    setDeptCodeInput(dept.code);
    setDeptNameInput(dept.name);
    setDeptDeanInput(dept.deanName || '');
    setDeptEmailInput(dept.email || '');
    setDeptPhoneInput(dept.phone || '');
    setDeptLocationInput(dept.officeLocation || '');
    setDeptDescInput(dept.description || '');
    setShowAddDeptModal(true);
  };

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptCodeInput.trim() || !deptNameInput.trim()) {
      alert('Vui lòng điền đầy đủ Mã Khoa và Tên Khoa!');
      return;
    }

    try {
      setSavingDept(true);
      if (editingDept) {
        const res = await api.put(`/admin/departments/${editingDept.id}`, {
          code: deptCodeInput.trim(),
          name: deptNameInput.trim(),
          deanName: deptDeanInput.trim(),
          email: deptEmailInput.trim(),
          phone: deptPhoneInput.trim(),
          officeLocation: deptLocationInput.trim(),
          description: deptDescInput.trim()
        });
        setDepartmentsList((prev) =>
          prev.map((d) => (d.id === editingDept.id ? { ...d, ...res.data } : d))
        );
        alert('Cập nhật thông tin Khoa thành công!');
      } else {
        const res = await api.post<AdminDepartment>('/admin/departments', {
          code: deptCodeInput.trim(),
          name: deptNameInput.trim(),
          deanName: deptDeanInput.trim(),
          email: deptEmailInput.trim(),
          phone: deptPhoneInput.trim(),
          officeLocation: deptLocationInput.trim(),
          description: deptDescInput.trim()
        });
        setDepartmentsList([res.data, ...departmentsList]);
        alert('Thêm Khoa mới vào CSDL thành công!');
      }
      setShowAddDeptModal(false);
    } catch (err: any) {
      alert('Lỗi lưu Khoa: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDepartment = async (dept: AdminDepartment) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa Khoa "${dept.name}" (${dept.code}) khỏi hệ thống?`)) return;
    try {
      await api.delete(`/admin/departments/${dept.id}`);
      setDepartmentsList((prev) => prev.filter((d) => d.id !== dept.id));
      alert(`Đã xóa Khoa ${dept.name} thành công!`);
    } catch (err: any) {
      alert('Lỗi xóa Khoa: ' + (err.response?.data?.message || err.message));
    }
  };

  // Major Handlers
  const handleOpenAddMajor = () => {
    setEditingMajor(null);
    setMajorDeptIdInput(departmentsList[0]?.id || '');
    setMajorCodeInput('');
    setMajorNameInput('');
    setMajorDegreeInput('Đại học Chính quy');
    setMajorCreditsInput(135);
    setMajorYearsInput(4.0);
    setMajorDescInput('');
    setShowAddMajorModal(true);
  };

  const handleOpenEditMajor = (major: AdminMajor) => {
    setEditingMajor(major);
    setMajorDeptIdInput(major.departmentId);
    setMajorCodeInput(major.code);
    setMajorNameInput(major.name);
    setMajorDegreeInput(major.degreeLevel || 'Đại học Chính quy');
    setMajorCreditsInput(major.totalCredits || 135);
    setMajorYearsInput(major.durationYears || 4.0);
    setMajorDescInput(major.description || '');
    setShowAddMajorModal(true);
  };

  const handleSaveMajor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!majorDeptIdInput || !majorCodeInput.trim() || !majorNameInput.trim()) {
      alert('Vui lòng chọn Khoa trực thuộc và điền đầy đủ Mã ngành, Tên ngành!');
      return;
    }

    try {
      setSavingMajor(true);
      if (editingMajor) {
        const res = await api.put(`/admin/majors/${editingMajor.id}`, {
          departmentId: majorDeptIdInput,
          code: majorCodeInput.trim(),
          name: majorNameInput.trim(),
          degreeLevel: majorDegreeInput.trim(),
          totalCredits: Number(majorCreditsInput),
          durationYears: Number(majorYearsInput),
          description: majorDescInput.trim()
        });
        setMajorsList((prev) =>
          prev.map((m) => (m.id === editingMajor.id ? { ...m, ...res.data } : m))
        );
        alert('Cập nhật Chuyên ngành thành công!');
      } else {
        const res = await api.post<AdminMajor>('/admin/majors', {
          departmentId: majorDeptIdInput,
          code: majorCodeInput.trim(),
          name: majorNameInput.trim(),
          degreeLevel: majorDegreeInput.trim(),
          totalCredits: Number(majorCreditsInput),
          durationYears: Number(majorYearsInput),
          description: majorDescInput.trim()
        });
        setMajorsList([res.data, ...majorsList]);
        alert('Thêm Chuyên ngành mới vào CSDL thành công!');
      }
      setShowAddMajorModal(false);
      // Refresh departments to update majorsCount
      api.get<AdminDepartment[]>('/admin/departments').then((r) => setDepartmentsList(r.data || []));
    } catch (err: any) {
      alert('Lỗi lưu Chuyên ngành: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingMajor(false);
    }
  };

  const handleDeleteMajor = async (major: AdminMajor) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa Chuyên ngành "${major.name}" (${major.code})?`)) return;
    try {
      await api.delete(`/admin/majors/${major.id}`);
      setMajorsList((prev) => prev.filter((m) => m.id !== major.id));
      alert(`Đã xóa Chuyên ngành ${major.name} thành công!`);
      // Refresh departments to update majorsCount
      api.get<AdminDepartment[]>('/admin/departments').then((r) => setDepartmentsList(r.data || []));
    } catch (err: any) {
      alert('Lỗi xóa Chuyên ngành: ' + (err.response?.data?.message || err.message));
    }
  };

  // Filtered Departments
  const filteredDepartments = departmentsList.filter((d) => {
    return (
      d.name.toLowerCase().includes(deptSearchTerm.toLowerCase()) ||
      d.code.toLowerCase().includes(deptSearchTerm.toLowerCase()) ||
      d.deanName.toLowerCase().includes(deptSearchTerm.toLowerCase())
    );
  });

  // Filtered Majors
  const filteredMajors = majorsList.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(majorSearchTerm.toLowerCase()) ||
      m.code.toLowerCase().includes(majorSearchTerm.toLowerCase()) ||
      m.departmentName.toLowerCase().includes(majorSearchTerm.toLowerCase());

    if (selectedDeptFilterForMajors === 'ALL') return matchesSearch;
    return matchesSearch && m.departmentId === selectedDeptFilterForMajors;
  });

  // Filtered Users
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.code.toLowerCase().includes(userSearchTerm.toLowerCase());

    if (roleFilter === 'ALL') return matchesSearch;
    return matchesSearch && u.role === roleFilter;
  });

  return {
    userSearchTerm,
    setUserSearchTerm,
    roleFilter,
    setRoleFilter,
    showAddUserModal,
    setShowAddUserModal,
    newUserName,
    setNewUserName,
    newUserEmail,
    setNewUserEmail,
    newUserRole,
    setNewUserRole,
    newUserCode,
    setNewUserCode,
    newUserClass,
    setNewUserClass,
    editingUser,
    setEditingUser,
    editUserName,
    setEditUserName,
    editUserEmail,
    setEditUserEmail,
    editUserRole,
    setEditUserRole,
    editUserCode,
    setEditUserCode,
    editUserClass,
    setEditUserClass,
    savingUser,
    setSavingUser,
    resettingUser,
    setResettingUser,
    newPasswordInput,
    setNewPasswordInput,
    savingPassword,
    setSavingPassword,
    maintenanceMode,
    setMaintenanceMode,
    usersList,
    setUsersList,
    coursesList,
    setCoursesList,
    departmentsList,
    setDepartmentsList,
    majorsList,
    setMajorsList,
    auditLogs,
    setAuditLogs,
    overviewMetrics,
    setOverviewMetrics,
    loadingData,
    setLoadingData,
    deptSearchTerm,
    setDeptSearchTerm,
    majorSearchTerm,
    setMajorSearchTerm,
    selectedDeptFilterForMajors,
    setSelectedDeptFilterForMajors,
    showAddDeptModal,
    setShowAddDeptModal,
    editingDept,
    setEditingDept,
    deptCodeInput,
    setDeptCodeInput,
    deptNameInput,
    setDeptNameInput,
    deptDeanInput,
    setDeptDeanInput,
    deptEmailInput,
    setDeptEmailInput,
    deptPhoneInput,
    setDeptPhoneInput,
    deptLocationInput,
    setDeptLocationInput,
    deptDescInput,
    setDeptDescInput,
    savingDept,
    setSavingDept,
    showAddMajorModal,
    setShowAddMajorModal,
    editingMajor,
    setEditingMajor,
    majorDeptIdInput,
    setMajorDeptIdInput,
    majorCodeInput,
    setMajorCodeInput,
    majorNameInput,
    setMajorNameInput,
    majorDegreeInput,
    setMajorDegreeInput,
    majorCreditsInput,
    setMajorCreditsInput,
    majorYearsInput,
    setMajorYearsInput,
    majorDescInput,
    setMajorDescInput,
    savingMajor,
    setSavingMajor,
    fetchAdminData,
    handleToggleMaintenance,
    handleAddUser,
    toggleUserLock,
    handleStartEditUser,
    handleUpdateUser,
    handleStartResetPassword,
    handleExecuteResetPassword,
    handleOpenAddDept,
    handleOpenEditDept,
    handleSaveDepartment,
    handleDeleteDepartment,
    handleOpenAddMajor,
    handleOpenEditMajor,
    handleSaveMajor,
    handleDeleteMajor,
    filteredDepartments,
    filteredMajors,
    filteredUsers,
  };
};

export type AdminDashboardState = ReturnType<typeof useAdminDashboardState>;
