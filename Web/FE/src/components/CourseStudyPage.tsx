import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { CourseDetail } from '../types';
import { BookOpen, X } from 'lucide-react';
import { CurriculumItem, Section } from './study/types';
import { getQuizAccessKey, isAutoCompletedOnView } from './study/helpers';
import { usePracticeSubmissions } from './study/usePracticeSubmissions';
import { StudyHeader } from './study/StudyHeader';
import { CurriculumSidebar } from './study/CurriculumSidebar';
import { ActivityHeaderCard } from './study/ActivityHeaderCard';
import { QuizActivityView } from './study/QuizActivityView';
import { VideoActivityView } from './study/VideoActivityView';
import { DocumentActivityView } from './study/DocumentActivityView';
import { PracticeSection } from './study/PracticeSection';
import { AnnouncementActivityView, LinkActivityView } from './study/SimpleActivityViews';
import { CourseOutline } from './study/CourseOutline';
import { CourseGradesModal } from './study/CourseGradesModal';

export type { ActivityType, CurriculumItem, Section, SubmittedFileMeta, PracticeSubmission } from './study/types';
export { getActivityTypeLabel } from './study/helpers';

interface Props {
  courseId?: string;
  studentId?: string;
  initialActivityId?: string;
  onBack: () => void;
}

