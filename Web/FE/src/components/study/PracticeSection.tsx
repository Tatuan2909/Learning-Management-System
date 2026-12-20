import React from 'react';
import {
  FileText,
  CheckCircle2,
  MessageSquare,
  BookOpen,
  ExternalLink,
  Check,
  Award,
  Clock,
  Send,
  Upload,
  Download,
  Trash2,
  Paperclip,
  FolderUp,
  FileArchive,
  Github,
  Calendar
} from 'lucide-react';
import { CurriculumItem, PracticeSubmission } from './types';
import { formatFileSize } from './helpers';

interface PracticeSectionProps {
  activity: CurriculumItem;
  practiceSubmissions: Record<string, PracticeSubmission>;
  isSubmittingPractice: boolean;
  stagedFiles: File[];
  setStagedFiles: React.Dispatch<React.SetStateAction<File[]>>;
  stagedGitUrl: string;
  setStagedGitUrl: React.Dispatch<React.SetStateAction<string>>;
  stagedNote: string;
  setStagedNote: React.Dispatch<React.SetStateAction<string>>;
  isDragOver: boolean;
  setIsDragOver: React.Dispatch<React.SetStateAction<boolean>>;
  isEditingPractice: boolean;
  setIsEditingPractice: React.Dispatch<React.SetStateAction<boolean>>;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFilesAdded: (filesList: FileList | null) => void;
  handleRemoveStagedFile: (fileName: string) => void;
  handleSubmitPractice: (activityId: string) => void | Promise<void>;
  handleDeleteSubmission: (activityId: string) => void | Promise<void>;
  handleStartEditSubmission: (submission: PracticeSubmission) => void;
  handleDownloadFile: (fileName: string, fileUrl?: string) => void;
}

