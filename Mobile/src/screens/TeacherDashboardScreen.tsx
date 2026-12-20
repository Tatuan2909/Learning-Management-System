import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
  Alert
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { TeacherOverviewData, TeacherCourse, TeacherRecentSubmission } from '../types';
import { TeacherOverviewHeader } from './teacherDashboard/TeacherOverviewHeader';
import { PendingSubmissionsSection } from './teacherDashboard/PendingSubmissionsSection';
import { AssignedCoursesSection } from './teacherDashboard/AssignedCoursesSection';
import { GradeSubmissionModal } from './teacherDashboard/GradeSubmissionModal';

interface TeacherDashboardScreenProps {
  onNavigate?: (tab: 'home' | 'courses' | 'grades' | 'notifications' | 'profile') => void;
}

export const TeacherDashboardScreen: React.FC<TeacherDashboardScreenProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [overview, setOverview] = useState<TeacherOverviewData | null>(null);
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Grading Modal State
  const [gradingSubmission, setGradingSubmission] = useState<TeacherRecentSubmission | null>(null);
  const [gradeInput, setGradeInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [submittingGrade, setSubmittingGrade] = useState(false);

  const fetchTeacherData = useCallback(async () => {
    try {
      setLoading(true);
      const teacherId = user?.userId || '';
      const [overviewData, coursesData] = await Promise.all([
        api.get<any>(`/teacher/overview?teacherId=${teacherId}`).catch(() => null),
        api.get<any>(`/teacher/courses?teacherId=${teacherId}`).catch(() => [])
      ]);

      setOverview(overviewData);
      setCourses(Array.isArray(coursesData) ? coursesData : coursesData?.items || []);
    } catch (err: any) {
      console.log('Lỗi tải dữ liệu giảng viên:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchTeacherData();
  }, [fetchTeacherData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTeacherData();
  };

  const handleOpenGradeModal = (sub: TeacherRecentSubmission) => {
    setGradingSubmission(sub);
    setGradeInput(sub.grade !== null && sub.grade !== undefined ? sub.grade.toString() : '');
    setFeedbackInput('');
  };

  const handleSubmitGrade = async () => {
    if (!gradingSubmission) return;
    const score = parseFloat(gradeInput.trim());
    if (isNaN(score) || score < 0 || score > 10) {
      Alert.alert('Điểm số không hợp lệ', 'Vui lòng nhập điểm từ 0 đến 10.');
      return;
    }

    try {
      setSubmittingGrade(true);
      await api.post(`/teacher/submissions/${gradingSubmission.id}/grade`, {
        grade: score,
        feedback: feedbackInput.trim() || 'Giảng viên đã chấm và ghi nhận bài nộp.'
      });

      Alert.alert('Thành công', `Đã chấm điểm ${score}/10 cho sinh viên ${gradingSubmission.studentName}!`);
      setGradingSubmission(null);
      fetchTeacherData();
    } catch (err: any) {
      Alert.alert('Lỗi chấm bài', err.message || 'Không thể lưu kết quả chấm bài.');
    } finally {
      setSubmittingGrade(false);
    }
  };

  const pendingSubmissions = overview?.recentSubmissions?.filter((s) => s.status === 'SUBMITTED') || [];
  const recentSubmissions = overview?.recentSubmissions || [];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2563EB']}
            tintColor="#2563EB"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <TeacherOverviewHeader
          user={user}
          overview={overview}
          courses={courses}
          pendingSubmissions={pendingSubmissions}
          onNavigate={onNavigate}
        />

        {/* Section 1: Pending Student Submissions */}
        <PendingSubmissionsSection
          loading={loading}
          recentSubmissions={recentSubmissions}
          handleOpenGradeModal={handleOpenGradeModal}
        />

        {/* Section 2: Assigned Courses */}
        <AssignedCoursesSection loading={loading} courses={courses} onNavigate={onNavigate} />
      </ScrollView>

      {/* Grading Modal */}
      <GradeSubmissionModal
        gradingSubmission={gradingSubmission}
        setGradingSubmission={setGradingSubmission}
        gradeInput={gradeInput}
        setGradeInput={setGradeInput}
        feedbackInput={feedbackInput}
        setFeedbackInput={setFeedbackInput}
        submittingGrade={submittingGrade}
        handleSubmitGrade={handleSubmitGrade}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  scrollContent: {
    paddingBottom: 24
  }
});
