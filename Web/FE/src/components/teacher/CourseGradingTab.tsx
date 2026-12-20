import React from 'react';
import {
  FileText,
  Download,
  Edit3,
  Save,
  ExternalLink,
  Github
} from 'lucide-react';
import { getSubmissionFileDownloadUrl, getUploadedFileUrl } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CourseGradingTab: React.FC = () => {
  const {
    t,
    isEn,
    courseTab,
    submissions,
    editingSubId,
    setEditingSubId,
    tempGrade,
    setTempGrade,
    tempFeedback,
    setTempFeedback,
    currentCourse,
    courseSubmissions,
    handleSaveGrade
  } = useTeacherDashboard();

  return (
    <>
              {courseTab === 'grading' && (
                <div className="space-y-6 w-full">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base">
                        {isEn ? `Grading Submissions for ${currentCourse.courseCode}` : `Chấm điểm bài tập môn ${currentCourse.courseCode}`}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isEn ? 'View submitted assignments from enrolled students and record grades directly' : 'Xem danh sách bài tập đã nộp của sinh viên môn này và nhập điểm trực tiếp'}
                      </p>
                    </div>
                    <span className="text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
                      {isEn ? `Total submissions: ${courseSubmissions.length}` : `Tổng số bài nộp: ${courseSubmissions.length}`}
                    </span>
                  </div>

                  {courseSubmissions.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
                      <p className="font-medium text-sm">{isEn ? 'No submissions yet for this course.' : 'Chưa có bài nộp nào cho môn học này.'}</p>
                    </div>
                  ) : (
                    <div className="space-y-4 w-full">
                      {courseSubmissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                              <span className="text-xs text-blue-600 font-medium ">{sub.assignmentTitle}</span>
                              <h4 className="font-semibold text-slate-900 text-base mt-1">
                                {isEn ? 'Student:' : 'Sinh viên:'} {sub.studentName} <span className="text-slate-400 figure">({sub.studentCode})</span>
                              </h4>
                              <span className="text-xs text-slate-500 block mt-0.5">{isEn ? 'Submitted at:' : 'Nộp lúc:'} {sub.submittedAt}</span>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                sub.status === 'GRADED'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {sub.status === 'GRADED' ? (isEn ? `Graded: ${sub.grade} / 10 pts` : `Đã chấm: ${sub.grade} / 10 điểm`) : (isEn ? 'Pending grading' : 'Chưa chấm điểm')}
                            </span>
                          </div>

                          <div className="p-4 rounded-xl bg-slate-50 text-xs space-y-3 border border-slate-200">
                            <div>
                              <span className="font-medium text-slate-700 block mb-1">{isEn ? 'Student Notes / Message:' : 'Ghi chú / Lời nhắn của Sinh viên:'}</span>
                              <p className="text-slate-600 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-200">
                                "{sub.submissionText || (isEn ? 'No additional notes provided.' : 'Không có ghi chú thêm.')}"
                              </p>
                            </div>

                            {/* Git repository */}
                            {sub.gitRepoUrl && (
                              <div className="flex items-center gap-2 pt-1">
                                <a
                                  href={sub.gitRepoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors shadow-xs"
                                >
                                  <Github className="w-4 h-4" />
                                  <span>{isEn ? `View GitHub Source: ${sub.gitRepoUrl}` : `Xem mã nguồn GitHub: ${sub.gitRepoUrl}`}</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}

                            {/* Files */}
                            {sub.files && sub.files.length > 0 ? (
                              <div className="space-y-1.5 pt-1">
                                <span className="font-medium text-slate-700 block">{isEn ? `Attached files (${sub.files.length} files):` : `Danh sách tệp tin đính kèm (${sub.files.length} tệp):`}</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {sub.files.map((file) => {
                                    const downloadUrl = getSubmissionFileDownloadUrl(file);
                                    return (
                                      <a
                                        key={file.id}
                                        href={downloadUrl}
                                        className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 flex items-center justify-between gap-3 transition-colors group shadow-2xs"
                                        aria-label={`Tải file ${file.fileName}`}
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                                            <FileText className="w-4 h-4" />
                                          </div>
                                          <div className="min-w-0">
                                            <p className="font-medium text-slate-800 group-hover:text-blue-700 truncate">{file.fileName}</p>
                                            <span className="text-xs text-slate-400">
                                              {file.fileSize > 0 ? `${(file.fileSize / 1024).toFixed(1)} KB` : (isEn ? 'Submission file' : 'Tệp bài làm')}
                                            </span>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-blue-600 text-xs font-medium flex-shrink-0">
                                          <Download className="w-4 h-4" />
                                          <span className="hidden sm:inline">{isEn ? 'Download' : 'Tải về'}</span>
                                        </div>
                                      </a>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : sub.fileUrl ? (
                              <div className="pt-1">
                                <a
                                  href={getUploadedFileUrl(sub.fileUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium rounded-lg transition-colors shadow-2xs"
                                >
                                  <Download className="w-4 h-4" />
                                  <span>{isEn ? `Download submission file: ${sub.fileUrl}` : `Tải file bài nộp: ${sub.fileUrl}`}</span>
                                </a>
                              </div>
                            ) : null}
                          </div>

                          {/* Grading Form / View */}
                          {editingSubId === sub.id ? (
                            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
                              <h5 className="font-medium text-xs text-blue-900">{isEn ? 'Enter Grade & Feedback:' : 'Nhập Điểm & Lời nhận xét:'}</h5>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                <div>
                                  <label className="block text-xs font-medium text-slate-700 mb-1">
                                    {isEn ? 'Score (Scale 0-10):' : 'Điểm số (Thang 10):'}
                                  </label>
                                  <input
                                    type="number"
                                    step="0.5"
                                    max="10"
                                    min="0"
                                    value={tempGrade}
                                    onChange={(e) => setTempGrade(parseFloat(e.target.value) || 0)}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900"
                                  />
                                </div>

                                <div className="md:col-span-3">
                                  <label className="block text-xs font-medium text-slate-700 mb-1">
                                    {isEn ? 'Feedback / Notes:' : 'Lời nhận xét / Lời phê:'}
                                  </label>
                                  <input
                                    type="text"
                                    value={tempFeedback}
                                    onChange={(e) => setTempFeedback(e.target.value)}
                                    placeholder={isEn ? "E.g.: Great work, clean architecture" : "Ví dụ: Bài làm tốt, Clean Architecture chuẩn"}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                                  />
                                </div>
                              </div>

                              <div className="flex justify-end gap-2 pt-2">
                                <button
                                  onClick={() => setEditingSubId(null)}
                                  className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg"
                                >
                                  {isEn ? 'Cancel' : 'Hủy'}
                                </button>
                                <button
                                  onClick={() => handleSaveGrade(sub.id)}
                                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-1.5 shadow-xs"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Save Grade' : 'Lưu điểm số'}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between text-xs pt-2">
                              {sub.feedback ? (
                                <span className="text-slate-600">
                                  {isEn ? 'Feedback:' : 'Lời phê:'} <strong className="text-slate-800 italic">"{sub.feedback}"</strong>
                                </span>
                              ) : (
                                <span className="text-slate-400">{isEn ? 'No feedback yet' : 'Chưa có nhận xét'}</span>
                              )}

                              <button
                                onClick={() => {
                                  setEditingSubId(sub.id);
                                  setTempGrade(sub.grade || 8.0);
                                  setTempFeedback(sub.feedback || '');
                                }}
                                className="ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{sub.status === 'GRADED' ? (isEn ? 'Edit Grade' : 'Sửa điểm số') : (isEn ? 'Grade & Feedback' : 'Nhập điểm & Nhận xét')}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
    </>
  );
};