// Dedicated Practice Activity View with Assignment File Upload & Status
export const PracticeSection: React.FC<PracticeSectionProps> = ({
  activity,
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
}) => {
  const submission = practiceSubmissions[activity.id];

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
      {/* Practice Title and Badges */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full ">
            Bài luyện tập thực hành & Nộp bài
          </span>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-slate-200">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Hạn chót: 23:59 Chủ Nhật (Tuần này)</span>
          </span>
        </div>
        <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-2">
          {activity.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Thực hành viết mã nguồn và đóng gói mã nguồn (.zip, .rar...) hoặc gửi liên kết Git repository để nộp bài đánh giá.
        </p>
      </div>

      {/* Requirements Card */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs leading-relaxed text-slate-700">
        <div className="flex items-center gap-2 font-medium text-slate-900 text-sm">
          <FileText className="w-4 h-4 text-blue-600" />
          <h4>Yêu cầu thực hành:</h4>
        </div>
        <ul className="list-disc list-inside space-y-1.5 pl-1">
          <li>Khởi tạo Web API project với .NET 8 SDK sử dụng kiến trúc Clean Architecture.</li>
          <li>Triển khai tầng Domain với Entity Course, Student và Lesson.</li>
          <li>Sử dụng Entity Framework Core với PostgreSQL Migration.</li>
          <li>Đảm bảo các Endpoint tuân thủ quy chuẩn RESTful và phản hồi đúng HTTP Status Code.</li>
          <li>Đóng gói mã nguồn thành tệp nén (.ZIP / .RAR) hoặc đính kèm link GitHub / GitLab cá nhân.</li>
        </ul>
      </div>

      {/* Submission Status Table */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Bảng trạng thái bài nộp</span>
          </h4>
          {submission && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Đã ghi nhận bài nộp
            </span>
          )}
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {/* Status row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-white">
            <span className="font-medium text-slate-600 sm:col-span-1">Trạng thái nộp bài:</span>
            <div className="sm:col-span-2">
              {submission ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Đã nộp bài để chấm điểm
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  Chưa nộp bài
                </span>
              )}
            </div>
          </div>

          {/* Grading row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-slate-50/50">
            <span className="font-medium text-slate-600 sm:col-span-1">Trạng thái chấm điểm:</span>
            <div className="sm:col-span-2">
              {submission?.gradingStatus === 'GRADED' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                  <Award className="w-3.5 h-3.5" />
                  Đã chấm: {submission.grade || '10/10'}
                </span>
              ) : (
                <span className="text-slate-500 font-medium">Chưa chấm điểm (Đang chờ giảng viên chấm)</span>
              )}
            </div>
          </div>

          {/* Submission Time row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-white">
            <span className="font-medium text-slate-600 sm:col-span-1">Thời gian nộp lần cuối:</span>
            <span className="sm:col-span-2 text-slate-800 font-medium">
              {submission ? submission.submittedAt : '—'}
            </span>
          </div>

          {/* Submitted Files row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-slate-50/50">
            <span className="font-medium text-slate-600 sm:col-span-1">Tệp bài nộp đã gửi:</span>
            <div className="sm:col-span-2">
              {submission && submission.files && submission.files.length > 0 ? (
                <div className="space-y-2">
                  {submission.files.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                          <FileArchive className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate text-xs">{file.name}</p>
                          <span className="text-xs text-slate-400">{formatFileSize(file.size)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadFile(file.name, file.url)}
                        className="px-2.5 py-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 border border-blue-200"
                        title="Tải tệp này về máy"
                      >
                        <Download className="w-3 h-3" />
                        <span>Tải xuống</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-slate-400 italic">Chưa có tệp tin nào được gửi</span>
              )}
            </div>
          </div>

          {/* Git Repository link row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-white">
            <span className="font-medium text-slate-600 sm:col-span-1">Kho lưu trữ Git:</span>
            <div className="sm:col-span-2">
              {submission?.gitRepoUrl ? (
                <a
                  href={submission.gitRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline bg-blue-50/60 px-3 py-1.5 rounded-lg border border-blue-200"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span className="truncate max-w-xs">{submission.gitRepoUrl}</span>
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </a>
              ) : (
                <span className="text-slate-400 italic">—</span>
              )}
            </div>
          </div>

          {/* Student Note row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-slate-50/50">
            <span className="font-medium text-slate-600 sm:col-span-1">Ghi chú của sinh viên:</span>
            <div className="sm:col-span-2">
              {submission?.note ? (
                <p className="text-slate-700 bg-white p-3 rounded-xl border border-slate-200 italic">
                  "{submission.note}"
                </p>
              ) : (
                <span className="text-slate-400 italic">—</span>
              )}
            </div>
          </div>

          {/* Teacher Feedback row */}
          {submission?.feedback && (
            <div className="grid grid-cols-1 sm:grid-cols-3 p-4 gap-2 bg-indigo-50/60 border-t border-indigo-100">
              <span className="font-medium text-indigo-900 sm:col-span-1 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" />
                <span>Lời nhận xét của giảng viên:</span>
              </span>
              <div className="sm:col-span-2">
                <p className="text-slate-800 bg-white p-3 rounded-xl border border-indigo-200 text-xs leading-relaxed font-medium">
                  {submission.feedback}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Existing Submission Action Buttons (When already submitted and not in edit mode) */}
      {submission && !isEditingPractice && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleStartEditSubmission(submission)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg transition-colors shadow-xs flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Chỉnh sửa bài nộp</span>
            </button>
            <button
              onClick={() => handleDeleteSubmission(activity.id)}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hủy / Xóa bài nộp</span>
            </button>
          </div>

          <div className="px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border-emerald-300">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>Đã nộp & Hoàn thành</span>
          </div>
        </div>
      )}

      {/* Upload / Submission Form (When not submitted OR in editing mode) */}
      {(!submission || isEditingPractice) && (
        <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h4 className="text-sm font-medium text-slate-900 flex items-center gap-2">
              <FolderUp className="w-4.5 h-4.5 text-blue-600" />
              <span>{isEditingPractice ? 'Chỉnh sửa và cập nhật bài nộp' : 'Tải lên bài tập thực hành'}</span>
            </h4>
            {isEditingPractice && (
              <button
                onClick={() => {
                  setIsEditingPractice(false);
                  setStagedFiles([]);
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Hủy chỉnh sửa
              </button>
            )}
          </div>

          {/* Drag & Drop File Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              handleFilesAdded(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-colors cursor-pointer ${
              isDragOver
                ? 'border-blue-500 bg-blue-50/70 scale-[0.99]'
                : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-blue-50/20'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                handleFilesAdded(e.target.files);
                if (e.target) e.target.value = '';
              }}
              multiple
              className="hidden"
              accept=".zip,.rar,.7z,.pdf,.docx,.doc,.txt,.tar,.gz,.cs,.ts,.js,.json,.png,.jpg"
            />
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs">
              <Upload className="w-6 h-6" />
            </div>
            <h5 className="font-medium text-sm text-slate-800">
              Kéo và thả tệp tin bài làm vào đây, hoặc <span className="text-blue-600 underline">chọn từ máy tính</span>
            </h5>
            <p className="text-xs text-slate-400 mt-1">
              Hỗ trợ tệp nén mã nguồn (.ZIP, .RAR, .7Z), tài liệu (.PDF, .DOCX) - Tối đa 50MB/file
            </p>
          </div>

          {/* Staged Files Preview List */}
          {stagedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-700 flex items-center justify-between">
                <span>Tệp mới đã chọn để tải lên ({stagedFiles.length}):</span>
                <button
                  onClick={() => setStagedFiles([])}
                  className="text-xs text-rose-600 hover:underline font-semibold"
                >
                  Xóa tất cả tệp đã chọn
                </button>
              </div>
              <div className="space-y-1.5">
                {stagedFiles.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                        <Paperclip className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 truncate max-w-xs">{file.name}</p>
                        <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveStagedFile(file.name)}
                      className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Gỡ tệp này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Git Repository Link Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Github className="w-3.5 h-3.5 text-slate-700" />
              <span>Liên kết Git Repository (Tùy chọn)</span>
            </label>
            <input
              type="url"
              value={stagedGitUrl}
              onChange={(e) => setStagedGitUrl(e.target.value)}
              placeholder="https://github.com/username/project-dotnet-api"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            />
          </div>

          {/* Student Notes / Ghi chú */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-slate-700" />
              <span>Ghi chú / Nhận xét thêm của sinh viên (Tùy chọn)</span>
            </label>
            <textarea
              rows={3}
              value={stagedNote}
              onChange={(e) => setStagedNote(e.target.value)}
              placeholder="Mô tả tóm tắt quá trình thực hiện bài tập, cấu hình chạy thử hoặc lưu ý cho giảng viên..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white resize-none"
            />
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            {isEditingPractice && (
              <button
                onClick={() => {
                  setIsEditingPractice(false);
                  setStagedFiles([]);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>
            )}
            <button
              disabled={isSubmittingPractice}
              onClick={() => handleSubmitPractice(activity.id)}
              className={`px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 ${
                isSubmittingPractice ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {isSubmittingPractice
                  ? 'Đang gửi bài lên hệ thống...'
                  : isEditingPractice
                  ? 'Lưu thay đổi bài nộp'
                  : 'Nộp bài & Hoàn thành'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
