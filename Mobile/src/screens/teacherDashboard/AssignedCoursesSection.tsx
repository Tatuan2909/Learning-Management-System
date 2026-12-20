import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TeacherCourse } from '../../types';
import { sharedStyles } from './sharedStyles';

export interface AssignedCoursesSectionProps {
  loading: boolean;
  courses: TeacherCourse[];
  onNavigate: ((tab: 'home' | 'courses' | 'grades' | 'notifications' | 'profile') => void) | undefined;
}

/** Section 2: Assigned courses. */
export const AssignedCoursesSection: React.FC<AssignedCoursesSectionProps> = ({
  loading,
  courses,
  onNavigate
}) => {
  return (
    <View style={sharedStyles.sectionCard}>
      <View style={sharedStyles.sectionHeader}>
        <View style={sharedStyles.sectionHeaderLeft}>
          <View style={[sharedStyles.sectionIconBadge, { backgroundColor: '#EFF6FF' }]}>
            <Feather name="book-open" size={18} color="#2563EB" />
          </View>
          <View style={sharedStyles.sectionHeaderTextGroup}>
            <Text style={sharedStyles.sectionTitle} numberOfLines={1}>Khóa học đang phụ trách</Text>
            <Text style={sharedStyles.sectionSubtitle} numberOfLines={1}>Danh sách các lớp học phần được phân công</Text>
          </View>
        </View>
        {courses.length > 0 && (
          <TouchableOpacity
            onPress={() => onNavigate && onNavigate('courses')}
            activeOpacity={0.7}
            style={{ flexShrink: 0 }}
          >
            <View style={sharedStyles.countBadge}>
              <Text style={sharedStyles.countBadgeText}>Tất cả ({courses.length})</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={sharedStyles.loadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={sharedStyles.loadingText}>Đang tải danh sách khóa học...</Text>
        </View>
      ) : courses.length === 0 ? (
        <View style={sharedStyles.emptyContainer}>
          <Feather name="book" size={32} color="#94A3B8" />
          <Text style={sharedStyles.emptyTitle}>Chưa có môn học phụ trách</Text>
          <Text style={sharedStyles.emptySubtitle}>
            Vui lòng liên hệ Quản trị viên để được phân công giảng dạy.
          </Text>
        </View>
      ) : (
        <View style={styles.courseList}>
          {courses.map((c) => (
            <View key={c.id} style={styles.courseCard}>
              <View style={styles.courseCardTop}>
                <View style={sharedStyles.courseCodeBadge}>
                  <Text style={sharedStyles.courseCodeText}>{c.courseCode}</Text>
                </View>
                {c.accessPassword ? (
                  <View style={styles.lockBadge}>
                    <Feather name="lock" size={11} color="#6366F1" />
                    <Text style={styles.lockText}>Có mã lớp</Text>
                  </View>
                ) : (
                  <View style={styles.openBadge}>
                    <Text style={styles.openText}>Mở tự do</Text>
                  </View>
                )}
              </View>

              <Text style={styles.courseTitle} numberOfLines={2}>
                {c.title}
              </Text>
              <Text style={styles.departmentText}>{c.department}</Text>

              <View style={styles.courseMetaRow}>
                <View style={styles.metaItem}>
                  <Feather name="users" size={13} color="#2563EB" />
                  <Text style={styles.metaText}>{c.enrolledStudents} sinh viên</Text>
                </View>
                <View style={styles.metaItem}>
                  <Feather name="file-text" size={13} color="#059669" />
                  <Text style={styles.metaText}>{c.lessonsCount} bài giảng/quiz</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.manageCourseBtn}
                onPress={() => onNavigate && onNavigate('courses')}
                activeOpacity={0.8}
              >
                <Text style={styles.manageCourseBtnText}>Vào quản lý lớp</Text>
                <Feather name="arrow-right" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Course Card
  courseList: {
    gap: 12
  },
  courseCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14
  },
  courseCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#C7D2FE'
  },
  lockText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#4F46E5'
  },
  openBadge: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  openText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B'
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2
  },
  departmentText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 8
  },
  courseMetaRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 10
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  metaText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '500'
  },
  manageCourseBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6
  },
  manageCourseBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
