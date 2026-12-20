import React from 'react';
import { TeacherDashboardProps } from './teacher/types';
import { useTeacherDashboardState } from './teacher/useTeacherDashboardState';
import { TeacherDashboardContext } from './teacher/TeacherDashboardContext';
import { TeacherOverviewTab } from './teacher/TeacherOverviewTab';
import { TeacherCourseList } from './teacher/TeacherCourseList';
import { CourseWorkspaceHeader } from './teacher/CourseWorkspaceHeader';
import { CourseLessonsTab } from './teacher/CourseLessonsTab';
import { CourseStudentsTab } from './teacher/CourseStudentsTab';
import { CourseGradingTab } from './teacher/CourseGradingTab';
import { CourseGradebookTab } from './teacher/CourseGradebookTab';
import { CourseAttendanceTab } from './teacher/CourseAttendanceTab';
import { CourseExamTab } from './teacher/CourseExamTab';
import { CourseAnnouncementsTab } from './teacher/CourseAnnouncementsTab';
import { CoursePasswordModal } from './teacher/CoursePasswordModal';
import { AddCourseModal } from './teacher/AddCourseModal';
import { AddLessonModal } from './teacher/AddLessonModal';
import { EditLessonModal } from './teacher/EditLessonModal';
import { AddStudentModal } from './teacher/AddStudentModal';
import { EditGradeModal } from './teacher/EditGradeModal';
import { ImportStudentsModal } from './teacher/ImportStudentsModal';
import { VideoPreviewModal } from './teacher/VideoPreviewModal';

// Re-exported for backward compatibility (these used to be declared in this file).
export * from './teacher/types';
export { mapToActivityCategory } from './teacher/helpers';

type Props = TeacherDashboardProps;

export const TeacherDashboard: React.FC<Props> = (props) => {
  const state = useTeacherDashboardState(props);
  const { mainTab, selectedCourseId } = state;

  return (
    <TeacherDashboardContext.Provider value={state}>
    <div className="space-y-8 w-full text-slate-800 font-sans">
      {/* ========================================================================= */}
      {/* VIEW 1: TỔNG QUAN GIẢNG DẠY (OVERVIEW)                                    */}
      {/* ========================================================================= */}
      <TeacherOverviewTab />

      {/* ========================================================================= */}
      {/* VIEW 2: QUẢN LÝ KHÓA HỌC (COURSES VIEW)                                  */}
      {/* ========================================================================= */}
      {mainTab === 'courses' && (
        <div className="space-y-6 w-full">
          {/* LEVEL 1: NẾU CHƯA CHỌN KHÓA HỌC NÀO -> HIỂN THỊ DANH SÁCH KHÓA HỌC */}
          {!selectedCourseId ? (
            <TeacherCourseList />
          ) : !state.currentCourse ? (
            <p className="py-16 text-center text-sm text-slate-500">{state.loadingData ? 'Đang tải khóa học…' : 'Không tìm thấy khóa học'}</p>
          ) : (
            /* LEVEL 2: DEDICATED WORKSPACE DÀNH RIÊNG CHO KHÓA HỌC ĐƯỢC CHỌN */
            <div className="space-y-6 w-full">
              {/* Course Top Navigation & Switcher Header */}
              <CourseWorkspaceHeader />

              {/* COURSE TAB 1: BÀI GIẢNG & NỘI DUNG */}
              <CourseLessonsTab />

              {/* COURSE TAB 2: QUẢN LÝ SINH VIÊN TRONG KHÓA HỌC */}
              <CourseStudentsTab />

              <CourseAttendanceTab />

              {/* COURSE TAB 3: CHẤM BÀI TẬP CỦA MÔN HỌC */}
              <CourseGradingTab />

              {/* COURSE TAB 4: SỔ ĐIỂM & ĐIỂM TỔNG KẾT */}
              <CourseGradebookTab />

              <CourseExamTab />

              {/* COURSE TAB 5: THÔNG BÁO MÔN HỌC */}
              <CourseAnnouncementsTab />
            </div>
          )}
        </div>
      )}

      <CoursePasswordModal />

      {/* ========================================================================= */}
      {/* MODAL 1: TẠO KHÓA HỌC MỚI                                                */}
      {/* ========================================================================= */}
      <AddCourseModal />

      {/* ========================================================================= */}
      {/* MODAL 2: THÊM BÀI GIẢNG VÀO KHÓA HỌC                                    */}
      {/* ========================================================================= */}
      <AddLessonModal />

      {/* ========================================================================= */}
      {/* MODAL: CHỈNH SỬA HOẠT ĐỘNG (EditLessonModal)                             */}
      {/* ========================================================================= */}
      <EditLessonModal />

      {/* ========================================================================= */}
      {/* MODAL 3: THÊM SINH VIÊN VÀO LỚP HỌC PHẦN                                  */}
      {/* ========================================================================= */}
      <AddStudentModal />

      {/* ========================================================================= */}
      {/* MODAL: NHẬP & CHỈNH SỬA ĐIỂM HỌC PHẦN CHO SINH VIÊN                       */}
      {/* ========================================================================= */}
      <EditGradeModal />

      {/* ========================================================================= */}
      {/* MODAL: IMPORT SINH VIÊN TỪ FILE CSV / EXCEL                               */}
      {/* ========================================================================= */}
      <ImportStudentsModal />

      {/* ========================================================================= */}
      {/* MODAL: XEM THỬ VIDEO BÀI GIẢNG (VideoPreviewModal)                       */}
      {/* ========================================================================= */}
      <VideoPreviewModal />
    </div>
    </TeacherDashboardContext.Provider>
  );
};
