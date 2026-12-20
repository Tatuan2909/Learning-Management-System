import React from 'react';
import {
  ArrowRight,
  PlayCircle,
  Check
} from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoHelper';
import { CurriculumItem } from './types';

interface VideoActivityViewProps {
  selectedActivity: CurriculumItem;
  nextActivity: CurriculumItem | null;
  handleOpenActivity: (item: CurriculumItem) => void;
}

/* 2. SCORM / VIDEO / LECTURE DEDICATED PAGE */
export const VideoActivityView: React.FC<VideoActivityViewProps> = ({ selectedActivity, nextActivity, handleOpenActivity }) => {
  const videoInfo = parseVideoUrl(selectedActivity.contentUrl);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
      <div>
        <span className="text-xs font-medium bg-amber-100 text-amber-800 px-3 py-1 rounded-full ">
          Bài giảng Video
        </span>
        <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-2">
          {selectedActivity.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Xem hết nội dung bài giảng video để nắm chắc kiến thức trước khi làm bài tập và bài trắc nghiệm.
        </p>
      </div>

      {/* Theater Video Player */}
      <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video w-full shadow-sm border border-slate-800 relative group flex items-center justify-center">
        {videoInfo.embedUrl ? (
          videoInfo.isDirectVideo ? (
            <video
              className="w-full h-full"
              controls
              playsInline
              src={videoInfo.embedUrl}
            >
              Trình duyệt của bạn không hỗ trợ phát thẻ video trực tiếp.
            </video>
          ) : (
            <iframe
              className="w-full h-full"
              src={videoInfo.embedUrl}
              title={selectedActivity.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          )
        ) : (
          <div className="text-center p-8 text-slate-400 space-y-3">
            <PlayCircle className="w-16 h-16 mx-auto text-slate-600 opacity-60" />
            <p className="text-sm font-semibold">Chưa có liên kết video hoặc URL không khả dụng.</p>
            <p className="text-xs text-slate-500">Giảng viên có thể cập nhật đường link video trong Bảng điều khiển giảng viên.</p>
          </div>
        )}
      </div>

      {/* Study Notes & Completion Action */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-medium text-slate-900 text-sm">Hướng dẫn học tập:</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hệ thống đã tự động ghi nhận hoàn thành bài học này khi bạn vào xem bài giảng.
          </p>
        </div>

        {nextActivity && !nextActivity.isLocked ? (
          <button
            onClick={() => handleOpenActivity(nextActivity)}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer"
          >
            <span>Chuyển sang bài tiếp theo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="px-4 py-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-xs rounded-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Đã hoàn thành</span>
          </div>
        )}
      </div>
    </div>
  );
};
