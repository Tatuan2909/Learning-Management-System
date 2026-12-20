import React from 'react';
import api from '../../api/axios';
import { addableTeacherActivityTypes, mapToActivityCategory } from './helpers';
import type { TeacherCourse, TeacherActivityType, TeacherLesson, CourseStudent, StudentGradeRow, TeacherAnnouncement, CourseTab } from './types';
import type { TeacherDashboardCore } from './useTeacherDashboardCore';

// Event handlers of the TeacherDashboard (moved verbatim from TeacherDashboard.tsx).
export const useTeacherDashboardHandlers = (core: TeacherDashboardCore) => {
  const {
    t,
    setMainTab,
    setSelectedCourseId,
    setCourseTab,
    courses,
    setCourses,
    lessons,
    setLessons,
    studentsList,
    setStudentsList,
    submissions,
    setSubmissions,
    setGradebookRows,
    announcements,
    setAnnouncements,
    teacherId,
    fetchTeacherOverview,
    setShowAddCourseModal,
    newCourseCode,
    setNewCourseCode,
    newCourseTitle,
    setNewCourseTitle,
    setPasswordCourseId,
    coursePasswordDraft,
    setCoursePasswordDraft,
    setShowCoursePasswordModal,
    setShowAddLessonModal,
    newLessonWeek,
    setNewLessonWeek,
    newLessonType,
    setNewLessonType,
    newLessonTitle,
    setNewLessonTitle,
    newLessonDuration,
    setNewLessonDuration,
    newLessonUrl,
    setNewLessonUrl,
    newLessonDescription,
    setNewLessonDescription,
    newLessonPassword,
    setNewLessonPassword,
    newLessonDueDate,
    setNewLessonDueDate,
    newLessonIsUnlocked,
    setNewLessonIsUnlocked,
    newLessonFile,
    setNewLessonFile,
    setIsNewLessonDragOver,
    setIsUploadingDocument,
    setShowEditLessonModal,
    editingLesson,
    setEditingLesson,
    editLessonWeek,
    setEditLessonWeek,
    editLessonType,
    setEditLessonType,
    editLessonTitle,
    setEditLessonTitle,
    editLessonDuration,
    setEditLessonDuration,
    editLessonUrl,
    setEditLessonUrl,
    editLessonDescription,
    setEditLessonDescription,
    editLessonPassword,
    setEditLessonPassword,
    editLessonDueDate,
    setEditLessonDueDate,
    editLessonIsUnlocked,
    setEditLessonIsUnlocked,
    editLessonFile,
    setEditLessonFile,
    setIsEditLessonDragOver,
    setShowAddStudentModal,
    newStudentCode,
    setNewStudentCode,
    newStudentName,
    setNewStudentName,
    newStudentEmail,
    setNewStudentEmail,
    newStudentClass,
    setNewStudentClass,
    editingGradeRow,
    setEditingGradeRow,
    editAttScore,
    editAssScore,
    editExamScore,
    setSavingGrade,
    setShowImportStudentsModal,
    importCsvText,
    setImportCsvText,
    setImportingStudents,
    setEditingSubId,
    tempGrade,
    tempFeedback,
    annTitle,
    setAnnTitle,
    annContent,
    setAnnContent,
    annPinned,
    setAnnPinned,
    currentCourse,
    passwordEditingCourse,
    courseWeekNumbers,
    courseGradebookRows
  } = core;


  // Handlers
  const handleOpenCourse = (courseId: string, initialTab: CourseTab = 'lessons') => {
    setSelectedCourseId(courseId);
    setCourseTab(initialTab);
    setMainTab('courses');
  };

  const openCoursePasswordModal = (course: TeacherCourse) => {
    setPasswordCourseId(course.id);
    setCoursePasswordDraft(course.accessPassword || '');
    setShowCoursePasswordModal(true);
  };

  const closeCoursePasswordModal = () => {
    setShowCoursePasswordModal(false);
    setPasswordCourseId(null);
    setCoursePasswordDraft('');
  };

  const handleSaveCoursePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordEditingCourse) return;

    const nextPassword = coursePasswordDraft.trim();
    try {
      await api.post(`/teacher/courses/${passwordEditingCourse.id}/password`, {
        password: nextPassword || null
      });

      setCourses((prev) =>
        prev.map((course) =>
          course.id === passwordEditingCourse.id ? { ...course, accessPassword: nextPassword || undefined } : course
        )
      );
      closeCoursePasswordModal();
      alert(
        nextPassword
          ? `Đã lưu mật khẩu ghi danh "${nextPassword}" vào CSDL cho khóa học ${passwordEditingCourse.courseCode}.`
          : `Đã gỡ bỏ mật khẩu ghi danh trong CSDL cho khóa học ${passwordEditingCourse.courseCode}. Sinh viên có thể ghi danh tự do.`
      );
    } catch (err: any) {
      alert('Lỗi lưu mật khẩu khóa học vào CSDL: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode || !newCourseTitle) return;

    try {
      const res = await api.post<TeacherCourse>(`/teacher/courses?teacherId=${teacherId}`, {
        courseCode: newCourseCode.toUpperCase(),
        title: newCourseTitle,
        description: 'Học phần LMS trực tuyến'
      });
      setCourses([res.data, ...courses]);
      setSelectedCourseId(res.data.id);
      setShowAddCourseModal(false);
      setNewCourseCode('');
      setNewCourseTitle('');
      fetchTeacherOverview();
      alert(`Đã tạo thành công khóa học: ${res.data.courseCode} - ${res.data.title}`);
    } catch (err: any) {
      alert('Lỗi tạo khóa học: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleNewLessonTypeChange = (activityType: TeacherActivityType) => {
    setNewLessonType(activityType);
    setNewLessonDuration(activityType === 'QUIZ' ? 15 : 45);
    if (activityType !== 'QUIZ') {
      setNewLessonPassword('');
    }
  };

  const openAddActivityModal = (weekNumber?: number, activityType?: TeacherActivityType) => {
    const selectedType = activityType && addableTeacherActivityTypes.includes(activityType) ? activityType : 'LECTURE';
    const targetWeek = weekNumber !== undefined ? weekNumber : Math.max(...courseWeekNumbers, 1);
    setNewLessonWeek(targetWeek);
    setNewLessonType(selectedType);
    setNewLessonTitle('');
    setNewLessonDuration(selectedType === 'QUIZ' ? 15 : 45);
    setNewLessonUrl('');
    setNewLessonDescription('');
    setNewLessonPassword('');
    setNewLessonDueDate('');
    setNewLessonIsUnlocked(true);
    setNewLessonFile(null);
    setIsNewLessonDragOver(false);
    setShowAddLessonModal(true);
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourse) return;

    if (newLessonType === 'DOCUMENT' && !newLessonFile && !newLessonUrl) {
      alert('Vui lòng chọn tệp tài liệu (PDF, Word, Excel...) để tải lên!');
      return;
    }

    const finalTitle = newLessonTitle.trim() || (newLessonFile ? newLessonFile.name.replace(/\.[^/.]+$/, '') : (newLessonType === 'QUIZ' ? `Bài trắc nghiệm đánh giá kiến thức Tuần ${newLessonWeek}` : ''));
    if (!finalTitle) {
      alert('Vui lòng nhập tiêu đề hoạt động hoặc chọn tệp tài liệu!');
      return;
    }

    try {
      setIsUploadingDocument(true);
      let uploadedFileUrl = newLessonUrl;
      let uploadedFileName = '';

      if (newLessonType === 'DOCUMENT' && newLessonFile) {
        const formData = new FormData();
        formData.append('file', newLessonFile);
        const uploadRes = await api.post('/teacher/upload-document', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedFileUrl = uploadRes.data.fileUrl;
        uploadedFileName = uploadRes.data.fileName;
      }

      const res = await api.post<TeacherLesson>(`/teacher/courses/${currentCourse.id}/lessons`, {
        weekNumber: newLessonWeek,
        activityType: newLessonType,
        title: finalTitle,
        durationMinutes: newLessonDuration || (newLessonType === 'QUIZ' ? 15 : 45),
        description: newLessonDescription || undefined,
        resourceUrl: uploadedFileUrl || undefined,
        subtitle: uploadedFileName || undefined,
        fileName: uploadedFileName || undefined,
        password: newLessonType === 'QUIZ' ? newLessonPassword || undefined : undefined,
        dueDate: newLessonDueDate || undefined,
        isLocked: !newLessonIsUnlocked,
        quizData: newLessonType === 'QUIZ' ? {
          passingScore: 5.0,
          maxScore: 10.0,
          timeLimitMinutes: newLessonDuration || 15,
          password: newLessonPassword || undefined
        } : undefined
      });

      setLessons([...lessons, res.data]);
      setCourses((prev) =>
        prev.map((c) => (c.id === currentCourse.id ? { ...c, lessonsCount: c.lessonsCount + 1 } : c))
      );
      setShowAddLessonModal(false);
      setNewLessonTitle('');
      setNewLessonDuration(45);
      setNewLessonUrl('');
      setNewLessonDescription('');
      setNewLessonPassword('');
      setNewLessonDueDate('');
      setNewLessonIsUnlocked(true);
      setNewLessonFile(null);
      setIsNewLessonDragOver(false);
      alert('Đã thêm hoạt động mới vào tuần học trong CSDL!');
    } catch (err: any) {
      alert('Lỗi thêm hoạt động: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const openEditActivityModal = (lesson: TeacherLesson) => {
    setEditingLesson(lesson);
    setEditLessonWeek(lesson.weekNumber);
    const categoryType = mapToActivityCategory(lesson.activityType);
    setEditLessonType(categoryType);
    setEditLessonTitle(lesson.title);
    setEditLessonDuration(lesson.durationMinutes || (categoryType === 'QUIZ' ? 15 : 45));
    setEditLessonUrl(lesson.resourceUrl || '');
    setEditLessonDescription(lesson.description || '');
    setEditLessonPassword(lesson.password || '');
    setEditLessonDueDate(lesson.dueDate || '');
    setEditLessonIsUnlocked(lesson.isUnlocked);
    setEditLessonFile(null);
    setIsEditLessonDragOver(false);
    setShowEditLessonModal(true);
  };

  const handleUpdateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson || !currentCourse) return;
    const finalTitle = editLessonTitle.trim() || editingLesson.title;
    if (!finalTitle) {
      alert('Vui lòng nhập tiêu đề bài học!');
      return;
    }

    try {
      setIsUploadingDocument(true);
      let uploadedFileUrl = editLessonUrl.trim();
      let uploadedFileName = editingLesson.subtitle || '';

      if (editLessonType === 'DOCUMENT' && editLessonFile) {
        const formData = new FormData();
        formData.append('file', editLessonFile);
        const uploadRes = await api.post('/teacher/upload-document', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedFileUrl = uploadRes.data.fileUrl;
        uploadedFileName = uploadRes.data.fileName;
      }

      const res = await api.put<TeacherLesson>(`/teacher/lessons/${editingLesson.id}`, {
        weekNumber: editLessonWeek,
        activityType: editLessonType,
        title: finalTitle,
        durationMinutes: editLessonDuration || (editLessonType === 'QUIZ' ? 15 : 45),
        description: editLessonDescription.trim() || undefined,
        resourceUrl: uploadedFileUrl || undefined,
        subtitle: uploadedFileName || undefined,
        fileName: uploadedFileName || undefined,
        password: editLessonType === 'QUIZ' ? editLessonPassword.trim() || undefined : undefined,
        dueDate: editLessonDueDate || undefined,
        isLocked: !editLessonIsUnlocked,
        quizData: editLessonType === 'QUIZ' ? {
          passingScore: 5.0,
          maxScore: 10.0,
          timeLimitMinutes: editLessonDuration || 15,
          password: editLessonPassword.trim() || undefined
        } : undefined
      });

      setLessons((prev) =>
        prev.map((les) => (les.id === editingLesson.id ? { ...les, ...res.data } : les))
      );
      setShowEditLessonModal(false);
      setEditingLesson(null);
      setEditLessonFile(null);
      setIsEditLessonDragOver(false);
      alert('Đã cập nhật hoạt động thành công trong CSDL!');
    } catch (err: any) {
      alert('Lỗi cập nhật hoạt động: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string, title: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa hoạt động: "${title}"?\n\nHoạt động này sẽ bị xóa vĩnh viễn khỏi cơ sở dữ liệu.`)) {
      return;
    }

    try {
      await api.delete(`/teacher/lessons/${lessonId}`);
      setLessons((prev) => prev.filter((les) => les.id !== lessonId));
      if (currentCourse) {
        setCourses((prev) =>
          prev.map((c) =>
            c.id === currentCourse.id ? { ...c, lessonsCount: Math.max(0, c.lessonsCount - 1) } : c
          )
        );
      }
      alert(`Đã xóa thành công hoạt động: "${title}" khỏi CSDL!`);
    } catch (err: any) {
      alert('Lỗi khi xóa hoạt động: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleToggleLessonLock = async (lessonId: string) => {
    try {
      const res = await api.post<{ lessonId: string; isLocked: boolean }>(`/teacher/lessons/${lessonId}/toggle-lock`);
      setLessons((prev) =>
        prev.map((les) => (les.id === lessonId ? { ...les, isUnlocked: !res.data.isLocked } : les))
      );
    } catch (err: any) {
      alert('Lỗi chuyển trạng thái khóa: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAddStudentToCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentCode || !newStudentName || !newStudentEmail || !currentCourse) {
      alert('Vui lòng nhập đầy đủ MSSV, Họ tên và Email sinh viên!');
      return;
    }

    try {
      const res = await api.post<CourseStudent>(`/teacher/courses/${currentCourse.id}/students`, {
        studentCode: newStudentCode.toUpperCase(),
        fullName: newStudentName,
        email: newStudentEmail,
        className: newStudentClass || 'CNTT-K65'
      });

      setStudentsList([res.data, ...studentsList]);
      setCourses((prev) =>
        prev.map((c) => (c.id === currentCourse.id ? { ...c, enrolledStudents: c.enrolledStudents + 1 } : c))
      );

      // Refresh gradebook
      const gbRes = await api.get<StudentGradeRow[]>(`/teacher/courses/${currentCourse.id}/gradebook`);
      setGradebookRows(gbRes.data || []);

      setShowAddStudentModal(false);
      setNewStudentCode('');
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentClass('CNTT-K65');
      fetchTeacherOverview();
      alert(`Đã thêm sinh viên ${res.data.fullName} (${res.data.studentCode}) vào lớp học phần!`);
    } catch (err: any) {
      alert('Lỗi thêm sinh viên: ' + (err.response?.data?.message || err.message));
    }
  };

  const toggleStudentStatus = async (studentId: string) => {
    if (!currentCourse) return;
    try {
      const res = await api.post<{ status: 'ACTIVE' | 'SUSPENDED' }>(
        `/teacher/courses/${currentCourse.id}/students/${studentId}/toggle-status`
      );
      setStudentsList((prev) =>
        prev.map((st) => (st.id === studentId ? { ...st, status: res.data.status } : st))
      );
    } catch (err) {
      console.error('Lỗi đổi trạng thái sinh viên:', err);
    }
  };

  const handleRemoveStudent = async (studentId: string, studentName: string) => {
    if (!currentCourse) return;
    if (confirm(`Bạn có chắc chắn muốn xóa sinh viên ${studentName} khỏi lớp học phần này không?`)) {
      const deleteResult = await api.delete(`/teacher/courses/${currentCourse.id}/students/${studentId}`).catch((err: any) => {
        alert('Loi xoa sinh vien: ' + (err.response?.data?.message || err.message));
        return null;
      });
      if (!deleteResult) return;
      setStudentsList((prev) => prev.filter((st) => st.id !== studentId));
      setGradebookRows((prev) => prev.filter((row) => row.studentId !== studentId));
      if (currentCourse) {
        setCourses((prev) =>
          prev.map((c) => (c.id === currentCourse.id ? { ...c, enrolledStudents: Math.max(0, c.enrolledStudents - 1) } : c))
        );
      }
      fetchTeacherOverview();
      alert(`Đã xóa sinh viên khỏi lớp học phần.`);
    }
  };

  const handleSaveStudentGrade = async () => {
    if (!currentCourse || !editingGradeRow) return;
    try {
      setSavingGrade(true);
      await api.post(`/teacher/courses/${currentCourse.id}/gradebook/${editingGradeRow.studentId}`, {
        attendanceScore: editAttScore,
        assignmentScore: editAssScore,
        examScore: editExamScore
      });

      // Refresh gradebook
      const gbRes = await api.get<StudentGradeRow[]>(`/teacher/courses/${currentCourse.id}/gradebook`);
      setGradebookRows(gbRes.data || []);
      setEditingGradeRow(null);
      alert('Đã lưu điểm sinh viên thành công vào CSDL!');
    } catch (err: any) {
      alert('Lỗi lưu điểm: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingGrade(false);
    }
  };

  const handleImportStudents = async () => {
    if (!currentCourse || !importCsvText.trim()) {
      alert('Vui lòng nhập hoặc tải lên danh sách sinh viên.');
      return;
    }

    try {
      setImportingStudents(true);
      const lines = importCsvText.split('\n').map((l) => l.trim()).filter(Boolean);
      const parsedStudents: { studentCode: string; fullName: string; email: string; className: string }[] = [];

      for (const line of lines) {
        if (line.toLowerCase().includes('mssv') || line.toLowerCase().includes('email')) continue;

        const parts = line.split(/[,;\t]/).map((p) => p.trim());
        if (parts.length >= 3) {
          parsedStudents.push({
            studentCode: parts[0],
            fullName: parts[1],
            email: parts[2],
            className: parts[3] || 'CNTT-K65'
          });
        }
      }

      if (parsedStudents.length === 0) {
        alert('Không tìm thấy dòng dữ liệu sinh viên hợp lệ. Định dạng yêu cầu: MSSV, Họ và tên, Email, Lớp');
        return;
      }

      const res = await api.post(`/teacher/courses/${currentCourse.id}/students/import`, {
        students: parsedStudents
      });

      // Refresh students list & gradebook
      const stRes = await api.get<CourseStudent[]>(`/teacher/courses/${currentCourse.id}/students`);
      setStudentsList(stRes.data || []);

      const gbRes = await api.get<StudentGradeRow[]>(`/teacher/courses/${currentCourse.id}/gradebook`);
      setGradebookRows(gbRes.data || []);

      setCourses((prev) =>
        prev.map((c) =>
          c.id === currentCourse.id ? { ...c, enrolledStudents: c.enrolledStudents + res.data.importedCount } : c
        )
      );

      fetchTeacherOverview();
      setShowImportStudentsModal(false);
      setImportCsvText('');
      alert(res.data.message || `Đã import thành công ${res.data.importedCount} sinh viên!`);
    } catch (err: any) {
      alert('Lỗi import sinh viên: ' + (err.response?.data?.message || err.message));
    } finally {
      setImportingStudents(false);
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    try {
      await api.post(`/teacher/submissions/${submissionId}/grade?teacherId=${teacherId}`, {
        grade: tempGrade,
        feedback: tempFeedback
      });

      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submissionId
            ? { ...s, grade: tempGrade, feedback: tempFeedback, status: 'GRADED' }
            : s
        )
      );
      setEditingSubId(null);
      fetchTeacherOverview();
      alert('Đã lưu điểm số và lời nhận xét của giảng viên vào CSDL!');
    } catch (err: any) {
      alert('Lỗi chấm điểm: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent || !currentCourse) return;

    try {
      const res = await api.post<TeacherAnnouncement>(
        `/teacher/courses/${currentCourse.id}/announcements?teacherId=${teacherId}`,
        {
          title: annTitle,
          content: annContent,
          isPinned: annPinned
        }
      );

      setAnnouncements(annPinned ? [res.data, ...announcements] : [...announcements, res.data]);
      setAnnTitle('');
      setAnnContent('');
      setAnnPinned(false);
      alert(`Đã đăng thông báo cho môn học ${currentCourse.courseCode}!`);
    } catch (err: any) {
      alert('Lỗi đăng thông báo: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleExportExcel = () => {
    if (!currentCourse) return;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['MSSV,Họ tên,Lớp,Chuyên cần (10%),Bài tập (30%),Thi (60%),Điểm tổng kết,Xếp loại'].join(',') +
      '\n' +
      courseGradebookRows
        .map(
          (r) =>
            `${r.studentCode},${r.fullName},${r.className},${r.attendanceScore},${r.assignmentScore},${r.examScore},${r.totalScore},${r.letterGrade}`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Bang_Diem_${currentCourse.courseCode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    handleOpenCourse,
    openCoursePasswordModal,
    closeCoursePasswordModal,
    handleSaveCoursePassword,
    handleCreateCourse,
    handleNewLessonTypeChange,
    openAddActivityModal,
    handleCreateLesson,
    openEditActivityModal,
    handleUpdateLesson,
    handleDeleteLesson,
    handleToggleLessonLock,
    handleAddStudentToCourse,
    toggleStudentStatus,
    handleRemoveStudent,
    handleSaveStudentGrade,
    handleImportStudents,
    handleSaveGrade,
    handleCreateAnnouncement,
    handleExportExcel,
  };
};
