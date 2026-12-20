import React from 'react';
import {
  BookOpen,
  PlusCircle,
  FileText,
  Download,
  Edit3,
  Clock,
  Trash2,
  Lock,
  Unlock,
  PlayCircle,
  ExternalLink,
  Paperclip,
  Sparkles
} from 'lucide-react';
import { getUploadedFileUrl, teacherActivityOrder, mapToActivityCategory, getActivityMeta } from './helpers';
import { useTeacherDashboard } from './TeacherDashboardContext';

export const CourseLessonsTab: React.FC = () => {
  const {
    t,
    isEn,
    courseTab,
    lessons,
    setPreviewVideoLesson,
    courseLessons,
    introLessons,
    courseWeekNumbers,
    openAddActivityModal,
    openEditActivityModal,
    handleDeleteLesson,
    handleToggleLessonLock
  } = useTeacherDashboard();

  return (
    <>
              {courseTab === 'lessons' && (
                <div className="space-y-6 w-full">
                  <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-base">{t('lessonsTabTitle')}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('lessonsTabSub')}
                      </p>
                    </div>
                    <button
                      onClick={() => openAddActivityModal()}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center gap-2 shadow-xs transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{t('addWeekActivityBtn')}</span>
                    </button>
                  </div>

                  <div className="space-y-5 w-full">
                    {/* SECTION 0: GIỚI THIỆU MÔN HỌC (Ở TRÊN HOẠT ĐỘNG TUẦN 1) */}
                    <div className="bg-white rounded-2xl border border-blue-200/80 shadow-2xs overflow-hidden">
                      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs flex-shrink-0">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h5 className="font-semibold text-slate-900 text-base">{t('introSectionTitle')}</h5>
                              <span className="text-xs font-semibold text-blue-700 bg-blue-100 border border-blue-200 px-2.5 py-0.5 rounded-full ">
                                {t('introSectionBadge')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {t('introSectionDesc')} ({introLessons.length} {t('lessonsUnit')})
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => openAddActivityModal(0, 'DOCUMENT')}
                          className="px-3 py-1.5 bg-white border border-slate-300 hover:border-blue-600 hover:text-blue-700 text-slate-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>{t('addIntroMaterialBtn')}</span>
                        </button>
                      </div>

                      {/* Intro Items Content */}
                      <div className="p-4">
                        {introLessons.length === 0 ? (
                          <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-slate-500 text-xs space-y-2">
                            <Sparkles className="w-6 h-6 text-blue-500 mx-auto opacity-60" />
                            <p className="font-medium text-slate-600">{t('noIntroMaterialMsg')}</p>
                            <button
                              onClick={() => openAddActivityModal(0, 'DOCUMENT')}
                              className="text-xs text-blue-600 font-medium hover:underline"
                            >
                              + {t('addIntroNowBtn')}
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                            {introLessons.map((item) => {
                              const meta = getActivityMeta(mapToActivityCategory(item.activityType), isEn);
                              const Icon = meta.icon;
                              return (
                                <div
                                  key={item.id}
                                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-blue-300 hover:shadow-xs transition-colors flex flex-col justify-between space-y-3"
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.color}`}>
                                        <Icon className="w-3 h-3" />
                                        {meta.label}
                                      </span>
                                      <button
                                        onClick={() => handleToggleLessonLock(item.id)}
                                        className={`shrink-0 text-xs font-medium rounded-full px-2 py-0.5 border cursor-pointer transition-colors ${
                                          item.isUnlocked
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                        }`}
                                      >
                                        {item.isUnlocked ? (isEn ? 'Open' : 'Đang mở') : (isEn ? 'Locked' : 'Khóa')}
                                      </button>
                                    </div>
                                    <h6 className="font-medium text-slate-900 text-xs leading-snug line-clamp-2" title={item.title}>
                                      {item.title}
                                    </h6>
                                    {item.subtitle && (
                                      <p className="text-xs text-slate-500 line-clamp-1">{item.subtitle}</p>
                                    )}
                                  </div>

                                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs">
                                    {item.resourceUrl ? (
                                      <a
                                        href={getUploadedFileUrl(item.resourceUrl)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>{isEn ? 'View Material' : 'Xem tài liệu'}</span>
                                      </a>
                                    ) : (
                                      <span className="text-slate-400">{isEn ? 'Text Content' : 'Nội dung văn bản'}</span>
                                    )}
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => openEditActivityModal(item)}
                                        className="p-1 text-slate-400 hover:text-blue-600 rounded-md hover:bg-slate-100"
                                        title={isEn ? 'Edit' : 'Chỉnh sửa'}
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteLesson(item.id, item.title)}
                                        className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100"
                                        title={isEn ? 'Delete' : 'Xóa'}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {courseWeekNumbers.map((weekNumber) => {
                      const weekItems = courseLessons.filter((lesson) => lesson.weekNumber === weekNumber);
                      const availableActivityCount = teacherActivityOrder.filter((type) =>
                        weekItems.some((lesson) => mapToActivityCategory(lesson.activityType) === type)
                      ).length;
                      return (
                        <div key={weekNumber} className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                          <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <h5 className="font-semibold text-slate-900 text-sm">
                                {isEn ? `Week ${weekNumber}` : `Tuần ${weekNumber}`}
                              </h5>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {availableActivityCount}/{teacherActivityOrder.length} {isEn ? 'activity types ready for this week' : 'loại hoạt động đã sẵn sàng cho tuần này'} ({weekItems.length} {isEn ? 'activities' : 'hoạt động'})
                              </p>
                            </div>
                            <button
                              onClick={() => openAddActivityModal(weekNumber)}
                              className="px-3 py-1.5 bg-white border border-slate-300 hover:border-blue-600 hover:text-blue-700 text-slate-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>{isEn ? `Add Week ${weekNumber} Activity` : `Thêm hoạt động tuần ${weekNumber}`}</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 p-4">
                            {teacherActivityOrder.map((type) => {
                              const meta = getActivityMeta(type, isEn);
                              const Icon = meta.icon;
                              const matchingItems = weekItems.filter(
                                (lesson) => mapToActivityCategory(lesson.activityType) === type
                              );
                              const hasItems = matchingItems.length > 0;

                              return (
                                <div
                                  key={type}
                                  className={`min-h-[175px] rounded-2xl border p-4 flex flex-col justify-between ${
                                    hasItems ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-50 border-dashed border-slate-300'
                                  }`}
                                >
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.color}`}>
                                        <Icon className="w-3 h-3" />
                                        {meta.label}
                                      </span>
                                      {hasItems && (
                                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                          {matchingItems.length} {isEn ? 'items' : 'mục'}
                                        </span>
                                      )}
                                    </div>

                                    {hasItems ? (
                                      <div className="space-y-3">
                                        {matchingItems.map((item) => (
                                          <div key={item.id} className="space-y-1.5 pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                                            <div className="flex items-start justify-between gap-2">
                                              <h6 className="font-medium text-slate-900 text-xs leading-snug line-clamp-2">{item.title}</h6>
                                              <button
                                                onClick={() => handleToggleLessonLock(item.id)}
                                                className={`shrink-0 text-xs font-medium rounded-full px-2 py-0.5 border cursor-pointer transition-colors ${
                                                  item.isUnlocked
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                                }`}
                                                title={isEn ? "Click to toggle lock state" : "Bấm để đổi trạng thái khóa/mở"}
                                              >
                                                {item.isUnlocked ? (isEn ? 'Open' : 'Mở') : (isEn ? 'Locked' : 'Khóa')}
                                              </button>
                                            </div>
                                            <div className="space-y-0.5 text-xs text-slate-500">
                                              <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {item.durationMinutes} {isEn ? 'mins' : 'phút'}
                                              </span>
                                              {item.resourceUrl && (
                                                mapToActivityCategory(item.activityType) === 'DOCUMENT' ? (
                                                  <a
                                                    href={getUploadedFileUrl(item.resourceUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-rose-600 hover:underline font-semibold truncate"
                                                    title={item.subtitle || item.title || item.resourceUrl}
                                                  >
                                                    <Paperclip className="w-3 h-3 shrink-0" />
                                                    <span className="truncate">{item.subtitle || (isEn ? 'Attached document' : 'Tài liệu đính kèm')}</span>
                                                  </a>
                                                ) : (
                                                  <span className="block truncate text-blue-600 hover:underline" title={item.resourceUrl}>
                                                    Link: {item.resourceUrl}
                                                  </span>
                                                )
                                              )}
                                              {item.dueDate && <span className="block text-slate-400">{isEn ? 'Due:' : 'Hạn:'} {item.dueDate}</span>}
                                              {item.password && <span className="block text-indigo-600 font-medium">{isEn ? 'Quiz password protected' : 'Có mật khẩu quiz'}</span>}
                                            </div>
                                            <div className="flex items-center gap-1.5 pt-1">
                                              {item.resourceUrl && (
                                                mapToActivityCategory(item.activityType) === 'DOCUMENT' ? (
                                                  <a
                                                    href={getUploadedFileUrl(item.resourceUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
                                                    title={isEn ? "View document file" : "Xem tệp tài liệu"}
                                                  >
                                                    <FileText className="w-3.5 h-3.5 text-rose-600" />
                                                    <span>{isEn ? 'View' : 'Xem'}</span>
                                                  </a>
                                                ) : (
                                                  <button
                                                    onClick={() => setPreviewVideoLesson(item)}
                                                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
                                                    title={isEn ? "Watch video lecture" : "Xem video YouTube / bài giảng"}
                                                  >
                                                    <PlayCircle className="w-3.5 h-3.5 text-red-600" />
                                                    <span>{isEn ? 'View' : 'Xem'}</span>
                                                  </button>
                                                )
                                              )}
                                              <button
                                                onClick={() => openEditActivityModal(item)}
                                                className="flex-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
                                              >
                                                <Edit3 className="w-3 h-3" />
                                                <span>{isEn ? 'Edit' : 'Sửa'}</span>
                                              </button>
                                              <button
                                                onClick={() => handleDeleteLesson(item.id, item.title)}
                                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
                                                title={isEn ? "Delete activity" : "Xóa hoạt động khỏi CSDL"}
                                              >
                                                <Trash2 className="w-3 h-3" />
                                                <span>{isEn ? 'Delete' : 'Xóa'}</span>
                                              </button>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                                        {isEn ? `No ${meta.label.toLowerCase()} for this week yet.` : `Chưa có ${meta.label.toLowerCase()} cho tuần này.`}
                                      </p>
                                    )}
                                  </div>

                                  {!hasItems && (
                                    <button
                                      onClick={() => openAddActivityModal(weekNumber, type)}
                                      className="mt-4 w-full px-3 py-2 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 font-medium text-xs rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                                    >
                                      <PlusCircle className="w-3.5 h-3.5" />
                                      <span>{isEn ? `Add ${meta.label}` : `Thêm ${meta.label}`}</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* DANH SÁCH CHI TIẾT TẤT CẢ HOẠT ĐỘNG */}
                  <div className="space-y-3 w-full">
                    <div className="flex items-center justify-between pt-2">
                      <h5 className="font-semibold text-slate-800 text-sm">
                        {isEn ? `All Course Activities (${courseLessons.length} activities)` : `Toàn bộ danh sách hoạt động khóa học (${courseLessons.length} hoạt động)`}
                      </h5>
                    </div>
                    {courseLessons.length === 0 ? (
                      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
                        {isEn ? 'This course has no activities yet. Click "Add Activity" to start designing content.' : 'Khóa học hiện chưa có hoạt động nào. Hãy bấm "Thêm hoạt động tuần học" để bắt đầu thiết kế nội dung giảng dạy.'}
                      </div>
                    ) : (
                      courseLessons.map((les) => {
                        const meta = getActivityMeta(mapToActivityCategory(les.activityType), isEn);
                        const Icon = meta.icon;
                        return (
                          <div
                            key={les.id}
                            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-semibold flex items-center justify-center text-sm border border-blue-200 shrink-0">
                                {les.lessonNumber}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.color}`}>
                                    <Icon className="w-2.5 h-2.5" />
                                    {meta.label}
                                  </span>
                                  <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                                    les.weekNumber === 0 || les.isIntro || (les.sectionTitle && les.sectionTitle.includes('Giới thiệu'))
                                      ? 'text-blue-700 bg-blue-100 border border-blue-200'
                                      : 'text-slate-600 bg-slate-100'
                                  }`}>
                                    {les.weekNumber === 0 || les.isIntro || (les.sectionTitle && les.sectionTitle.includes('Giới thiệu'))
                                      ? (isEn ? 'Course Introduction' : 'Giới thiệu môn học')
                                      : (isEn ? `Week ${les.weekNumber}` : `Tuần ${les.weekNumber}`)}
                                  </span>
                                  <h5 className="font-medium text-slate-900 text-sm">{les.title}</h5>
                                </div>
                                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3 mt-1">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" /> {les.durationMinutes} {isEn ? 'mins' : 'phút'}
                                  </span>
                                  {les.resourceUrl && (
                                    mapToActivityCategory(les.activityType) === 'DOCUMENT' ? (
                                      <a
                                        href={getUploadedFileUrl(les.resourceUrl)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="truncate max-w-xs text-rose-600 hover:underline flex items-center gap-1 font-semibold"
                                        title={les.subtitle || les.title || les.resourceUrl}
                                      >
                                        <Paperclip className="w-3 h-3 shrink-0" />
                                        <span>{isEn ? 'Document:' : 'Tài liệu:'} {les.subtitle || les.title || (isEn ? 'Attachment' : 'Tệp đính kèm')}</span>
                                      </a>
                                    ) : (
                                      <span className="truncate max-w-xs text-blue-600" title={les.resourceUrl}>
                                        Link: {les.resourceUrl}
                                      </span>
                                    )
                                  )}
                                  {les.description && (
                                    <span className="text-slate-400 truncate max-w-md" title={les.description}>
                                      {les.description}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => handleToggleLessonLock(les.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                                  les.isUnlocked
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                }`}
                                title={isEn ? "Click to toggle Lock / Open for students" : "Nhấp để đổi trạng thái Khóa / Mở cho sinh viên"}
                              >
                                {les.isUnlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                <span>{les.isUnlocked ? (isEn ? 'Open' : 'Đang mở') : (isEn ? 'Locked' : 'Đang khóa')}</span>
                              </button>

                              {les.resourceUrl && (
                                mapToActivityCategory(les.activityType) === 'DOCUMENT' ? (
                                  <a
                                    href={getUploadedFileUrl(les.resourceUrl)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors border border-rose-200"
                                    title={isEn ? "View / Download document" : "Xem / Tải tài liệu đính kèm"}
                                  >
                                    <FileText className="w-3.5 h-3.5 text-rose-600" />
                                    <span>{isEn ? 'Document' : 'Tài liệu'}</span>
                                  </a>
                                ) : (
                                  <button
                                    onClick={() => setPreviewVideoLesson(les)}
                                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors border border-blue-200"
                                    title={isEn ? "Preview video lecture" : "Xem thử video YouTube / tài nguyên"}
                                  >
                                    <PlayCircle className="w-3.5 h-3.5 text-red-600" />
                                    <span>{isEn ? 'View' : 'Xem'}</span>
                                  </button>
                                )
                              )}

                              <button
                                onClick={() => openEditActivityModal(les)}
                                className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors border border-slate-200"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Edit' : 'Sửa'}</span>
                              </button>

                              <button
                                onClick={() => handleDeleteLesson(les.id, les.title)}
                                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors border border-rose-200"
                                title={isEn ? "Delete lesson" : "Xóa bài học khỏi CSDL"}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Delete' : 'Xóa'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
    </>
  );
};
