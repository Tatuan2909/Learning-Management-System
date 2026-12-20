import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, GraduationCap, LayoutDashboard, Award, Bell, Sparkles, Menu, X, Users, Activity, FileText, Settings, Building2, CalendarRange } from 'lucide-react';
import { UpcomingDeadlinesWidget } from './components/UpcomingDeadlinesWidget';
import { UpcomingExamsWidget } from './components/UpcomingExamsWidget';
import { ProfileDropdown } from './components/ProfileDropdown';
import { NotificationBell } from './components/NotificationBell';
import { AuthUser, CourseItem } from './types';
import api from './api/axios';
import { signalRService } from './services/signalRService';
import { useLanguage } from './context/LanguageContext';
import { useCurrentSemester } from './api/semesters';

// Lazy loading route components for code splitting & bundle performance
const CoursesPage = React.lazy(() => import('./components/CoursesPage').then(m => ({ default: m.CoursesPage })));
const CourseStudyPage = React.lazy(() => import('./components/CourseStudyPage').then(m => ({ default: m.CourseStudyPage })));
const LoginPage = React.lazy(() => import('./components/LoginPage').then(m => ({ default: m.LoginPage })));
const AdminLoginPage = React.lazy(() => import('./components/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const ProfilePage = React.lazy(() => import('./components/ProfilePage').then(m => ({ default: m.ProfilePage })));
const TeacherDashboard = React.lazy(() => import('./components/TeacherDashboard').then(m => ({ default: m.TeacherDashboard })));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const StudentGradesPage = React.lazy(() => import('./components/StudentGradesPage').then(m => ({ default: m.StudentGradesPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[400px] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-semibold text-slate-500">Đang tải giao diện...</span>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Route helpers
// ---------------------------------------------------------------------------

type Role = AuthUser['role'];
type AdminTab = 'overview' | 'users' | 'departments' | 'majors' | 'semesters' | 'courses' | 'logs' | 'settings';
type TeacherTab = 'overview' | 'courses';

const ADMIN_TABS: AdminTab[] = ['overview', 'users', 'departments', 'majors', 'semesters', 'courses', 'logs', 'settings'];

export const homePathFor = (role: Role): string =>
  role === 'ADMIN' ? '/admin' : role === 'TEACHER' ? '/teacher' : '/';

export const profilePathFor = (role: Role): string => (role === 'ADMIN' ? '/admin/profile' : '/profile');

export const adminTabPath = (tab: AdminTab): string => (tab === 'overview' ? '/admin' : `/admin/${tab}`);

export const teacherPath = (tab: TeacherTab, courseId: string | null): string =>
  tab === 'overview' ? '/teacher' : courseId ? `/teacher/courses/${encodeURIComponent(courseId)}` : '/teacher/courses';

export const studyPath = (courseId?: string, activityId?: string): string => {
  const base = courseId ? `/study/${encodeURIComponent(courseId)}` : '/study';
  return activityId ? `${base}?activity=${encodeURIComponent(activityId)}` : base;
};

/** Parses the current location into the admin tab (null when not on an admin tab route). */
const getAdminTabFromPath = (pathname: string): AdminTab | null => {
  if (pathname === '/admin' || pathname === '/admin/') return 'overview';
  const m = pathname.match(/^\/admin\/([^/]+)\/?$/);
  if (m && (ADMIN_TABS as string[]).includes(m[1]) && m[1] !== 'overview') return m[1] as AdminTab;
  return null;
};

/** Parses the current location into the teacher tab (null when not on a teacher dashboard route). */
const getTeacherTabFromPath = (pathname: string): TeacherTab | null => {
  if (pathname === '/teacher' || pathname === '/teacher/') return 'overview';
  if (pathname === '/teacher/courses' || pathname.startsWith('/teacher/courses/')) return 'courses';
  return null;
};

// ---------------------------------------------------------------------------
// Route element wrappers (module-level so React keeps their identity stable)
// ---------------------------------------------------------------------------

const TeacherRoute: React.FC<{ user: AuthUser }> = ({ user }) => {
  const navigate = useNavigate();
  const params = useParams();
  const segments = (params['*'] || '').split('/').filter(Boolean);
  const isValid =
    segments.length === 0 || (segments[0] === 'courses' && segments.length <= 2);
  const tab: TeacherTab = segments.length === 0 ? 'overview' : 'courses';
  const courseId = segments[0] === 'courses' && segments[1] ? decodeURIComponent(segments[1]) : null;

  // TeacherDashboard may call onSelectCourse() and onTabChange() back-to-back in one handler
  // (e.g. select course then switch tab). Accumulate both and navigate once.
  const pending = useRef<{ tab: TeacherTab; courseId: string | null }>({ tab, courseId });
  const scheduled = useRef(false);
  if (!scheduled.current) {
    pending.current = { tab, courseId };
  }
  const flush = () => {
    if (scheduled.current) return;
    scheduled.current = true;
    queueMicrotask(() => {
      scheduled.current = false;
      const next = teacherPath(pending.current.tab, pending.current.courseId);
      navigate(next);
    });
  };

  if (!isValid) {
    return <Navigate to="/teacher" replace />;
  }

  return (
    <TeacherDashboard
      user={user}
      activeTab={tab}
      onTabChange={(nextTab) => {
        pending.current = {
          tab: nextTab,
          courseId: nextTab === 'courses' ? pending.current.courseId : null
        };
        flush();
      }}
      selectedCourseId={courseId}
      onSelectCourse={(nextCourseId) => {
        pending.current = { ...pending.current, courseId: nextCourseId };
        flush();
      }}
    />
  );
};

const AdminRoute: React.FC<{ user: AuthUser }> = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const tab = getAdminTabFromPath(location.pathname);

  if (!tab) {
    return <Navigate to="/admin" replace />;
  }

  return <AdminDashboard user={user} activeTab={tab} onTabChange={(nextTab) => navigate(adminTabPath(nextTab))} />;
};

const StudyRoute: React.FC<{ studentId: string }> = ({ studentId }) => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();

  return (
    <Suspense fallback={<PageLoader />}>
      <CourseStudyPage
        courseId={courseId}
        studentId={studentId}
        initialActivityId={searchParams.get('activity') || undefined}
        onBack={() => navigate('/my-courses')}
      />
    </Suspense>
  );
};

/** `/study` without a course id: fall back to the first enrolled course (or the enrolled-courses list). */
const StudyFallbackRoute: React.FC<{ loading: boolean; course: CourseItem | null }> = ({ loading, course }) => {
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (course) return <Navigate to={`/study/${encodeURIComponent(course.id)}${location.search}`} replace />;
  return <Navigate to="/my-courses" replace />;
};

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export const App: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('user_info');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const currentSemester = useCurrentSemester(user?.userId);

  const [currentCourse, setCurrentCourse] = useState<CourseItem | null>(null);
  const [loadingCurrentCourse, setLoadingCurrentCourse] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseAnnouncements, setCourseAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    if (user && user.role === 'STUDENT') {
      setLoadingCurrentCourse(true);
      api.get<CourseItem[]>('/courses/my-courses?studentId=' + user.userId)
        .then((res) => {
          if (res.data && res.data.length > 0) {
            // Ưu tiên học phần chưa hoàn thành; học phần đã kết thúc chỉ hiện khi không còn môn nào đang học
            setCurrentCourse(res.data.find((c) => c.progressPercentage < 100) ?? res.data[0]);
          } else {
            setCurrentCourse(null);
          }
        })
        .catch((err) => {
          console.error('Lỗi tải khóa học người dùng:', err);
          setCurrentCourse(null);
        })
        .finally(() => {
          setLoadingCurrentCourse(false);
        });
    }
  }, [user]);

  useEffect(() => {
    if (currentCourse) {
      api.get(`/courses/${currentCourse.id}/announcements`)
        .then((res) => setCourseAnnouncements(res.data || []))
        .catch(() => setCourseAnnouncements([]));
    } else {
      setCourseAnnouncements([]);
    }
  }, [currentCourse]);

  // Force permanent clean Light Mode & clear obsolete legacy keys
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
    try {
      localStorage.removeItem('lms_practice_submissions');
      localStorage.removeItem('lms_enrolled_courses');
      localStorage.removeItem('lms_course_passwords');
      localStorage.removeItem('lms_lesson_quiz_attempts');
    } catch {}
  }, []);

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const resetNavigationState = () => {
    setCurrentCourse(null);
    setLoadingCurrentCourse(true);
    setCourseAnnouncements([]);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    const wasAdmin = user?.role === 'ADMIN';
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info');
    await signalRService.stopConnection();
    resetNavigationState();
    setUser(null);
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  const handleLoginSuccess = (loggedInUser: AuthUser) => {
    resetNavigationState();
    setUser(loggedInUser);
    navigate(homePathFor(loggedInUser.role), { replace: true });
  };

  const handleOpenStudyPage = (courseId: string, activityId?: string) => {
    navigate(studyPath(courseId, activityId));
  };

  if (!user) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <AdminLoginPage
                onLoginSuccess={handleLoginSuccess}
                onBackToUserLogin={() => navigate('/login')}
              />
            }
          />
          <Route
            path="/login"
            element={
              <LoginPage
                onLoginSuccess={handleLoginSuccess}
                onOpenAdminLogin={() => navigate('/admin/login')}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    );
  }

  const pathname = location.pathname;
  const homePath = homePathFor(user.role);
  const profilePath = profilePathFor(user.role);
  const teacherTab = user.role === 'TEACHER' ? getTeacherTabFromPath(pathname) : null;
  const adminTab = user.role === 'ADMIN' ? getAdminTabFromPath(pathname) : null;

  const goTo = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  type NavItem = { path: string; label: string; icon: React.ReactNode; active: boolean };

  const teacherNavItems: NavItem[] = [
    { path: '/teacher', label: t('teacherOverview'), icon: <Award className="w-4 h-4" />, active: teacherTab === 'overview' },
    { path: '/teacher/courses', label: t('assignedCourses'), icon: <BookOpen className="w-4 h-4" />, active: teacherTab === 'courses' }
  ];

  const adminNavItems: NavItem[] = [
    { path: adminTabPath('overview'), label: t('systemOverview'), icon: <Activity className="w-4 h-4" />, active: adminTab === 'overview' },
    { path: adminTabPath('users'), label: t('userManagement'), icon: <Users className="w-4 h-4" />, active: adminTab === 'users' },
    { path: adminTabPath('departments'), label: t('departmentManagement'), icon: <Building2 className="w-4 h-4" />, active: adminTab === 'departments' },
    { path: adminTabPath('majors'), label: t('majorManagement'), icon: <GraduationCap className="w-4 h-4" />, active: adminTab === 'majors' },
    { path: adminTabPath('semesters'), label: t('semesterManagement'), icon: <CalendarRange className="w-4 h-4" />, active: adminTab === 'semesters' },
    { path: adminTabPath('courses'), label: t('courseManagement'), icon: <BookOpen className="w-4 h-4" />, active: adminTab === 'courses' },
    { path: adminTabPath('logs'), label: t('securityLogs'), icon: <FileText className="w-4 h-4" />, active: adminTab === 'logs' },
    { path: adminTabPath('settings'), label: t('systemSettings'), icon: <Settings className="w-4 h-4" />, active: adminTab === 'settings' }
  ];

  const studentNavItems: NavItem[] = [
    { path: '/', label: t('dashboard'), icon: <LayoutDashboard className="w-4 h-4" />, active: pathname === '/' },
    { path: '/my-courses', label: t('myCourses'), icon: <BookOpen className="w-4 h-4" />, active: pathname === '/my-courses' },
    { path: '/courses', label: t('allCourses'), icon: <Sparkles className="w-4 h-4" />, active: pathname === '/courses' },
    { path: '/grades', label: t('grades'), icon: <Award className="w-4 h-4" />, active: pathname === '/grades' }
  ];

  const navItems = user.role === 'TEACHER' ? teacherNavItems : user.role === 'ADMIN' ? adminNavItems : studentNavItems;
  // Admin desktop tabs used slightly tighter horizontal padding than teacher/student tabs.
  const desktopPadding = user.role === 'ADMIN' ? 'px-3' : 'px-3.5';

  const shell = (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col w-full font-sans antialiased">
      {/* Calm White Header / Navbar */}
      <header className="bg-white text-slate-800 border-b border-slate-200/90 sticky top-0 z-50 shadow-2xs w-full">
        <div className="w-full px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">

          {/* Left Section: Logo & Mobile Toggle */}
          <div className="flex items-center gap-3 md:gap-8 flex-1 min-w-0">
            {/* Mobile Nav Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo */}
            <div
              className="flex items-center gap-2.5 cursor-pointer flex-shrink-0"
              onClick={() => navigate(homePath)}
            >
              <div className="p-1.5 bg-blue-600 rounded-lg">
                <GraduationCap className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-semibold text-base leading-none text-slate-900">{t('lmsTitle')}</h1>
                <span className="text-xs text-slate-500 mt-0.5 inline-block">{t('lmsSubtitle')}</span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`${desktopPadding} py-2 rounded-lg text-sm transition-colors flex items-center gap-2 whitespace-nowrap ${
                    item.active
                      ? 'bg-slate-100 text-slate-900 font-medium shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Right Section: Notification Bell & User Profile Dropdown Menu */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 pl-3 border-l border-slate-200">
            <NotificationBell
              userId={user.userId}
              onNavigateToUrl={(url) => {
                if (url.includes('/course/')) {
                  if (user.role === 'STUDENT') {
                    navigate('/my-courses');
                  } else if (pathname === profilePath) {
                    // Non-student roles: leave the profile page and return to the role dashboard
                    navigate(homePath);
                  }
                }
              }}
            />
            <ProfileDropdown
              user={user}
              onLogout={handleLogout}
              onOpenProfilePage={() => navigate(profilePath)}
            />
          </div>

        </div>

        {/* Mobile Navigation Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1.5 shadow-sm">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => goTo(item.path)}
                className={`w-full p-2.5 rounded-lg text-sm transition-colors flex items-center gap-2.5 ${
                  item.active ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Full-width Main Content Area */}
      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 w-full mt-auto">
        <div className="w-full px-4">
          <p>© 2026 LMS Web Application.</p>
        </div>
      </footer>
    </div>
  );

  const studentHome = (
    <div className="space-y-8">
      {/* Softer, Gentle, Eye-friendly Welcome Banner */}
      <div className="relative w-full border-b border-slate-200 pb-6 text-slate-800">
        <div className="max-w-3xl">
          <span className="inline-block mb-2 text-sm text-slate-500">
            {currentSemester?.name ?? t('semesterNotice')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold leading-tight text-slate-900">
            {t('studentHomeTitle')}
          </h2>
          <p className="text-slate-600 text-sm mt-2 leading-relaxed">
            {user.fullName}{user.studentCode ? ` · ${user.studentCode}` : ''}. {t('welcomeSubtext')}
          </p>
        </div>
      </div>

      {/* Full-width Responsive Grid Layout: Deadlines & Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8 w-full">
        {/* Left Column (2 Cols): Widget Deadlines */}
        <div className="xl:col-span-2 space-y-6">
          <UpcomingDeadlinesWidget
            studentId={user.userId}
            onSelectDeadline={() => {
              // Opens the current enrolled course; `/study` falls back to the first enrolled course.
              navigate(studyPath(currentCourse?.id));
            }}
          />
        </div>

        {/* Right Column (1 Col): Class Announcements & Progress */}
        <div className="space-y-6">
          <UpcomingExamsWidget />
          {/* Quick My Courses Card - Calmer Subtle Blue */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <span className="text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-full ">
              {t('currentEnrolledCourse')}
            </span>
            {loadingCurrentCourse ? (
              <div className="py-4 space-y-2">
                <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4"></div>
                <div className="h-3 bg-slate-100 rounded animate-pulse w-1/2"></div>
              </div>
            ) : currentCourse ? (
              <>
                <h4 className="font-semibold text-base text-slate-900 leading-snug">
                  {currentCourse.courseCode} - {currentCourse.title}
                </h4>
                <p className="text-xs text-slate-500">
                  {t('lecturerLabel')}: {currentCourse.teacherName || 'TS. Nguyễn Văn A'} • {t('progressLabel')}: {currentCourse.progressPercentage ?? 0}%
                </p>
                <button
                  onClick={() => handleOpenStudyPage(currentCourse.id)}
                  className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t('goToStudyPage')}</span>
                </button>
              </>
            ) : (
              <div className="py-2 text-center space-y-3">
                <p className="text-xs text-slate-500">{t('noEnrolledCourseYet')}</p>
                <button
                  onClick={() => navigate('/courses')}
                  className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-xs rounded-lg transition-colors"
                >
                  {t('exploreCourses')}
                </button>
              </div>
            )}
          </div>

          {/* Announcements Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-slate-900 font-medium">
                <Bell className="w-5 h-5 text-blue-600" />
                <h3>{t('classAnnouncements')}</h3>
              </div>
              <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-medium border border-blue-100">{t('latest')}</span>
            </div>

            {courseAnnouncements && courseAnnouncements.length > 0 ? (
              <div className="space-y-3">
                {courseAnnouncements.slice(0, 2).map((ann: any) => (
                  <div key={ann.id} className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 text-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-amber-900">{ann.title}</span>
                      <span className="text-xs text-amber-700 font-semibold">{ann.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic py-2 text-center">{t('noLecturerAnnouncements')}</p>
            )}
          </div>

          {/* Progress Overview Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-medium text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              {t('courseProgressTitle')} {currentCourse ? currentCourse.courseCode : ''}
            </h3>

            {currentCourse ? (
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600 truncate max-w-[200px]">{currentCourse.title}</span>
                  <span className="text-blue-600 font-medium">{currentCourse.progressPercentage ?? 0}% {t('completedLabel')}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-colors"
                    style={{ width: `${currentCourse.progressPercentage ?? 0}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-2">{t('noProgressData')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const profileElement = <ProfilePage user={user} />;

  return (
    <Routes>
      {/* Dedicated full-page Course Player View (student only) */}
      {user.role === 'STUDENT' && (
        <>
          <Route path="/study/:courseId" element={<StudyRoute studentId={user.userId} />} />
          <Route path="/study" element={<StudyFallbackRoute loading={loadingCurrentCourse} course={currentCourse} />} />
        </>
      )}

      <Route element={shell}>
        {user.role === 'STUDENT' && (
          <>
            <Route path="/" element={studentHome} />
            <Route
              path="/my-courses"
              element={
                <CoursesPage
                  key="ENROLLED"
                  initialFilter="ENROLLED"
                  studentId={user.userId}
                  onSelectLessonForQuiz={(courseId, activityId) => handleOpenStudyPage(courseId, activityId)}
                />
              }
            />
            <Route
              path="/courses"
              element={
                <CoursesPage
                  key="ALL"
                  initialFilter="ALL"
                  studentId={user.userId}
                  onSelectLessonForQuiz={(courseId, activityId) => handleOpenStudyPage(courseId, activityId)}
                />
              }
            />
            <Route
              path="/grades"
              element={
                <StudentGradesPage
                  user={user}
                  onOpenCourseStudy={(courseId) => handleOpenStudyPage(courseId)}
                />
              }
            />
            <Route path="/profile" element={profileElement} />
          </>
        )}

        {user.role === 'TEACHER' && (
          <>
            <Route path="/teacher/*" element={<TeacherRoute user={user} />} />
            <Route path="/profile" element={profileElement} />
          </>
        )}

        {user.role === 'ADMIN' && (
          <>
            <Route path="/admin/profile" element={profileElement} />
            <Route path="/admin/*" element={<AdminRoute user={user} />} />
          </>
        )}
      </Route>

      {/* Unknown route or another role's route -> role home */}
      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
};

export default App;
