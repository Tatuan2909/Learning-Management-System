import React from 'react';
import {
  FileText,
  Edit3,
  Save,
  Trash2,
  Lock,
  Unlock,
  PlayCircle,
  Video,
  ExternalLink,
  Upload,
  Paperclip,
  Loader2,
  Database
} from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoHelper';
import type { TeacherActivityType } from './types';
import { getUploadedFileUrl, formatFileSize, addableTeacherActivityTypes, getActivityMeta } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const EditLessonModal: React.FC = () => {
  const {
    t,
    isEn,
    isUploadingDocument,
    showEditLessonModal,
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
    isEditLessonDragOver,
    setIsEditLessonDragOver,
    editLessonFileInputRef,
    setPreviewVideoLesson,
    handleUpdateLesson,
    handleDeleteLesson
  } = useTeacherDashboard();

  return (
    <>
      {showEditLessonModal && editingLesson && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-sm p-6 text-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                {isEn ? `Edit activity: ${editingLesson.title}` : `Chỉnh sửa hoạt động: ${editingLesson.title}`}
              </h3>
              <button
                onClick={() => {
                  setShowEditLessonModal(false);
                  setEditingLesson(null);
                }}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateLesson} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Week:' : 'Tuần học:'}</label>
                  <input
                    type="number"
                    min="1"
                    value={editLessonWeek}
                    onChange={(e) => {
                      const nextWeek = Math.max(1, parseInt(e.target.value) || 1);
                      setEditLessonWeek(nextWeek);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Activity Type:' : 'Loại hoạt động:'}</label>
                  <select
                    value={editLessonType}
                    onChange={(e) => {
                      const newType = e.target.value as TeacherActivityType;
                      setEditLessonType(newType);
                      if (newType !== 'QUIZ') {
                        setEditLessonPassword('');
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {addableTeacherActivityTypes.map((type) => (
                      <option key={type} value={type}>
                        {getActivityMeta(type, isEn).label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Activity Title:' : 'Tiêu đề hoạt động:'}</label>
                <input
                  type="text"
                  required
                  placeholder={isEn ? "Enter activity title" : "Nhập tiêu đề hoạt động"}
                  value={editLessonTitle}
                  onChange={(e) => setEditLessonTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Duration / Time Limit (minutes):' : 'Thời lượng / thời gian làm (phút):'}</label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={editLessonDuration}
                  onChange={(e) => setEditLessonDuration(parseInt(e.target.value) || 45)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {editLessonType === 'DOCUMENT' ? (
                <div className="space-y-2.5">
                  <label className="block font-medium text-slate-700">{isEn ? 'Attached Document File:' : 'Tệp tài liệu đính kèm:'}</label>
                  
                  {/* Current file if already exists */}
                  {editLessonUrl && !editLessonFile && (
                    <div className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 bg-rose-50 text-rose-600 rounded-lg shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate max-w-sm">
                            {editingLesson.subtitle || editingLesson.title || editLessonUrl.split('/').pop()}
                          </p>
                          <a
                            href={getUploadedFileUrl(editLessonUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <ExternalLink className="w-3 h-3" /> {isEn ? 'View current document file' : 'Xem tệp tài liệu hiện tại'}
                          </a>
                        </div>
                      </div>
                      <span className="text-xs bg-white text-slate-600 px-2.5 py-1 rounded-md font-semibold border border-slate-200">
                        {isEn ? 'Current File' : 'Tệp hiện hành'}
                      </span>
                    </div>
                  )}

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsEditLessonDragOver(true);
                    }}
                    onDragLeave={() => setIsEditLessonDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsEditLessonDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        setEditLessonFile(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => editLessonFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-5 text-center transition-colors cursor-pointer ${
                      isEditLessonDragOver
                        ? 'border-rose-500 bg-rose-50/70 scale-[0.99]'
                        : 'border-slate-300 hover:border-rose-400 bg-slate-50/50 hover:bg-rose-50/20'
                    }`}
                  >
                    <input
                      type="file"
                      ref={editLessonFileInputRef}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setEditLessonFile(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                      accept=".pdf,.docx,.doc,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.rar"
                    />
                    <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-2xs">
                      <Upload className="w-5 h-5" />
                    </div>
                    <h5 className="font-medium text-xs text-slate-800">
                      {editLessonUrl
                        ? (isEn ? 'Drag and drop to replace with new document file, or ' : 'Kéo và thả để thay thế bằng tệp tài liệu mới, hoặc ')
                        : (isEn ? 'Drag and drop document file here, or ' : 'Kéo và thả tệp tài liệu vào đây, hoặc ')}
                      <span className="text-rose-600 underline">{isEn ? 'browse from device' : 'chọn từ máy tính'}</span>
                    </h5>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isEn ? 'Supports .PDF, .DOCX, .PPTX, .XLSX, .TXT, .ZIP (Max 50MB)' : 'Hỗ trợ .PDF, .DOCX, .PPTX, .XLSX, .TXT, .ZIP (Tối đa 50MB)'}
                    </p>
                  </div>

                  {/* New Selected File Preview Card */}
                  {editLessonFile && (
                    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-rose-200 text-xs shadow-2xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 bg-rose-50 text-rose-600 rounded-lg shrink-0">
                          <Paperclip className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate max-w-sm">{editLessonFile.name} ({isEn ? 'New File' : 'Tệp mới'})</p>
                          <p className="text-xs text-slate-400">{formatFileSize(editLessonFile.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditLessonFile(null)}
                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        title={isEn ? "Cancel new file selection" : "Hủy chọn tệp mới"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : editLessonType === 'LECTURE' ? (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Lecture / YouTube Video Link:' : 'Link video bài giảng / YouTube:'}</label>
                  <input
                    type="text"
                    placeholder={isEn ? "Paste YouTube link (youtube.com/watch?v=... or youtu.be/...)..." : "Dán link YouTube (youtube.com/watch?v=... hoặc youtu.be/...)..."}
                    value={editLessonUrl}
                    onChange={(e) => setEditLessonUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {parseVideoUrl(editLessonUrl).isYouTube && (
                    <div className="mt-2 p-2.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <PlayCircle className="w-4 h-4 text-red-600 shrink-0" />
                        {isEn ? 'YouTube link detected: system will automatically embed player for students' : 'Nhận diện link YouTube: Hệ thống sẽ tự động nhúng video player để sinh viên xem trực tiếp'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewVideoLesson({ ...editingLesson, resourceUrl: editLessonUrl })}
                        className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-xs shrink-0"
                      >
                        {isEn ? 'Preview' : 'Xem thử'}
                      </button>
                    </div>
                  )}
                </div>
              ) : null}

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Description / Instructions:' : 'Mô tả / hướng dẫn bài học:'}</label>
                <textarea
                  rows={3}
                  placeholder={isEn ? "Summary content, learning objectives or assignment instructions..." : "Nội dung tóm tắt, mục tiêu học tập hoặc hướng dẫn làm bài..."}
                  value={editLessonDescription}
                  onChange={(e) => setEditLessonDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className={editLessonType === 'QUIZ' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Due Date / Deadline:' : 'Hạn nộp / hạn làm:'}</label>
                  <input
                    type="date"
                    value={editLessonDueDate}
                    onChange={(e) => setEditLessonDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {editLessonType === 'QUIZ' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Quiz Password:' : 'Mật khẩu quiz:'}</label>
                    <input
                      type="text"
                      placeholder={isEn ? "Leave empty if quiz requires no password" : "Để trống nếu quiz không cần mật khẩu"}
                      value={editLessonPassword}
                      onChange={(e) => setEditLessonPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
              </div>

              {editLessonType === 'QUIZ' && (
                <div className="space-y-3 pt-1">
                  {/* Trạng thái Mở khóa / Khóa bài trắc nghiệm */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        {editLessonIsUnlocked ? (
                          <Unlock className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Lock className="w-4 h-4 text-rose-500" />
                        )}
                        <span className="font-medium text-sm text-slate-800">
                          {isEn ? 'Quiz Access Status:' : 'Mở khóa bài trắc nghiệm:'}
                        </span>
                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${editLessonIsUnlocked ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-rose-100 text-rose-700 border border-rose-200'}`}>
                          {editLessonIsUnlocked ? (isEn ? 'Open' : 'Đang mở khóa') : (isEn ? 'Locked' : 'Đang khóa')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {editLessonIsUnlocked
                          ? (isEn ? 'Students can view and take this quiz.' : 'Sinh viên có thể thấy và tham gia làm bài trắc nghiệm.')
                          : (isEn ? 'Locked: Students cannot take this quiz.' : 'Khóa không cho sinh viên làm bài trắc nghiệm này.')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditLessonIsUnlocked(!editLessonIsUnlocked)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${editLessonIsUnlocked ? 'bg-emerald-600' : 'bg-slate-300'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${editLessonIsUnlocked ? 'translate-x-6' : 'translate-x-1'}`}
                      />
                    </button>
                  </div>

                  {/* Banner tự động tải câu hỏi CSDL */}
                  <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl flex items-start gap-3">
                    <div className="p-2 bg-blue-600 text-white rounded-xl shadow-2xs shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <div className="text-xs text-slate-700 space-y-1">
                      <p className="font-semibold text-blue-950">
                        {isEn ? `Auto-linked Question Bank for Week ${editLessonWeek}` : `Tự động liên kết Ngân hàng đề CSDL theo Tuần ${editLessonWeek}`}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isEn
                          ? 'The system automatically loads standard questions from the database and randomizes choice options for each student.'
                          : 'Hệ thống tự động nạp toàn bộ câu hỏi trắc nghiệm chuẩn từ CSDL theo tuần học và xáo trộn ngẫu nhiên thứ tự các phương án đáp án cho sinh viên khi làm bài.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteLesson(editingLesson.id, editingLesson.title);
                    setShowEditLessonModal(false);
                    setEditingLesson(null);
                  }}
                  disabled={isUploadingDocument}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Delete this activity' : 'Xóa hoạt động này'}</span>
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditLessonModal(false);
                      setEditingLesson(null);
                    }}
                    disabled={isUploadingDocument}
                    className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition-colors"
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="submit"
                    disabled={isUploadingDocument}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg shadow-xs inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isUploadingDocument ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{isUploadingDocument ? (isEn ? 'Saving file...' : 'Đang lưu tệp...') : (isEn ? 'Save Changes' : 'Lưu thay đổi')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
