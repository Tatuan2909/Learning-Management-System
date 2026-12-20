import React, { useState, useRef, useEffect } from 'react';
import api from '../../api/axios';
import { CourseDetail } from '../../types';
import { CurriculumItem, PracticeSubmission, Section, SubmittedFileMeta } from './types';

interface UsePracticeSubmissionsArgs {
  selectedActivity: CurriculumItem | null;
  setSelectedActivity: React.Dispatch<React.SetStateAction<CurriculumItem | null>>;
  setSections: React.Dispatch<React.SetStateAction<Section[]>>;
  toggleItemCompletion: (itemId: string, e?: React.MouseEvent) => Promise<void>;
  getStudentId: () => string;
  course: CourseDetail | null;
}

// Practice (assignment) submission state & handlers, extracted verbatim from CourseStudyPage
export const usePracticeSubmissions = ({
  selectedActivity,
  setSelectedActivity,
  setSections,
  toggleItemCompletion,
  getStudentId,
  course
}: UsePracticeSubmissionsArgs) => {
  // Practice Submissions State (loaded and managed directly via backend database API, no localStorage)
  const [practiceSubmissions, setPracticeSubmissions] = useState<Record<string, PracticeSubmission>>({});

  useEffect(() => {
    try {
      localStorage.removeItem('lms_practice_submissions');
    } catch {}
  }, []);

  const [isSubmittingPractice, setIsSubmittingPractice] = useState(false);

  // Load assignment submission from backend if viewing a PRACTICE activity
  useEffect(() => {
    if (!selectedActivity || selectedActivity.type !== 'PRACTICE') return;

    const fetchPracticeSubmission = async () => {
      try {
        const studentId = getStudentId();
        const res = await api.get(`/assignments/by-lesson/${selectedActivity.id}?studentId=${studentId}`);
        if (res.data && res.data.mySubmission) {
          const sub = res.data.mySubmission;
          const record: PracticeSubmission = {
            activityId: selectedActivity.id,
            submissionId: sub.id,
            status: 'SUBMITTED',
            gradingStatus: (sub.grade !== null && sub.grade !== undefined) ? 'GRADED' : 'PENDING',
            grade: (sub.grade !== null && sub.grade !== undefined) ? `${sub.grade}/${res.data.maxScore || 10}` : undefined,
            feedback: sub.feedback,
            submittedAt: sub.submittedAt ? new Date(sub.submittedAt).toLocaleString('vi-VN') : '',
            files: (sub.files && sub.files.length > 0)
              ? sub.files.map((f: any) => ({
                  name: f.fileName,
                  size: f.fileSize || 0,
                  type: f.fileType || 'application/octet-stream',
                  url: f.fileUrl
                }))
              : (sub.fileUrl ? [{
                  name: sub.fileUrl.split('/').pop() || 'bai-nop.zip',
                  size: 0,
                  type: 'application/octet-stream',
                  url: sub.fileUrl
                }] : []),
            note: sub.submissionText || '',
            gitRepoUrl: sub.gitRepoUrl || ''
          };
          setPracticeSubmissions((prev) => ({ ...prev, [selectedActivity.id]: record }));
        }
      } catch (err) {
        // Practice assignment might not exist yet or student hasn't submitted
      }
    };

    fetchPracticeSubmission();
  }, [selectedActivity?.id]);

  // Staging state for practice file submissions
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [stagedGitUrl, setStagedGitUrl] = useState('');
  const [stagedNote, setStagedNote] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isEditingPractice, setIsEditingPractice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesAdded = (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;
    const newFiles = Array.from(filesList);
    setStagedFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      const filtered = newFiles.filter((f) => !existingNames.has(f.name));
      return [...prev, ...filtered];
    });
  };

  const handleRemoveStagedFile = (fileName: string) => {
    setStagedFiles((prev) => prev.filter((f) => f.name !== fileName));
  };

  const handleSubmitPractice = async (activityId: string) => {
    const existing = practiceSubmissions[activityId];
    if (stagedFiles.length === 0 && !stagedGitUrl.trim() && (!existing || existing.files.length === 0)) {
      alert('Vui lòng tải lên ít nhất 1 tệp tin bài làm hoặc điền đường dẫn Git repository!');
      return;
    }

    try {
      setIsSubmittingPractice(true);
      const studentId = getStudentId();
      const formData = new FormData();
      formData.append('studentId', studentId);
      formData.append('submissionText', stagedNote.trim());
      formData.append('gitRepoUrl', stagedGitUrl.trim());
      stagedFiles.forEach((file) => {
        formData.append('files', file);
      });

      const shouldUpdateExisting = Boolean(existing?.submissionId);
      const shouldReplaceFiles = Boolean(isEditingPractice && stagedFiles.length > 0);
      formData.append('replaceFiles', shouldReplaceFiles ? 'true' : 'false');

      const requestConfig = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      const res = shouldUpdateExisting
        ? await api.put(`/assignments/submissions/${existing?.submissionId}/submit-files`, formData, requestConfig)
        : await api.post(`/assignments/by-lesson/${activityId}/submit-files`, formData, requestConfig);

      const newFilesMeta: SubmittedFileMeta[] = stagedFiles.map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        lastModified: f.lastModified,
        url: res.data?.fileUrl || undefined
      }));

      const responseFiles: SubmittedFileMeta[] = Array.isArray(res.data?.files)
        ? res.data.files.map((f: any) => ({
            name: f.fileName,
            size: f.fileSize || 0,
            type: f.fileType || 'application/octet-stream',
            url: f.fileUrl
          }))
        : [];

      const finalFiles = responseFiles.length > 0
        ? responseFiles
        : shouldReplaceFiles
          ? newFilesMeta
          : existing && stagedFiles.length === 0
            ? existing.files
            : [...(existing?.files || []), ...newFilesMeta];

      const submittedAt = res.data?.submittedAt
        ? new Date(res.data.submittedAt).toLocaleString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          })
        : new Date().toLocaleString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });

      const record: PracticeSubmission = {
        activityId,
        submissionId: res.data?.submissionId || existing?.submissionId,
        status: 'SUBMITTED',
        gradingStatus: existing?.gradingStatus || 'PENDING',
        submittedAt,
        files: finalFiles,
        note: stagedNote.trim(),
        gitRepoUrl: stagedGitUrl.trim()
      };

      const updated = { ...practiceSubmissions, [activityId]: record };
      setPracticeSubmissions(updated);

      // Automatically mark the activity as completed if not yet completed
      if (selectedActivity && !selectedActivity.isCompleted) {
        toggleItemCompletion(activityId);
      }

      setStagedFiles([]);
      setIsEditingPractice(false);
      alert('🎉 Chúc mừng! Bạn đã nộp bài tập thực hành thành công lên hệ thống và đã lưu vào CSDL.');
    } catch (err: any) {
      console.error('Lỗi khi nộp bài tập:', err);
      const msg = err?.response?.data?.message || err?.message || 'Không thể lưu bài nộp lên máy chủ CSDL. Vui lòng thử lại.';
      alert('Lỗi nộp bài: ' + msg);
    } finally {
      setIsSubmittingPractice(false);
    }
  };

  const handleDeleteSubmission = async (activityId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy / xóa bài nộp này? Trạng thái sẽ quay về Chưa nộp bài.')) {
      return;
    }
    const existing = practiceSubmissions[activityId];
    try {
      const studentId = getStudentId();
      if (existing?.submissionId) {
        await api.delete(`/assignments/submissions/${existing.submissionId}`, { params: { studentId } });
      } else {
        await api.delete(`/assignments/by-lesson/${activityId}/submission`, { params: { studentId } });
      }
    } catch (err: any) {
      if (err?.response?.status !== 404) {
        console.error('Lỗi xóa bài nộp:', err);
        alert('Không thể xóa bài nộp trên máy chủ. Vui lòng thử lại.');
        return;
      }
    }

    const updated = { ...practiceSubmissions };
    delete updated[activityId];
    setPracticeSubmissions(updated);
    setStagedFiles([]);
    setStagedGitUrl('');
    setStagedNote('');
    setIsEditingPractice(false);
    setSections((prev) =>
      prev.map((section) => ({
        ...section,
        items: section.items.map((item) =>
          item.id === activityId ? { ...item, isCompleted: false } : item
        )
      }))
    );
    setSelectedActivity((prev) => (prev && prev.id === activityId ? { ...prev, isCompleted: false } : prev));
  };

  const handleStartEditSubmission = (submission: PracticeSubmission) => {
    setStagedGitUrl(submission.gitRepoUrl || '');
    setStagedNote(submission.note || '');
    setStagedFiles([]);
    setIsEditingPractice(true);
  };

  const handleDownloadFile = (fileName: string, fileUrl?: string) => {
    if (fileUrl) {
      const fullUrl = fileUrl.startsWith('http') ? fileUrl : `http://localhost:5000${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
      window.open(fullUrl, '_blank');
      return;
    }
    const content = `Mã nguồn bài tập LMS: ${fileName}\nĐược nộp bởi sinh viên ngày ${new Date().toLocaleDateString('vi-VN')}\nHọc phần: ${course?.title || 'Đang tải thông tin học phần...'}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return {
    practiceSubmissions,
    isSubmittingPractice,
    stagedFiles,
    setStagedFiles,
    stagedGitUrl,
    setStagedGitUrl,
    stagedNote,
    setStagedNote,
    isDragOver,
    setIsDragOver,
    isEditingPractice,
    setIsEditingPractice,
    fileInputRef,
    handleFilesAdded,
    handleRemoveStagedFile,
    handleSubmitPractice,
    handleDeleteSubmission,
    handleStartEditSubmission,
    handleDownloadFile
  };
};
