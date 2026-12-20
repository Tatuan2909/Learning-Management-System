import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import {
  ActivityType,
  CurriculumItem,
  SectionSummary,
  CourseDetail,
  QuizDetail,
  SubmitQuizResponse,
  QuizReview,
  QuizAttemptSummary,
  AssignmentDetail
} from '../types';
import { parseVideoUrl, parseDocumentUrl } from '../utils/mediaHelper';
import { getActivityIcon, getActivityTypeLabel } from './courseStudy/activityMeta';
import { CourseStudyHeader } from './courseStudy/CourseStudyHeader';
import { CourseOutline } from './courseStudy/CourseOutline';
import { PracticeView } from './courseStudy/PracticeView';
import { QuizView } from './courseStudy/QuizView';
import { LessonReader } from './courseStudy/LessonReader';
import { ActivityBottomNav } from './courseStudy/ActivityBottomNav';
import { CurriculumDrawer } from './courseStudy/CurriculumDrawer';

interface CourseStudyScreenProps {
  courseId: string;
  initialActivityId?: string;
  onBack: () => void;
}

export const CourseStudyScreen: React.FC<CourseStudyScreenProps> = ({
  courseId,
  initialActivityId,
  onBack
}) => {
  const { user } = useAuth();
  const studentId = user?.userId || '';

  // Main Course Data
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [sections, setSections] = useState<SectionSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedActivity, setSelectedActivity] = useState<CurriculumItem | null>(null);

  // Outline / Drawer State
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [drawerVisible, setDrawerVisible] = useState<boolean>(false);

  // ==========================================
  // PRACTICE (Assignment) States
  // ==========================================
  const [assignmentDetail, setAssignmentDetail] = useState<AssignmentDetail | null>(null);
  const [loadingAssignment, setLoadingAssignment] = useState<boolean>(false);
  const [stagedNote, setStagedNote] = useState<string>('');
  const [stagedGitUrl, setStagedGitUrl] = useState<string>('');
  const [stagedFileUrl, setStagedFileUrl] = useState<string>('');
  const [submittingAssignment, setSubmittingAssignment] = useState<boolean>(false);
  const [isEditingSubmission, setIsEditingSubmission] = useState<boolean>(false);

  // ==========================================
  // QUIZ States
  // ==========================================
  const [quizDetail, setQuizDetail] = useState<QuizDetail | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState<boolean>(false);
  const [quizPasswordInput, setQuizPasswordInput] = useState<string>('');
  const [unlockedQuizKeys, setUnlockedQuizKeys] = useState<Record<string, boolean>>({});
  const [verifyingPassword, setVerifyingPassword] = useState<boolean>(false);
  const [quizPasswordError, setQuizPasswordError] = useState<string>('');

  // Active Quiz Runner
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string[]>>({});
  const [quizTimeLeft, setQuizTimeLeft] = useState<number>(15 * 60);
  const [submittingQuiz, setSubmittingQuiz] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<SubmitQuizResponse | null>(null);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttemptSummary | null>(null);
  const [quizReview, setQuizReview] = useState<QuizReview | null>(null);
  const [loadingReview, setLoadingReview] = useState<boolean>(false);
  const [showReviewMode, setShowReviewMode] = useState<boolean>(false);
  const quizStartTimeRef = useRef<string>(new Date().toISOString());

  // ----------------------------------------------------
  // Load Course Curriculum with Normalization
  // ----------------------------------------------------
  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      const res: any = await api.get<any>(`/courses/${courseId}?studentId=${studentId}`);
      if (res) {
        setCourse(res);

        // Normalize raw items to always have uppercase `type` and proper IDs
        const normalizedSections: SectionSummary[] = (res.sections || []).map((s: any) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          isExpanded: s.isExpanded ?? true,
          isLocked: Boolean(s.isLocked),
          items: (s.items || []).map((i: any) => {
            const rawType = (i.contentType || i.type || 'TEXT').toString().toUpperCase() as ActivityType;
            return {
              id: i.id,
              title: i.title,
              subtitle: i.subtitle,
              type: rawType,
              contentUrl: i.contentUrl,
              isCompleted: Boolean(i.isCompleted),
              isLocked: Boolean(i.isLocked),
              quizId: i.quizId || (rawType === 'QUIZ' ? i.id : undefined),
              assignmentId: i.assignmentId || (rawType === 'PRACTICE' ? i.id : undefined),
              hasPassword: Boolean(i.hasPassword),
              password: i.password,
              bodyMarkdown: i.bodyMarkdown
            };
          })
        }));

        setSections(normalizedSections);

        // Expand all sections by default
        const expMap: Record<string, boolean> = {};
        normalizedSections.forEach((s) => {
          expMap[s.id] = true;
        });
        setExpandedSections(expMap);

        // Select initial activity if provided
        if (initialActivityId) {
          for (const s of normalizedSections) {
            const found = s.items?.find((i) => i.id === initialActivityId);
            if (found) {
              selectActivity(found);
              break;
            }
          }
        }
      }
    } catch (err: any) {
      console.log('Lỗi tải khóa học:', err.message);
      Alert.alert('Lỗi', 'Không thể tải nội dung khóa học. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [courseId, studentId, initialActivityId]);

  useEffect(() => {
    fetchCourseData();
  }, [fetchCourseData]);

  // ----------------------------------------------------
  // Toggle Section Collapse
  // ----------------------------------------------------
  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  // ----------------------------------------------------
  // Select Activity Handler
  // ----------------------------------------------------
  const selectActivity = (item: CurriculumItem) => {
    if (item.isLocked) {
      Alert.alert('Bài học đang khóa', 'Bạn cần hoàn thành các bài học trước đó để mở khóa nội dung này.');
      return;
    }

    setSelectedActivity(item);
    setDrawerVisible(false);

    // Reset sub-states
    setQuizResult(null);
    setQuizReview(null);
    setShowReviewMode(false);
    setIsEditingSubmission(false);
    setQuizPasswordError('');

    // Auto complete for reading/video if not yet completed
    if (item.type !== 'PRACTICE' && item.type !== 'QUIZ' && !item.isCompleted) {
      markActivityComplete(item.id);
    }

    // If Practice, fetch assignment info
    if (item.type === 'PRACTICE') {
      loadAssignmentData(item.id);
    }

    // If Quiz, fetch quiz details and start quiz session
    if (item.type === 'QUIZ') {
      const qId = item.quizId || item.id;
      loadQuizData(qId, item);
    }
  };

  // ----------------------------------------------------
  // Toggle / Complete Lesson API
  // ----------------------------------------------------
  const markActivityComplete = async (itemId: string) => {
    // Optimistic UI update
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        items: s.items.map((i) => (i.id === itemId ? { ...i, isCompleted: true } : i))
      }))
    );
    if (selectedActivity?.id === itemId) {
      setSelectedActivity((prev) => (prev ? { ...prev, isCompleted: true } : null));
    }

    try {
      await api.post(`/lessons/${itemId}/complete`, { studentId });
    } catch {
      try {
        await api.post(`/courses/lessons/${itemId}/complete`, { studentId });
      } catch {
        // ignore
      }
    }
  };

  // ----------------------------------------------------
  // PRACTICE: Load Assignment Details & Submissions
  // ----------------------------------------------------
  const loadAssignmentData = async (lessonId: string) => {
    try {
      setLoadingAssignment(true);
      const res = await api.get<AssignmentDetail>(`/assignments/by-lesson/${lessonId}?studentId=${studentId}`);
      if (res) {
        setAssignmentDetail(res);
        if (res.mySubmission) {
          setStagedNote(res.mySubmission.submissionText || '');
          setStagedGitUrl(res.mySubmission.gitRepoUrl || '');
          setStagedFileUrl(res.mySubmission.fileUrl || '');
        } else {
          setStagedNote('');
          setStagedGitUrl('');
          setStagedFileUrl('');
        }
      }
    } catch (err: any) {
      console.log('Lỗi tải bài tập:', err.message);
    } finally {
      setLoadingAssignment(false);
    }
  };

  const handleSubmitAssignment = async () => {
    if (!selectedActivity) return;
    if (!stagedNote.trim() && !stagedGitUrl.trim() && !stagedFileUrl.trim()) {
      Alert.alert('Chưa nhập nội dung', 'Vui lòng nhập ghi chú, đường dẫn GitHub hoặc link bài làm để nộp.');
      return;
    }

    try {
      setSubmittingAssignment(true);
      await api.post(`/assignments/by-lesson/${selectedActivity.id}/submit`, {
        studentId,
        fileUrl: stagedFileUrl.trim(),
        submissionText: stagedNote.trim(),
        gitRepoUrl: stagedGitUrl.trim()
      });

      Alert.alert('Thành công', 'Bài tập thực hành của bạn đã được nộp thành công!');
      setIsEditingSubmission(false);
      markActivityComplete(selectedActivity.id);
      loadAssignmentData(selectedActivity.id);
    } catch (err: any) {
      Alert.alert('Lỗi nộp bài', err.response?.data?.message || err.message || 'Không thể gửi bài làm.');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  // ----------------------------------------------------
  // QUIZ: Load Quiz & History
  // ----------------------------------------------------
  const loadQuizData = async (quizId: string, item: CurriculumItem) => {
    try {
      setLoadingQuiz(true);
      const res = await api.get<QuizDetail>(`/quiz/${quizId}`);
      if (res) {
        setQuizDetail(res);
        if (res.timeLimitMinutes && res.timeLimitMinutes > 0) {
          // Ưu tiên thời gian còn lại do server tính
          setQuizTimeLeft(res.remainingSeconds ?? res.timeLimitMinutes * 60);
        } else {
          setQuizTimeLeft(15 * 60);
        }
        quizStartTimeRef.current = new Date().toISOString();
        setSelectedAnswers({});
        setCurrentQuestionIndex(0);
      }

      // Check latest attempt from DB
      try {
        const attRes = await api.get<QuizAttemptSummary>(`/quiz/${quizId}/latest-attempt?studentId=${studentId}`);
        if (attRes) {
          setLatestAttempt(attRes);
        } else {
          setLatestAttempt(null);
        }
      } catch {
        setLatestAttempt(null);
      }
    } catch (err: any) {
      console.log('Lỗi tải bài trắc nghiệm:', err.message);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleVerifyQuizPassword = async () => {
    if (!selectedActivity) return;
    const qId = selectedActivity.quizId || selectedActivity.id;
    if (!quizPasswordInput.trim()) {
      setQuizPasswordError('Vui lòng nhập mật mã bài trắc nghiệm.');
      return;
    }

    try {
      setVerifyingPassword(true);
      setQuizPasswordError('');
      await api.post(`/quiz/${qId}/verify-password`, {
        password: quizPasswordInput.trim()
      });

      setUnlockedQuizKeys((prev) => ({ ...prev, [qId]: true }));
      // Reload quiz data once unlocked
      loadQuizData(qId, selectedActivity);
    } catch (err: any) {
      setQuizPasswordError(err.response?.data?.message || 'Mật khẩu bài trắc nghiệm chưa đúng. Vui lòng kiểm tra lại.');
    } finally {
      setVerifyingPassword(false);
    }
  };

  // ----------------------------------------------------
  // QUIZ RUNNER Timer
  // ----------------------------------------------------
  useEffect(() => {
    if (!selectedActivity || selectedActivity.type !== 'QUIZ') return;
    if (quizResult || showReviewMode) return;

    const timer = setInterval(() => {
      setQuizTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedActivity?.id, selectedActivity?.type, quizResult, showReviewMode]);

  const handleAutoSubmitQuiz = () => {
    Alert.alert('Hết giờ làm bài', 'Thời gian làm bài đã kết thúc! Hệ thống đang tự động nộp bài thi của bạn.');
    executeQuizSubmission();
  };

  const handleSelectOption = (questionId: string, optionId: string, isMultiple: boolean) => {
    if (quizResult || showReviewMode) return;

    setSelectedAnswers((prev) => {
      const current = prev[questionId] || [];
      if (isMultiple) {
        if (current.includes(optionId)) {
          return { ...prev, [questionId]: current.filter((id) => id !== optionId) };
        } else {
          return { ...prev, [questionId]: [...current, optionId] };
        }
      } else {
        return { ...prev, [questionId]: [optionId] };
      }
    });
  };

  const executeQuizSubmission = async () => {
    if (!quizDetail || !selectedActivity) return;

    try {
      setSubmittingQuiz(true);
      const answers = Object.entries(selectedAnswers).map(([questionId, selectedOptionIds]) => ({
        questionId,
        selectedOptionIds
      }));

      const res = await api.post<SubmitQuizResponse>('/quiz/submit', {
        quizId: quizDetail.quizId,
        studentId,
        password: quizPasswordInput || undefined,
        startedAt: quizStartTimeRef.current,
        answers
      });

      setQuizResult(res);

      if (res.isPassed) {
        markActivityComplete(selectedActivity.id);
      }

      // Automatically load review answers
      if (res.quizAttemptId) {
        await loadQuizReview(res.quizAttemptId);
        setShowReviewMode(true);
      }
    } catch (err: any) {
      Alert.alert('Lỗi nộp bài', err.response?.data?.message || err.message || 'Không thể gửi kết quả trắc nghiệm.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const loadQuizReview = async (attemptId: string) => {
    try {
      setLoadingReview(true);
      const res = await api.get<QuizReview>(`/quiz/attempts/${attemptId}/review`);
      if (res) {
        setQuizReview(res);
        setShowReviewMode(true);
      }
    } catch (err: any) {
      console.log('Lỗi tải lời giải:', err.message);
      Alert.alert('Lỗi', 'Không thể tải chi tiết bài làm.');
    } finally {
      setLoadingReview(false);
    }
  };

  const handleRetakeQuiz = () => {
    quizStartTimeRef.current = new Date().toISOString();
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setQuizResult(null);
    setQuizReview(null);
    setShowReviewMode(false);
    if (quizDetail?.timeLimitMinutes) {
      setQuizTimeLeft(quizDetail.timeLimitMinutes * 60);
    } else {
      setQuizTimeLeft(15 * 60);
    }
    // Tải lại đề để server mở lượt làm bài mới và ghi nhận thời điểm bắt đầu
    if (quizDetail?.quizId) {
      api.get<QuizDetail>(`/quiz/${quizDetail.quizId}`)
        .then((res) => {
          if (res) {
            setQuizDetail(res);
            if (res.timeLimitMinutes && res.timeLimitMinutes > 0) {
              setQuizTimeLeft(res.remainingSeconds ?? res.timeLimitMinutes * 60);
            }
          }
        })
        .catch(() => {});
    }
  };

  // Back button handler:
  // - If inside an activity (Quiz, Video, Practice, etc.) -> Back to the Course Outline (stays in course)
  // - If already on Course Outline -> Exit to Courses List
  const handleTopBack = () => {
    if (selectedActivity) {
      setSelectedActivity(null);
      setShowReviewMode(false);
      setQuizResult(null);
    } else {
      onBack();
    }
  };

  // ----------------------------------------------------
  // Next / Previous Activity Helpers
  // ----------------------------------------------------
  const allCurriculumItems = sections.flatMap((s) => s.items || []);
  const currentActivityIndex = selectedActivity
    ? allCurriculumItems.findIndex((i) => i.id === selectedActivity.id)
    : -1;

  const handleNextActivity = () => {
    if (currentActivityIndex >= 0 && currentActivityIndex < allCurriculumItems.length - 1) {
      const nextItem = allCurriculumItems[currentActivityIndex + 1];
      selectActivity(nextItem);
    }
  };

  const handlePrevActivity = () => {
    if (currentActivityIndex > 0) {
      const prevItem = allCurriculumItems[currentActivityIndex - 1];
      selectActivity(prevItem);
    }
  };


  // Loading Screen
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Đang tải nội dung khóa học...</Text>
      </View>
    );
  }

  // Pre-parse media info if active activity has contentUrl
  const videoInfo = selectedActivity ? parseVideoUrl(selectedActivity.contentUrl) : null;
  const docInfo = selectedActivity ? parseDocumentUrl(selectedActivity.contentUrl, selectedActivity.type) : null;
  const isVideoType =
    selectedActivity?.type === 'VIDEO' ||
    selectedActivity?.type === 'SCORM' ||
    Boolean(videoInfo?.isYouTube || videoInfo?.isDirectVideo || videoInfo?.isGoogleDrive);
  const isDocType =
    selectedActivity?.type === 'PDF' ||
    selectedActivity?.type === 'DOCX' ||
    Boolean(docInfo?.originalUrl && (docInfo.fileExt === 'PDF' || docInfo.fileExt === 'DOCX' || docInfo.originalUrl.includes('/docs/')));
  const isQuizLocked = Boolean(selectedActivity?.hasPassword && !unlockedQuizKeys[selectedActivity.quizId || selectedActivity.id]);

  return (
    <View style={styles.container}>
      {/* ==================================================== */}
      {/* 1. TOP HEADER BAR: Back + Course Info + Menu Toggle */}
      {/* ==================================================== */}
      <CourseStudyHeader
        course={course}
        selectedActivity={selectedActivity}
        handleTopBack={handleTopBack}
        setDrawerVisible={setDrawerVisible}
      />

      {/* ==================================================== */}
      {/* 2. BODY CONTENT: Outline OR Selected Activity View   */}
      {/* ==================================================== */}
      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.mainScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!selectedActivity ? (
          // --------------------------------------------------
          // VIEW A: Full Course Outline (When no activity open)
          // --------------------------------------------------
          <CourseOutline
            sections={sections}
            expandedSections={expandedSections}
            toggleSection={toggleSection}
            selectActivity={selectActivity}
          />
        ) : (
          // --------------------------------------------------
          // VIEW B: Dedicated Activity View
          // --------------------------------------------------
          <View style={styles.activityContainer}>
            {/* Activity Navigation Header */}
            <View style={styles.activityTopBar}>
              <View style={styles.activityTypeBadge}>
                {getActivityIcon(selectedActivity.type)}
                <Text style={styles.activityTypeBadgeText}>
                  {getActivityTypeLabel(selectedActivity.type, selectedActivity.subtitle)}
                </Text>
              </View>

              {selectedActivity.isCompleted && (
                <View style={styles.completedBadge}>
                  <Feather name="check" size={13} color="#16A34A" />
                  <Text style={styles.completedBadgeText}>Đã hoàn thành</Text>
                </View>
              )}
            </View>

            <Text style={styles.activityMainTitle}>{selectedActivity.title}</Text>

            {/* ========================================================== */}
            {/* SUB-VIEW 1: PRACTICE (Bài tập thực hành)                  */}
            {/* ========================================================== */}
            {selectedActivity.type === 'PRACTICE' ? (
              <PracticeView
                selectedActivity={selectedActivity}
                loadingAssignment={loadingAssignment}
                assignmentDetail={assignmentDetail}
                isEditingSubmission={isEditingSubmission}
                setIsEditingSubmission={setIsEditingSubmission}
                stagedNote={stagedNote}
                setStagedNote={setStagedNote}
                stagedGitUrl={stagedGitUrl}
                setStagedGitUrl={setStagedGitUrl}
                stagedFileUrl={stagedFileUrl}
                setStagedFileUrl={setStagedFileUrl}
                submittingAssignment={submittingAssignment}
                handleSubmitAssignment={handleSubmitAssignment}
              />
            ) : selectedActivity.type === 'QUIZ' ? (
              // ==========================================================
              // SUB-VIEW 2: QUIZ (Giao diện làm bài trắc nghiệm trực tiếp)
              // ==========================================================
              <QuizView
                loadingQuiz={loadingQuiz}
                isQuizLocked={isQuizLocked}
                quizDetail={quizDetail}
                showReviewMode={showReviewMode}
                quizReview={quizReview}
                quizPasswordInput={quizPasswordInput}
                setQuizPasswordInput={setQuizPasswordInput}
                quizPasswordError={quizPasswordError}
                setQuizPasswordError={setQuizPasswordError}
                setSelectedActivity={setSelectedActivity}
                verifyingPassword={verifyingPassword}
                handleVerifyQuizPassword={handleVerifyQuizPassword}
                setShowReviewMode={setShowReviewMode}
                setQuizResult={setQuizResult}
                handleRetakeQuiz={handleRetakeQuiz}
                latestAttempt={latestAttempt}
                loadQuizReview={loadQuizReview}
                currentQuestionIndex={currentQuestionIndex}
                setCurrentQuestionIndex={setCurrentQuestionIndex}
                quizTimeLeft={quizTimeLeft}
                selectedAnswers={selectedAnswers}
                handleSelectOption={handleSelectOption}
                submittingQuiz={submittingQuiz}
                executeQuizSubmission={executeQuizSubmission}
              />
            ) : (
              // ==========================================================
              // SUB-VIEW 3: BÀI GIẢNG / VIDEO / TÀI LIỆU (PDF, DOCX, TEXT)
              // ==========================================================
              <LessonReader
                selectedActivity={selectedActivity}
                course={course}
                isVideoType={isVideoType}
                isDocType={isDocType}
                videoInfo={videoInfo}
                docInfo={docInfo}
                markActivityComplete={markActivityComplete}
              />
            )}

            {/* Bottom Stepper: Prev & Next Lesson Buttons */}
            <ActivityBottomNav
              currentActivityIndex={currentActivityIndex}
              allCurriculumItems={allCurriculumItems}
              handlePrevActivity={handlePrevActivity}
              handleNextActivity={handleNextActivity}
            />
          </View>
        )}
      </ScrollView>

      {/* ==================================================== */}
      {/* 3. MODAL: Curriculum Drawer (Mục lục bài giảng)       */}
      {/* ==================================================== */}
      <CurriculumDrawer
        drawerVisible={drawerVisible}
        setDrawerVisible={setDrawerVisible}
        sections={sections}
        selectedActivity={selectedActivity}
        selectActivity={selectActivity}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 24
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500'
  },
  // 2. Main Scroll
  mainScroll: {
    flex: 1
  },
  mainScrollContent: {
    padding: 16,
    paddingBottom: 40
  },
  // Activity View
  activityContainer: {
    gap: 14
  },
  activityTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  activityTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  activityTypeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB'
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  completedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A'
  },
  activityMainTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 24
  }
});
