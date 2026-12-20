import React from 'react';
import {
  ArrowRight,
  FileText,
  BookOpen,
  ExternalLink,
  Check,
  Download,
  Maximize2,
  Minimize2,
  Eye
} from 'lucide-react';
import { parseDocumentUrl } from '../../utils/documentHelper';
import { CurriculumItem } from './types';
import { getActivityTypeLabel } from './helpers';
import { renderDocumentReaderContent } from './DocumentReaderContent';

interface DocumentActivityViewProps {
  selectedActivity: CurriculumItem;
  nextActivity: CurriculumItem | null;
  handleOpenActivity: (item: CurriculumItem) => void;
  docFullscreen: boolean;
  setDocFullscreen: React.Dispatch<React.SetStateAction<boolean>>;
  docViewMode: 'embed' | 'reader';
  setDocViewMode: React.Dispatch<React.SetStateAction<'embed' | 'reader'>>;
}

/* 3. PDF / DOCX DOCUMENT DEDICATED PAGE */
export const DocumentActivityView: React.FC<DocumentActivityViewProps> = ({
  selectedActivity,
  nextActivity,
  handleOpenActivity,
  docFullscreen,
  setDocFullscreen,
  docViewMode,
  setDocViewMode
}) => {
  const docEmbedInfo = parseDocumentUrl(selectedActivity.contentUrl, selectedActivity.type);

  return (
    <div className={`space-y-5 transition-colors ${docFullscreen ? 'fixed inset-0 z-50 p-4 sm:p-6 bg-slate-900/95 flex flex-col overflow-y-auto' : ''}`}>
      {/* Document Header & Controls Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            selectedActivity.type === 'PDF' ? 'bg-rose-50 text-rose-600 border border-rose-200' : 'bg-blue-50 text-blue-600 border border-blue-200'
          }`}>
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                selectedActivity.type === 'PDF' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {getActivityTypeLabel(selectedActivity.type)}
              </span>
              <span className="text-xs text-slate-400 font-medium truncate">Tài liệu học tập trực tuyến</span>
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 truncate mt-0.5">
              {selectedActivity.title}
            </h3>
          </div>
        </div>

        {/* Right action controls */}
        <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-end">
          {/* Switch View Modes */}
          <div className="p-1 bg-slate-100 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setDocViewMode('embed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                docViewMode === 'embed'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Mở trong khung nhúng trực tiếp"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Khung nhúng</span>
            </button>
            <button
              type="button"
              onClick={() => setDocViewMode('reader')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                docViewMode === 'reader'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Mở bản đọc chi tiết"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Bản đọc chi tiết</span>
            </button>
          </div>

          {/* Fullscreen button */}
          <button
            type="button"
            onClick={() => setDocFullscreen((prev) => !prev)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors text-xs font-medium flex items-center gap-1.5"
            title={docFullscreen ? 'Thu nhỏ cửa sổ' : 'Phóng to toàn màn hình'}
          >
            {docFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{docFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}</span>
          </button>

          {/* Open in new tab */}
          {selectedActivity.contentUrl && (
            <a
              href={selectedActivity.contentUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors text-xs font-medium flex items-center gap-1.5"
              title="Mở tài liệu ở tab mới"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Mở tab mới</span>
            </a>
          )}

          {/* Download button */}
          {selectedActivity.contentUrl && (
            <a
              href={selectedActivity.contentUrl}
              download
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors text-xs font-medium flex items-center gap-1.5"
              title="Tải tệp tài liệu về máy"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Tải về</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Embedded Viewer Area */}
      <div className={`w-full bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden ${
        docFullscreen ? 'flex-1 min-h-[600px]' : 'min-h-[750px] lg:min-h-[850px]'
      }`}>
        {docViewMode === 'embed' && docEmbedInfo.embedUrl ? (
          <div className="w-full h-full flex flex-col relative bg-slate-50">
            <iframe
              src={docEmbedInfo.embedUrl}
              title={selectedActivity.title}
              className="w-full flex-1 border-0 min-h-[750px] lg:min-h-[850px] bg-white"
              allow="fullscreen"
            />
          </div>
        ) : (
          /* Reader View */
          <div className="p-6 sm:p-10 max-w-4xl mx-auto overflow-y-auto">
            {renderDocumentReaderContent(selectedActivity)}
          </div>
        )}
      </div>

      {/* Bottom Guidance and Next Lesson Navigation */}
      {!docFullscreen && (
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 text-xs sm:text-sm">Đã tự động ghi nhận hoàn thành bài học</h4>
              <p className="text-xs text-slate-500">
                Hệ thống đã tự động mở xem tài liệu và cập nhật tiến độ học phần cho bạn.
              </p>
            </div>
          </div>

          {nextActivity && !nextActivity.isLocked ? (
            <button
              onClick={() => handleOpenActivity(nextActivity)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer"
            >
              <span>Chuyển sang bài tiếp theo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-4 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-xs rounded-lg flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đã hoàn thành nội dung</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
