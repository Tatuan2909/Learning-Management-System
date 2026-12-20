import React from 'react';
import {
  Bell
} from 'lucide-react';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CourseAnnouncementsTab: React.FC = () => {
  const {
    t,
    isEn,
    courseTab,
    announcements,
    annTitle,
    setAnnTitle,
    annContent,
    setAnnContent,
    annPinned,
    setAnnPinned,
    currentCourse,
    courseAnnouncements,
    handleCreateAnnouncement
  } = useTeacherDashboard();

  return (
    <>
              {courseTab === 'announcements' && (
                <div className="space-y-6 w-full">
                  {/* Post Form */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                    <h4 className="font-semibold text-slate-900 text-base flex items-center gap-2">
                      <Bell className="w-5 h-5 text-blue-600" />
                      {isEn ? `Post New Announcement for ${currentCourse.courseCode}` : `Đăng thông báo mới cho môn ${currentCourse.courseCode}`}
                    </h4>

                    <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">
                          {isEn ? 'Announcement Title:' : 'Tiêu đề thông báo:'}
                        </label>
                        <input
                          type="text"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          placeholder={isEn ? "E.g.: Project submission deadline or tutorial schedule..." : "Ví dụ: Lịch nộp Bài tập lớn hoặc Thông báo phụ đạo..."}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-slate-700 mb-1">
                          {isEn ? 'Detailed Content:' : 'Nội dung chi tiết thông báo:'}
                        </label>
                        <textarea
                          rows={3}
                          value={annContent}
                          onChange={(e) => setAnnContent(e.target.value)}
                          placeholder={isEn ? "Enter announcement content to broadcast to all enrolled students..." : "Nhập nội dung thông báo gửi đến toàn bộ sinh viên đang theo học môn này..."}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={annPinned}
                            onChange={(e) => setAnnPinned(e.target.checked)}
                            className="w-4 h-4 text-blue-600 rounded"
                          />
                          <span>{isEn ? 'Pin announcement to the top of course page' : 'Ghim thông báo lên đầu trang môn học'}</span>
                        </label>

                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
                        >
                          <Bell className="w-4 h-4" />
                          <span>{isEn ? 'Publish Announcement' : 'Đăng thông báo'}</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of Announcements */}
                  <div className="space-y-4">
                    {courseAnnouncements.map((ann) => (
                      <div
                        key={ann.id}
                        className={`bg-white p-5 rounded-2xl border shadow-2xs space-y-2 ${
                          ann.isPinned ? 'border-blue-200 bg-blue-50/20' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-slate-900 text-base flex items-center gap-2">
                            {ann.title}
                          </h5>
                          <span className="text-xs text-slate-400">{ann.createdAt}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
    </>
  );
};
