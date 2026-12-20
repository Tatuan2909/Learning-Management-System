import React from 'react';
import {
  PlusCircle,
  Trash2,
  Lock,
  Unlock,
  PlayCircle,
  Video,
  Upload,
  Paperclip,
  Loader2,
  Database
} from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoHelper';
import type { TeacherActivityType } from './types';
import { formatFileSize, addableTeacherActivityTypes, getActivityMeta } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const AddLessonModal: React.FC = () => {
  const {
    t,
    isEn,
    showAddLessonModal,
    setShowAddLessonModal,
    newLessonWeek,
    setNewLessonWeek,
    newLessonType,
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
    isNewLessonDragOver,
    setIsNewLessonDragOver,
    isUploadingDocument,
    newLessonFileInputRef,
    currentCourse,
    courseWeekNumbers,
    handleNewLessonTypeChange,
    handleCreateLesson
  } = useTeacherDashboard();

  return (
    <>
      {showAddLessonModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className={`bg-white border border-slate-200 w-full ${newLessonType === 'QUIZ' ? 'max-w-4xl' : 'max-w-2xl'} max-h-[90vh] overflow-y-auto rounded-2xl shadow-sm p-6 text-slate-900 space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600" />
                {isEn ? `Add activity to ${currentCourse?.courseCode}` : `Thêm hoạt động tuần học vào ${currentCourse?.courseCode}`}
              </h3>
              <button
                onClick={() => setShowAddLessonModal(false)}
                className="text-slate-400 hover:text-slate-600 font-medium p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Section / Week:' : 'Mục / Tuần học:'}</label>
                  <select
                    value={newLessonWeek}
                    onChange={(e) => {
                      setNewLessonWeek(parseInt(e.target.value) || 0);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-semibold"
                  >
                    <option value={0}>{isEn ? 'Course Introduction (Syllabus & Materials)' : 'Giới thiệu môn học (Đề cương & Tài liệu)'}</option>
                    {courseWeekNumbers.map((w) => (
                      <option key={w} value={w}>{isEn ? `Week ${w}` : `Tuần ${w}`}</option>
                    ))}
                    <option value={Math.max(...courseWeekNumbers, 0) + 1}>
                      + {isEn ? `Add New Week (Week ${Math.max(...courseWeekNumbers, 0) + 1})` : `Thêm Tuần mới (Tuần ${Math.max(...courseWeekNumbers, 0) + 1})`}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Activity Type:' : 'Loại hoạt động:'}</label>
                  <select
                    value={newLessonType}
                    onChange={(e) => handleNewLessonTypeChange(e.target.value as TeacherActivityType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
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
                    placeholder={isEn ? "E.g.: Week 3 Lecture, PDF Material, Practice Lab or Quiz..." : "Ví dụ: Bài giảng Tuần 3, Tài liệu PDF, Luyện tập hoặc Quiz..."}
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Duration / Time Limit (minutes):' : 'Thời lượng / thời gian làm (phút):'}</label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={newLessonDuration}
                  onChange={(e) => setNewLessonDuration(parseInt(e.target.value) || 45)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              {newLessonType === 'DOCUMENT' ? (
                <div className="space-y-2.5">
                  <label className="block font-medium text-slate-700">{isEn ? 'Attached Document File:' : 'Tệp tài liệu đính kèm:'}</label>
                  
                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsNewLessonDragOver(true);
                    }}
                    onDragLeave={() => setIsNewLessonDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsNewLessonDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        const file = e.dataTransfer.files[0];
                        setNewLessonFile(file);
                        if (!newLessonTitle.trim()) {
                          setNewLessonTitle(file.name.replace(/\.[^/.]+$/, ''));
                        }
                      }
                    }}
                    onClick={() => newLessonFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors cursor-pointer ${
                      isNewLessonDragOver
                        ? 'border-rose-500 bg-rose-50/70 scale-[0.99]'
                        : 'border-slate-300 hover:border-rose-400 bg-slate-50/50 hover:bg-rose-50/20'
                    }`}
                  >
                    <input
                      type="file"
                      ref={newLessonFileInputRef}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          setNewLessonFile(file);
                          if (!newLessonTitle.trim()) {
                            setNewLessonTitle(file.name.replace(/\.[^/.]+$/, ''));
                          }
                        }
                      }}
                      className="hidden"
                      accept=".pdf,.docx,.doc,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.rar"
                    />
                    <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-2xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <h5 className="font-medium text-sm text-slate-800">
                      {isEn ? 'Drag and drop document file here, or ' : 'Kéo và thả tệp tài liệu vào đây, hoặc '}
                      <span className="text-rose-600 underline">{isEn ? 'browse from device' : 'chọn từ máy tính'}</span>
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">
                      {isEn ? 'Supports .PDF, .DOCX, .PPTX, .XLSX, .TXT, .ZIP (Max 50MB)' : 'Hỗ trợ tệp tài liệu .PDF, .DOCX, .PPTX, .XLSX, .TXT, .ZIP (Tối đa 50MB)'}
                    </p>
                  </div>

                  {/* Selected File Preview Card */}
                  {newLessonFile && (
                    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-rose-200 text-xs shadow-2xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 bg-rose-50 text-rose-600 rounded-lg shrink-0">
                          <Paperclip className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate max-w-sm">{newLessonFile.name}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(newLessonFile.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewLessonFile(null)}
                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        title={isEn ? "Remove this file" : "Gỡ tệp này"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : newLessonType === 'LECTURE' ? (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Lecture / YouTube Video Link:' : 'Link video bài giảng / YouTube:'}</label>
                  <input
                    type="text"
                    placeholder={isEn ? "Paste YouTube link (youtube.com/watch?v=... or youtu.be/...)..." : "Dán link YouTube (youtube.com/watch?v=... hoặc youtu.be/...)..."}
                    value={newLessonUrl}
                    onChange={(e) => setNewLessonUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                  {parseVideoUrl(newLessonUrl).isYouTube && (
                    <div className="mt-2 p-2 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs flex items-center gap-2">
                      <PlayCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{isEn ? 'YouTube link detected: system will automatically embed the video player for students' : 'Hệ thống đã nhận diện link YouTube và sẽ tự động nhúng video player cho sinh viên'}</span>
                    </div>
                  )}
                </div>
              ) : null}

              <div>
                <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Description / Instructions:' : 'Mô tả / hướng dẫn:'}</label>
                  <textarea
                    rows={3}
                    placeholder={isEn ? "Enter brief description, lab instructions or quiz guidelines..." : "Nhập mô tả ngắn, yêu cầu luyện tập hoặc quy định làm quiz..."}
                    value={newLessonDescription}
                    onChange={(e) => setNewLessonDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className={newLessonType === 'QUIZ' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Due Date / Deadline:' : 'Hạn nộp / hạn làm:'}</label>
                  <input
                    type="date"
                    value={newLessonDueDate}
                    onChange={(e) => setNewLessonDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
                {newLessonType === 'QUIZ' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">{isEn ? 'Quiz Password:' : 'Mật khẩu quiz:'}</label>
                    <input
                      type="text"
                      placeholder={isEn ? "Leave empty if quiz requires no password" : "Để trống nếu quiz không cần mật khẩu"}
                      value={newLessonPassword}
                      onChange={(e) => setNewLessonPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                )}
              </div>

              {newLessonType === 'QUIZ' && (
                <div className="space-y-3 pt-1">
                  {/* Trạng thái Mở khóa / Khóa bài trắc nghiệm */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        {newLessonIsUnlocked ? (
                          <Unlock className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Lock className="w-4 h-4 text-rose-500" />
                        )}
                        <span className="font-medium text-sm text-slate-800">
                          {isEn ? 'Quiz Access Status:' : 'Mở khóa bài trắc nghiệm:'}
                        </span>
                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${newLessonIsUnlocked ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-rose-100 text-rose-700 border border-rose-200'}`}>
                          {newLessonIsUnlocked ? (isEn ? 'Open' : 'Đang mở khóa') : (isEn ? 'Locked' : 'Đang khóa')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {newLessonIsUnlocked
                          ? (isEn ? 'Students can view and take this quiz.' : 'Sinh viên có thể thấy và tham gia làm bài trắc nghiệm.')
                          : (isEn ? 'Locked: Students cannot take this quiz.' : 'Khóa không cho sinh viên làm bài trắc nghiệm này.')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewLessonIsUnlocked(!newLessonIsUnlocked)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${newLessonIsUnlocked ? 'bg-emerald-600' : 'bg-slate-300'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${newLessonIsUnlocked ? 'translate-x-6' : 'translate-x-1'}`}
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
                        {isEn ? `Auto-linked Question Bank for Week ${newLessonWeek}` : `Tự động liên kết Ngân hàng đề CSDL theo Tuần ${newLessonWeek}`}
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

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddLessonModal(false)}
                  disabled={isUploadingDocument}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg"
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  disabled={isUploadingDocument}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg shadow-xs inline-flex items-center gap-2"
                >
                  {isUploadingDocument && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isUploadingDocument ? (isEn ? 'Uploading file...' : 'Đang tải tệp lên...') : (isEn ? 'Add Activity' : 'Thêm hoạt động')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
