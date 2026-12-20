import React from 'react';
import {
  ExternalLink,
  Send
} from 'lucide-react';
import { CurriculumItem } from './types';

interface SimpleActivityViewProps {
  selectedActivity: CurriculumItem;
}

/* 5. ANNOUNCEMENT DEDICATED PAGE */
export const AnnouncementActivityView: React.FC<SimpleActivityViewProps> = ({ selectedActivity }) => (
  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
    <div>
      <span className="text-xs font-medium bg-purple-100 text-purple-800 px-3 py-1 rounded-full ">
        Bảng tin & Diễn đàn trao đổi
      </span>
      <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-2">
        {selectedActivity.title}
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Không gian thảo luận, đặt câu hỏi cho Giảng viên và bạn cùng lớp.
      </p>
    </div>

    <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 text-xs text-purple-900 space-y-2">
      <strong className="block text-sm font-medium">Thông báo từ Giảng viên (TS. Nguyễn Văn A):</strong>
      <p className="leading-relaxed">
        Chào các em, tuần này chúng ta học về Clean Architecture và RESTful API. Hãy xem trước slide PDF và làm bài trắc nghiệm cuối tuần 1 để kịp mở khóa nội dung tuần 2 nhé!
      </p>
    </div>

    <div className="space-y-3">
      <h4 className="font-medium text-slate-900 text-sm">Gửi câu hỏi hoặc ý kiến thảo luận:</h4>
      <textarea
        rows={3}
        placeholder="Nhập nội dung câu hỏi của bạn..."
        className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-blue-600"
      ></textarea>
      <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs rounded-lg shadow-xs transition-colors flex items-center gap-1.5">
        <Send className="w-3.5 h-3.5" />
        <span>Gửi thảo luận</span>
      </button>
    </div>
  </div>
);

/* 6. LINK / OVERVIEW DEDICATED PAGE */
export const LinkActivityView: React.FC<SimpleActivityViewProps> = ({ selectedActivity }) => (
  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
    <div>
      <span className="text-xs font-medium bg-teal-100 text-teal-800 px-3 py-1 rounded-full ">
        Liên kết & Tài nguyên ngoài
      </span>
      <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-2">
        {selectedActivity.title}
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        Tài nguyên mã nguồn tham khảo được lưu trữ trên kho lưu trữ trực tuyến.
      </p>
    </div>

    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
      <p className="text-xs text-slate-700 leading-relaxed">
        Kho mã nguồn mẫu: <strong>{selectedActivity.contentUrl || 'https://github.com/Tatuan2909/Learning-Management-System'}</strong>
      </p>
      <a
        href={selectedActivity.contentUrl || 'https://github.com/Tatuan2909/Learning-Management-System'}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-lg shadow-xs transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
        <span>Mở kho lưu trữ GitHub</span>
      </a>
    </div>
  </div>
);