export const CourseStudyPage: React.FC<Props> = ({ courseId, studentId, initialActivityId, onBack }) => {
  const [quizPasswordInput, setQuizPasswordInput] = useState('');
  const [quizPasswordError, setQuizPasswordError] = useState('');
  const [unlockedQuizKeys, setUnlockedQuizKeys] = useState<Record<string, boolean>>({});
  const [unlockedQuizPasswords, setUnlockedQuizPasswords] = useState<Record<string, string>>({});

  // Mobile sidebar drawer open state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Collapse all state for outline view
  const [allCollapsed, setAllCollapsed] = useState(false);

  // Sections data
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sections, setSections] = useState<Section[]>([]);
  // Selected Activity State: null = viewing course outline, non-null = viewing dedicated page of that activity
  const [selectedActivity, setSelectedActivity] = useState<CurriculumItem | null>(null);

  const getStudentId = () => {
    if (studentId) return studentId;
    try {
      const userStr = localStorage.getItem('user_info');
      if (userStr) return JSON.parse(userStr).userId;
    } catch { }
    return '33333333-3333-3333-3333-333333333333';
  };

  const targetCourseId = courseId || '44444444-4444-4444-4444-444444444444';

  // Quick course grades modal
  const [showCourseGradesModal, setShowCourseGradesModal] = useState(false);
  const [courseGrades, setCourseGrades] = useState<any>(null);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const fetchCourseGrades = async () => {
    try {
      setLoadingGrades(true);
      const sId = getStudentId();
      const res = await api.get(`/student/courses/${targetCourseId}/grades?studentId=${sId}`);
      setCourseGrades(res.data);
    } catch (err) {
      console.error('Lỗi tải bảng điểm khóa học:', err);
    } finally {
      setLoadingGrades(false);
    }
  };

  const handleOpenCourseGrades = () => {
    setShowCourseGradesModal(true);
    fetchCourseGrades();
  };

  // Toggle item completion state (To do <-> Done) with optimistic local state update
  const toggleItemCompletion = async (itemId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    // Optimistically update sections and current activity
    setSections((prevSections) =>
      prevSections.map((sec) => {
        let hasChanges = false;
        const newItems = sec.items.map((item) => {
          if (item.id === itemId) {
            hasChanges = true;
            return { ...item, isCompleted: true };
          }
          return item;
        });

        return hasChanges ? { ...sec, items: newItems } : sec;
      })
    );

    setSelectedActivity((prev) => (prev && prev.id === itemId ? { ...prev, isCompleted: true } : prev));

    try {
      const studentId = getStudentId();
      await api.post(`/lessons/${itemId}/complete`, { studentId });
    } catch (err: any) {
      console.error('Lỗi cập nhật hoàn thành bài học:', err);
    }
  };

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const studentId = getStudentId();
      const res = await api.get<CourseDetail>(`/courses/${targetCourseId}?studentId=${studentId}`);
      setCourse(res.data);

      const mappedSections: Section[] = (res.data.sections || []).map((s) => ({
        id: s.id,
        title: s.title,
        isExpanded: s.isExpanded,
        isLocked: s.isLocked,
        items: (s.items || []).map((i) => ({
          id: i.id,
          title: i.title,
          subtitle: i.subtitle,
          type: i.contentType,
          contentUrl: i.contentUrl,
          isCompleted: i.isCompleted,
          isLocked: i.isLocked,
          quizId: i.quizId,
          assignmentId: i.assignmentId,
          hasPassword: i.hasPassword,
          password: i.password,
          bodyMarkdown: i.bodyMarkdown
        }))
      }));

      setSections(mappedSections);

      if (initialActivityId) {
        for (const sec of mappedSections) {
          const found = sec.items.find((item) => item.id === initialActivityId);
          if (found) {
            if (found.type === 'DOCX') {
              setDocViewMode('reader');
            } else if (found.type === 'PDF') {
              setDocViewMode('embed');
            }
            const shouldAutoComplete = isAutoCompletedOnView(found.type) && !found.isCompleted;
            setSelectedActivity(shouldAutoComplete ? { ...found, isCompleted: true } : found);
            if (shouldAutoComplete) {
              toggleItemCompletion(found.id);
            }
            break;
          }
        }
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu khóa học từ CSDL:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [targetCourseId]);

  // Practice Submissions State (loaded and managed directly via backend database API, no localStorage)
  const {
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
  } = usePracticeSubmissions({
    selectedActivity,
    setSelectedActivity,
    setSections,
    toggleItemCompletion,
    getStudentId,
    course
  });


  // Document Viewer State
  const [docFullscreen, setDocFullscreen] = useState<boolean>(false);
  const [docViewMode, setDocViewMode] = useState<'embed' | 'reader'>('embed');

  // Calculate total completed items
  const allItems = sections.flatMap((s) => s.items);
  const completedCount = allItems.filter((i) => i.isCompleted).length;
  const progressPercent = allItems.length > 0 ? Math.round((completedCount / allItems.length) * 100) : 0;

  // Find current activity index for next/previous navigation
  const currentIndex = selectedActivity ? allItems.findIndex((i) => i.id === selectedActivity.id) : -1;
  const prevActivity = currentIndex > 0 ? allItems[currentIndex - 1] : null;
  const nextActivity = currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

  // Toggle Section Collapse/Expand
  const toggleSection = (sectionId: string) => {
    setSections((prev) =>
      prev.map((sec) => (sec.id === sectionId ? { ...sec, isExpanded: !sec.isExpanded } : sec))
    );
  };

  // Toggle Collapse All / Expand All
  const handleToggleCollapseAll = () => {
    const nextState = !allCollapsed;
    setAllCollapsed(nextState);
    setSections((prev) => prev.map((sec) => ({ ...sec, isExpanded: !nextState })));
  };

  // Open dedicated page for an activity while keeping sidebar
  const handleOpenActivity = (item: CurriculumItem) => {
    if (item.isLocked) return;
    if (item.type === 'QUIZ') {
      setQuizPasswordInput('');
      setQuizPasswordError('');
    }

    if (item.type === 'DOCX') {
      setDocViewMode('reader');
    } else if (item.type === 'PDF') {
      setDocViewMode('embed');
    }
    setDocFullscreen(false);

    const shouldAutoComplete = isAutoCompletedOnView(item.type) && !item.isCompleted;
    setSelectedActivity(shouldAutoComplete ? { ...item, isCompleted: true } : item);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Video, bài giảng, tài liệu (PDF, DOCX...) tự động hoàn thành khi mở xem
    // Luyện tập (PRACTICE) và trắc nghiệm (QUIZ) phải làm/nộp thì mới đánh dấu hoàn thành
    if (shouldAutoComplete) {
      toggleItemCompletion(item.id);
    }
  };


  const handleUnlockQuiz = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedActivity || selectedActivity.type !== 'QUIZ') return;

    try {
      const targetQuizId = selectedActivity.quizId || selectedActivity.id;
      const cleanPass = quizPasswordInput.trim();
      await api.post(`/quiz/${targetQuizId}/verify-password`, {
        password: cleanPass
      });

      setUnlockedQuizKeys((prev) => ({
        ...prev,
        [getQuizAccessKey(selectedActivity)]: true
      }));
      setUnlockedQuizPasswords((prev) => ({
        ...prev,
        [getQuizAccessKey(selectedActivity)]: cleanPass
      }));
      setQuizPasswordInput('');
      setQuizPasswordError('');
    } catch (err: any) {
      setQuizPasswordError(err.response?.data?.message || 'Mật khẩu bài trắc nghiệm chưa đúng. Vui lòng kiểm tra lại.');
    }
  };

  // Handle Quiz Passed callback -> Marks completed & Refreshes dynamic course progress from database
  const handleQuizPassed = () => {
    if (selectedActivity) {
      toggleItemCompletion(selectedActivity.id);
    }
    fetchCourseData();
    alert('🎉 Chúc mừng! Bạn đã hoàn thành xuất sắc bài trắc nghiệm. Tiến độ học tập đã được cập nhật thành công');
  };

  // Reusable Sidebar Tree Component - Always available both on outline and on dedicated activity page!
  const renderSidebarTree = () => (
    <CurriculumSidebar
      sections={sections}
      allItems={allItems}
      completedCount={completedCount}
      selectedActivity={selectedActivity}
      unlockedQuizKeys={unlockedQuizKeys}
      toggleSection={toggleSection}
      handleOpenActivity={handleOpenActivity}
    />
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col w-full text-slate-900 font-sans antialiased">
      {/* Top Header Navbar */}
      <StudyHeader
        onBack={onBack}
        course={course}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        completedCount={completedCount}
        allItems={allItems}
        progressPercent={progressPercent}
        selectedActivity={selectedActivity}
        prevActivity={prevActivity}
        nextActivity={nextActivity}
        handleOpenCourseGrades={handleOpenCourseGrades}
        handleOpenActivity={handleOpenActivity}
        toggleItemCompletion={toggleItemCompletion}
      />

      {/* Mobile Sidebar Drawer (< lg screens) */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          ></div>

          <div className="relative w-5/6 max-w-xs bg-white h-full p-4 overflow-y-auto shadow-sm flex flex-col z-10 border-r border-slate-200">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Danh mục học phần
              </span>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarTree()}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN TWO-COLUMN LAYOUT: SIDEBAR ON LEFT ALWAYS VISIBLE!                   */}
      {/* RIGHT COLUMN: EITHER DEDICATED ACTIVITY PAGE OR COURSE OUTLINE            */}
      {/* ========================================================================= */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 w-full gap-0 min-h-[calc(100vh-60px)]">
        {/* Desktop Left Navigation Tree Sidebar - ALWAYS RENDERED ON LEFT! */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-3 bg-slate-50/80 border-r border-slate-200 p-4 space-y-2 overflow-y-auto max-h-[calc(100vh-60px)] sticky top-[60px]">
          {renderSidebarTree()}
        </aside>

        {/* Right Main Content Area */}
        <main className="col-span-1 lg:col-span-9 xl:col-span-9 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* ------------------------------------------------------------------- */}
          {/* CASE 1: DEDICATED ACTIVITY PAGE (KHI BẤM VÀO BẤT KỲ HOẠT ĐỘNG NÀO)  */}
          {/* ------------------------------------------------------------------- */}
          {selectedActivity ? (
            <div className="space-y-6">
              {/* Activity Top Navigation Breadcrumb Card */}
              <ActivityHeaderCard selectedActivity={selectedActivity} />

              {/* 1. QUIZ DEDICATED PAGE */}
              {selectedActivity.type === 'QUIZ' && (
                <QuizActivityView
                  selectedActivity={selectedActivity}
                  setSelectedActivity={setSelectedActivity}
                  unlockedQuizKeys={unlockedQuizKeys}
                  unlockedQuizPasswords={unlockedQuizPasswords}
                  quizPasswordInput={quizPasswordInput}
                  setQuizPasswordInput={setQuizPasswordInput}
                  quizPasswordError={quizPasswordError}
                  setQuizPasswordError={setQuizPasswordError}
                  handleUnlockQuiz={handleUnlockQuiz}
                  handleQuizPassed={handleQuizPassed}
                />
              )}

              {/* 2. SCORM / VIDEO / LECTURE DEDICATED PAGE */}
              {(selectedActivity.type === 'SCORM' || selectedActivity.type === 'VIDEO' || (selectedActivity.type as string) === 'LECTURE') && (
                <VideoActivityView
                  selectedActivity={selectedActivity}
                  nextActivity={nextActivity}
                  handleOpenActivity={handleOpenActivity}
                />
              )}

              {/* 3. PDF / DOCX DOCUMENT DEDICATED PAGE */}
              {(selectedActivity.type === 'PDF' || selectedActivity.type === 'DOCX') && (
                <DocumentActivityView
                  selectedActivity={selectedActivity}
                  nextActivity={nextActivity}
                  handleOpenActivity={handleOpenActivity}
                  docFullscreen={docFullscreen}
                  setDocFullscreen={setDocFullscreen}
                  docViewMode={docViewMode}
                  setDocViewMode={setDocViewMode}
                />
              )}

              {/* 4. PRACTICE DEDICATED PAGE */}
              {selectedActivity.type === 'PRACTICE' && (
                <PracticeSection
                  activity={selectedActivity}
                  practiceSubmissions={practiceSubmissions}
                  isSubmittingPractice={isSubmittingPractice}
                  stagedFiles={stagedFiles}
                  setStagedFiles={setStagedFiles}
                  stagedGitUrl={stagedGitUrl}
                  setStagedGitUrl={setStagedGitUrl}
                  stagedNote={stagedNote}
                  setStagedNote={setStagedNote}
                  isDragOver={isDragOver}
                  setIsDragOver={setIsDragOver}
                  isEditingPractice={isEditingPractice}
                  setIsEditingPractice={setIsEditingPractice}
                  fileInputRef={fileInputRef}
                  handleFilesAdded={handleFilesAdded}
                  handleRemoveStagedFile={handleRemoveStagedFile}
                  handleSubmitPractice={handleSubmitPractice}
                  handleDeleteSubmission={handleDeleteSubmission}
                  handleStartEditSubmission={handleStartEditSubmission}
                  handleDownloadFile={handleDownloadFile}
                />
              )}

              {/* 5. ANNOUNCEMENT DEDICATED PAGE */}
              {selectedActivity.type === 'ANNOUNCEMENT' && (
                <AnnouncementActivityView selectedActivity={selectedActivity} />
              )}

              {/* 6. LINK / OVERVIEW DEDICATED PAGE */}
              {(selectedActivity.type === 'LINK' || selectedActivity.type === 'OVERVIEW') && (
                <LinkActivityView selectedActivity={selectedActivity} />
              )}
            </div>
          ) : (
            <CourseOutline
              course={course}
              sections={sections}
              allCollapsed={allCollapsed}
              unlockedQuizKeys={unlockedQuizKeys}
              handleToggleCollapseAll={handleToggleCollapseAll}
              toggleSection={toggleSection}
              handleOpenActivity={handleOpenActivity}
              toggleItemCompletion={toggleItemCompletion}
            />
          )}
        </main>
      </div>

      {/* Course Grades Quick Modal */}
      {showCourseGradesModal && (
        <CourseGradesModal
          course={course}
          courseGrades={courseGrades}
          loadingGrades={loadingGrades}
          setShowCourseGradesModal={setShowCourseGradesModal}
        />
      )}
    </div>
  );
};
