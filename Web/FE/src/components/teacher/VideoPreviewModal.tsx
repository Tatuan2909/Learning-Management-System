import React from 'react';
import {
  PlayCircle
} from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoHelper';
import { mapToActivityCategory, getActivityMeta } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const VideoPreviewModal: React.FC = () => {
  const {
    t,
    isEn,
    previewVideoLesson,
    setPreviewVideoLesson
  } = useTeacherDashboard();

  return (
    <>
      {previewVideoLesson && (() => {
        const videoInfo = parseVideoUrl(previewVideoLesson.resourceUrl);
        const previewActivityMeta = getActivityMeta(mapToActivityCategory(previewVideoLesson.activityType), isEn);
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-sm overflow-hidden text-slate-900 space-y-4">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${previewActivityMeta.color}`}>
                      {previewActivityMeta.label}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{isEn ? `Week ${previewVideoLesson.weekNumber}` : `Tuần ${previewVideoLesson.weekNumber}`}</span>
                  </div>
                  <h3 className="font-semibold text-base text-slate-900 mt-1">
                    {previewVideoLesson.title}
                  </h3>
                </div>
                <button
                  onClick={() => setPreviewVideoLesson(null)}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="px-5">
                <div className="bg-black rounded-2xl overflow-hidden aspect-video w-full shadow-sm flex items-center justify-center">
                  {videoInfo.embedUrl ? (
                    videoInfo.isDirectVideo ? (
                      <video controls className="w-full h-full" src={videoInfo.embedUrl}>
                        {isEn ? 'Browser does not support video tag.' : 'Trình duyệt không hỗ trợ thẻ video.'}
                      </video>
                    ) : (
                      <iframe
                        className="w-full h-full"
                        src={videoInfo.embedUrl}
                        title={previewVideoLesson.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      ></iframe>
                    )
                  ) : (
                    <div className="text-center p-8 text-slate-400 space-y-2">
                      <PlayCircle className="w-12 h-12 mx-auto text-slate-600" />
                      <p className="text-xs">{isEn ? `Valid resource not found from URL: ${previewVideoLesson.resourceUrl || '(Empty)'}` : `Không tìm thấy nguồn tài nguyên hợp lệ từ URL: ${previewVideoLesson.resourceUrl || '(Trống)'}`}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="truncate max-w-md text-slate-500">
                  <span className="font-semibold text-slate-700">{isEn ? 'URL: ' : 'Đường dẫn: '}</span>
                  <span className="figure text-blue-600">{previewVideoLesson.resourceUrl || (isEn ? 'Not configured' : 'Chưa cấu hình')}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewVideoLesson(null)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors"
                  >
                    {isEn ? 'Close' : 'Đóng'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
