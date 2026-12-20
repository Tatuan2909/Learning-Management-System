import { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { useLanguage } from '../../context/LanguageContext';
import type { TeacherDashboardProps, TeacherCourse, TeacherActivityType, TeacherLesson, CourseStudent, StudentGradeRow, TeacherSubmission, TeacherAnnouncement, CourseTab } from './types';

// State, data fetching and derived data of the TeacherDashboard (moved verbatim from TeacherDashboard.tsx).
export const useTeacherDashboardCore = ({
  user,
  activeTab: propActiveTab,
  onTabChange,
  selectedCourseId: propSelectedCourseId,
  onSelectCourse
}: TeacherDashboardProps) => {
  const { t, language } = useLanguage();
  const isEn = language === 'EN';

  // Main Tab: 'overview' or 'courses'
  const [internalActiveTab, setInternalActiveTab] = useState<'overview' | 'courses'>('overview');
  const mainTab = propActiveTab !== undefined ? propActiveTab : internalActiveTab;
  const setMainTab = (tab: 'overview' | 'courses') => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  // State for which Course is currently opened
  const [internalSelectedCourseId, setInternalSelectedCourseId] = useState<string | null>(null);
  const selectedCourseId = propSelectedCourseId !== undefined ? propSelectedCourseId : internalSelectedCourseId;
  const setSelectedCourseId = (courseId: string | null) => {
    if (onSelectCourse) {
      onSelectCourse(courseId);
    }
    setInternalSelectedCourseId(courseId);
  };

  // Sub-tabs INSIDE a specific Course:
  // 'lessons' | 'students' | 'grading' | 'gradebook' | 'announcements'
  const [courseTab, setCourseTab] = useState<CourseTab>('lessons');

  // Dynamic state loaded from real database
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [lessons, setLessons] = useState<TeacherLesson[]>([]);
  const [studentsList, setStudentsList] = useState<CourseStudent[]>([]);
  const [submissions, setSubmissions] = useState<TeacherSubmission[]>([]);
  const [gradebookRows, setGradebookRows] = useState<StudentGradeRow[]>([]);
  const [announcements, setAnnouncements] = useState<TeacherAnnouncement[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [overviewData, setOverviewData] = useState<{
    totalCourses: number;
    totalStudents: number;
    pendingSubmissions: number;
    averageProgress: number;
    recentSubmissions: TeacherSubmission[];
  } | null>(null);

  const teacherId = user.userId || '22222222-2222-2222-2222-222222222222';

  // Fetch teacher overview metrics from database
  const fetchTeacherOverview = async () => {
    try {
      const res = await api.get<{
        totalCourses: number;
        totalStudents: number;
        pendingSubmissions: number;
        averageProgress: number;
        recentSubmissions: TeacherSubmission[];
      }>(`/teacher/overview?teacherId=${teacherId}`);
      setOverviewData(res.data);
    } catch (err) {
      console.error('Lỗi tải tổng quan số liệu giảng viên từ CSDL:', err);
    }
  };

  // Fetch teacher's courses from database
  const fetchTeacherCourses = async () => {
    try {
      setLoadingData(true);
      const res = await api.get<TeacherCourse[]>(`/teacher/courses?teacherId=${teacherId}`);
      setCourses(res.data || []);
      // Giữ selectedCourseId = null mặc định để khi click vào Khóa học phụ trách sẽ hiện danh sách từng khóa học (giống Mobile app)
    } catch (err) {
      console.error('Lỗi tải danh sách khóa học giảng viên từ CSDL:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
    fetchTeacherOverview();
  }, [teacherId]);

  // Fetch details for the selected course from database
  const fetchCourseData = async (courseId: string) => {
    try {
      const [lesRes, stuRes, subRes, gbRes, annRes] = await Promise.all([
        api.get<TeacherLesson[]>(`/teacher/courses/${courseId}/lessons`),
        api.get<CourseStudent[]>(`/teacher/courses/${courseId}/students`),
        api.get<TeacherSubmission[]>(`/teacher/courses/${courseId}/submissions`),
        api.get<StudentGradeRow[]>(`/teacher/courses/${courseId}/gradebook`),
        api.get<TeacherAnnouncement[]>(`/teacher/courses/${courseId}/announcements`)
      ]);

      setLessons(lesRes.data || []);
      const students: CourseStudent[] = Array.isArray(stuRes.data) ? stuRes.data : ((stuRes.data as any)?.items || []);
      setStudentsList(students);
      setSubmissions(subRes.data || []);
      setGradebookRows(gbRes.data || []);
      setAnnouncements(annRes.data || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu chi tiết môn học từ CSDL:', err);
    }
  };

  useEffect(() => {
    if (selectedCourseId) {
      fetchCourseData(selectedCourseId);
    }
  }, [selectedCourseId]);

  // Modal States
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDept, setNewCourseDept] = useState('Khoa Công nghệ Thông tin');
  const [passwordCourseId, setPasswordCourseId] = useState<string | null>(null);
  const [coursePasswordDraft, setCoursePasswordDraft] = useState('');
  const [showCoursePasswordModal, setShowCoursePasswordModal] = useState(false);

  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [newLessonWeek, setNewLessonWeek] = useState(1);
  const [newLessonType, setNewLessonType] = useState<TeacherActivityType>('LECTURE');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState(45);
  const [newLessonUrl, setNewLessonUrl] = useState('');
  const [newLessonDescription, setNewLessonDescription] = useState('');
  const [newLessonPassword, setNewLessonPassword] = useState('');
  const [newLessonDueDate, setNewLessonDueDate] = useState('');
  const [newLessonIsUnlocked, setNewLessonIsUnlocked] = useState(true);
  const [newLessonFile, setNewLessonFile] = useState<File | null>(null);
  const [isNewLessonDragOver, setIsNewLessonDragOver] = useState(false);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const newLessonFileInputRef = useRef<HTMLInputElement>(null);

  // Edit Lesson Modal State
  const [showEditLessonModal, setShowEditLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<TeacherLesson | null>(null);
  const [editLessonWeek, setEditLessonWeek] = useState(1);
  const [editLessonType, setEditLessonType] = useState<TeacherActivityType>('LECTURE');
  const [editLessonTitle, setEditLessonTitle] = useState('');
  const [editLessonDuration, setEditLessonDuration] = useState(45);
  const [editLessonUrl, setEditLessonUrl] = useState('');
  const [editLessonDescription, setEditLessonDescription] = useState('');
  const [editLessonPassword, setEditLessonPassword] = useState('');
  const [editLessonDueDate, setEditLessonDueDate] = useState('');
  const [editLessonIsUnlocked, setEditLessonIsUnlocked] = useState(true);
  const [editLessonFile, setEditLessonFile] = useState<File | null>(null);
  const [isEditLessonDragOver, setIsEditLessonDragOver] = useState(false);
  const editLessonFileInputRef = useRef<HTMLInputElement>(null);

  // Video Preview Modal State
  const [previewVideoLesson, setPreviewVideoLesson] = useState<TeacherLesson | null>(null);

  // Add Student to Course Modal State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('CNTT-K65');

  // Gradebook Editing State
  const [editingGradeRow, setEditingGradeRow] = useState<StudentGradeRow | null>(null);
  const [editAttScore, setEditAttScore] = useState<number>(0);
  const [editAssScore, setEditAssScore] = useState<number>(0);
  const [editExamScore, setEditExamScore] = useState<number>(0);
  const [savingGrade, setSavingGrade] = useState<boolean>(false);

  // Import Students State
  const [showImportStudentsModal, setShowImportStudentsModal] = useState<boolean>(false);
  const [importCsvText, setImportCsvText] = useState<string>('');
  const [importingStudents, setImportingStudents] = useState<boolean>(false);

  // Search & Filter for Students in Course
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED'>('ALL');

  // Active grading edit
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [tempGrade, setTempGrade] = useState<number>(0);
  const [tempFeedback, setTempFeedback] = useState<string>('');

  // Add Announcement State inside current course
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPinned, setAnnPinned] = useState(false);

  // Currently selected course object
  const currentCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const passwordEditingCourse = courses.find((c) => c.id === passwordCourseId) || null;

  // Filtered data for the current active course
  const courseLessons = lessons.filter((l) => l.courseId === currentCourse?.id);
  const introLessons = courseLessons.filter(
    (l) => l.weekNumber === 0 || l.isIntro || (l.sectionTitle && l.sectionTitle.includes('Giới thiệu'))
  );
  const weeklyLessons = courseLessons.filter(
    (l) => !(l.weekNumber === 0 || l.isIntro || (l.sectionTitle && l.sectionTitle.includes('Giới thiệu')))
  );
  const courseWeekNumbers = Array.from(
    new Set([...weeklyLessons.map((lesson) => lesson.weekNumber).filter((w) => w > 0), 1])
  ).sort((a, b) => a - b);
  const courseStudents = studentsList.filter((st) => st.courseId === currentCourse?.id);
  const courseSubmissions = submissions.filter((s) => s.courseId === currentCourse?.id);
  const coursePendingSubmissionsCount = courseSubmissions.filter((s) => s.status === 'SUBMITTED').length;
  const courseGradebookRows = gradebookRows.filter((r) => r.courseId === currentCourse?.id);
  const courseAnnouncements = announcements.filter((a) => a.courseId === currentCourse?.id);

  // Filtered students according to search and status filter
  const displayedCourseStudents = courseStudents.filter((st) => {
    const matchQuery =
      st.fullName.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      st.studentCode.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      st.email.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      st.className.toLowerCase().includes(studentSearchTerm.toLowerCase());
    if (studentStatusFilter === 'ALL') return matchQuery;
    return matchQuery && st.status === studentStatusFilter;
  });

  // Total pending submissions across all courses
  const totalPendingSubmissions = submissions.filter((s) => s.status === 'SUBMITTED').length;

  return {
    user,
    t,
    language,
    isEn,
    internalActiveTab,
    setInternalActiveTab,
    mainTab,
    setMainTab,
    internalSelectedCourseId,
    setInternalSelectedCourseId,
    selectedCourseId,
    setSelectedCourseId,
    courseTab,
    setCourseTab,
    courses,
    setCourses,
    lessons,
    setLessons,
    studentsList,
    setStudentsList,
    submissions,
    setSubmissions,
    gradebookRows,
    setGradebookRows,
    announcements,
    setAnnouncements,
    loadingData,
    setLoadingData,
    overviewData,
    setOverviewData,
    teacherId,
    fetchTeacherOverview,
    fetchTeacherCourses,
    fetchCourseData,
    showAddCourseModal,
    setShowAddCourseModal,
    newCourseCode,
    setNewCourseCode,
    newCourseTitle,
    setNewCourseTitle,
    newCourseDept,
    setNewCourseDept,
    passwordCourseId,
    setPasswordCourseId,
    coursePasswordDraft,
    setCoursePasswordDraft,
    showCoursePasswordModal,
    setShowCoursePasswordModal,
    showAddLessonModal,
    setShowAddLessonModal,
    newLessonWeek,
    setNewLessonWeek,
    newLessonType,
    setNewLessonType,
    newLessonTitle,
    setNewLessonTitle,
    newLessonDuration,
    setNewLessonDuration,
    newLessonUrl,
    setNewLessonUrl,
    newLessonDescription,
    setNewLessonDescription,
    newLessonPassword,
    setNewLessonPassword,
    newLessonDueDate,
    setNewLessonDueDate,
    newLessonIsUnlocked,
    setNewLessonIsUnlocked,
    newLessonFile,
    setNewLessonFile,
    isNewLessonDragOver,
    setIsNewLessonDragOver,
    isUploadingDocument,
    setIsUploadingDocument,
    newLessonFileInputRef,
    showEditLessonModal,
    setShowEditLessonModal,
    editingLesson,
    setEditingLesson,
    editLessonWeek,
    setEditLessonWeek,
    editLessonType,
    setEditLessonType,
    editLessonTitle,
    setEditLessonTitle,
    editLessonDuration,
    setEditLessonDuration,
    editLessonUrl,
    setEditLessonUrl,
    editLessonDescription,
    setEditLessonDescription,
    editLessonPassword,
    setEditLessonPassword,
    editLessonDueDate,
    setEditLessonDueDate,
    editLessonIsUnlocked,
    setEditLessonIsUnlocked,
    editLessonFile,
    setEditLessonFile,
    isEditLessonDragOver,
    setIsEditLessonDragOver,
    editLessonFileInputRef,
    previewVideoLesson,
    setPreviewVideoLesson,
    showAddStudentModal,
    setShowAddStudentModal,
    newStudentCode,
    setNewStudentCode,
    newStudentName,
    setNewStudentName,
    newStudentEmail,
    setNewStudentEmail,
    newStudentClass,
    setNewStudentClass,
    editingGradeRow,
    setEditingGradeRow,
    editAttScore,
    setEditAttScore,
    editAssScore,
    setEditAssScore,
    editExamScore,
    setEditExamScore,
    savingGrade,
    setSavingGrade,
    showImportStudentsModal,
    setShowImportStudentsModal,
    importCsvText,
    setImportCsvText,
    importingStudents,
    setImportingStudents,
    studentSearchTerm,
    setStudentSearchTerm,
    studentStatusFilter,
    setStudentStatusFilter,
    editingSubId,
    setEditingSubId,
    tempGrade,
    setTempGrade,
    tempFeedback,
    setTempFeedback,
    annTitle,
    setAnnTitle,
    annContent,
    setAnnContent,
    annPinned,
    setAnnPinned,
    currentCourse,
    passwordEditingCourse,
    courseLessons,
    introLessons,
    weeklyLessons,
    courseWeekNumbers,
    courseStudents,
    courseSubmissions,
    coursePendingSubmissionsCount,
    courseGradebookRows,
    courseAnnouncements,
    displayedCourseStudents,
    totalPendingSubmissions,
  };
};

export type TeacherDashboardCore = ReturnType<typeof useTeacherDashboardCore>;
