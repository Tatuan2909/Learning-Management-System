import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CourseDetail, CurriculumItem } from '../../types';

export interface CourseStudyHeaderProps {
  course: CourseDetail | null;
  selectedActivity: CurriculumItem | null;
  handleTopBack: () => void;
  setDrawerVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

/** Top header bar (Back + Mục lục toggle) and course banner with progress. */
export const CourseStudyHeader: React.FC<CourseStudyHeaderProps> = ({
  course,
  selectedActivity,
  handleTopBack,
  setDrawerVisible
}) => {
  return (
    <>
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backButton} onPress={handleTopBack} activeOpacity={0.7}>
          <Feather name="arrow-left" size={18} color="#1E293B" />
          <Text style={styles.backButtonText}>
            {selectedActivity ? 'Đề cương môn học' : 'Danh sách khóa học'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerToggleButton}
          onPress={() => setDrawerVisible(true)}
          activeOpacity={0.7}
        >
          <Feather name="list" size={18} color="#2563EB" />
          <Text style={styles.drawerToggleText}>Mục lục</Text>
        </TouchableOpacity>
      </View>

      {/* Course Banner Info */}
      <View style={styles.courseBanner}>
        <View style={styles.bannerBadgeRow}>
          <View style={styles.courseCodeBadge}>
            <Text style={styles.courseCodeText}>{course?.courseCode}</Text>
          </View>
          <Text style={styles.teacherNameText} numberOfLines={1}>
            GV: {course?.teacherName || 'Chưa phân công'}
          </Text>
        </View>
        <Text style={styles.courseTitleText} numberOfLines={2}>
          {course?.title}
        </Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeaderRow}>
            <Text style={styles.progressLabel}>Tiến độ học tập</Text>
            <Text style={styles.progressPercentageText}>{course?.progressPercentage || 0}%</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, Math.max(0, course?.progressPercentage || 0))}%` }
              ]}
            />
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  // 1. Top Header
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9'
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B'
  },
  drawerToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  drawerToggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB'
  },
  // Course Banner
  courseBanner: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  bannerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  courseCodeBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  courseCodeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB'
  },
  teacherNameText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    flex: 1
  },
  courseTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8
  },
  progressContainer: {
    marginTop: 4
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  progressLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500'
  },
  progressPercentageText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB'
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 3
  }
});
