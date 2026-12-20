import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthUser, TeacherCourse, TeacherOverviewData, TeacherRecentSubmission } from '../../types';

export interface TeacherOverviewHeaderProps {
  user: AuthUser | null;
  overview: TeacherOverviewData | null;
  courses: TeacherCourse[];
  pendingSubmissions: TeacherRecentSubmission[];
  onNavigate: ((tab: 'home' | 'courses' | 'grades' | 'notifications' | 'profile') => void) | undefined;
}

/** Welcome banner, grouped stats card and quick navigation pills. */
export const TeacherOverviewHeader: React.FC<TeacherOverviewHeaderProps> = ({
  user,
  overview,
  courses,
  pendingSubmissions,
  onNavigate
}) => {
  return (
    <>
      {/* Welcome Banner matching Web TeacherDashboard */}
      <View style={styles.banner}>
        <View style={styles.bannerPill}>
          <View style={styles.pulsingDot} />
          <Text style={styles.bannerPillText}>CỔNG GIẢNG VIÊN • HK1 (2024 - 2025)</Text>
        </View>
        <Text style={styles.bannerTitle}>
          Xin chào, Thầy/Cô {user?.fullName || 'Giảng viên'}!
        </Text>
        <Text style={styles.bannerSubtitle}>
          Theo dõi tiến độ các lớp học phần phụ trách, bài nộp sinh viên cần chấm và biểu đồ học tập.
        </Text>
      </View>

      {/* Consolidated Grouped Stats Card (Thu gọn 4 chỉ số vào 1 cụm thống nhất) */}
      <View style={styles.groupedStatsCard}>
        {/* Nhóm 1: Quản lý môn học & Sinh viên */}
        <View style={styles.statsGroupRow}>
          {/* Item 1: Môn phụ trách */}
          <View style={styles.compactStatItem}>
            <View style={[styles.compactStatIcon, { backgroundColor: '#EFF6FF' }]}>
              <Feather name="book-open" size={15} color="#2563EB" />
            </View>
            <View style={styles.compactStatMeta}>
              <Text style={styles.compactStatLabel}>Môn phụ trách</Text>
              <View style={styles.compactStatValueRow}>
                <Text style={[styles.compactStatValue, { color: '#2563EB' }]}>
                  {overview?.assignedCoursesCount ?? overview?.totalCourses ?? courses.length}
                </Text>
                <Text style={styles.compactStatUnit}>môn</Text>
              </View>
            </View>
          </View>

          <View style={styles.compactStatDividerV} />

          {/* Item 2: Tổng sinh viên */}
          <View style={styles.compactStatItem}>
            <View style={[styles.compactStatIcon, { backgroundColor: '#ECFDF5' }]}>
              <Feather name="users" size={15} color="#059669" />
            </View>
            <View style={styles.compactStatMeta}>
              <Text style={styles.compactStatLabel}>Tổng sinh viên</Text>
              <View style={styles.compactStatValueRow}>
                <Text style={[styles.compactStatValue, { color: '#059669' }]}>
                  {overview?.totalStudentsCount ?? overview?.totalStudents ?? (courses.length > 0 ? courses.reduce((acc, c) => acc + (c.enrolledStudents || 0), 0) : 0)}
                </Text>
                <Text style={styles.compactStatUnit}>SV</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.compactStatDividerH} />

        {/* Nhóm 2: Bài cần chấm & Tiến độ trung bình */}
        <View style={styles.statsGroupRow}>
          {/* Item 3: Bài cần chấm */}
          <View style={styles.compactStatItem}>
            <View style={[styles.compactStatIcon, { backgroundColor: '#FFFBEB' }]}>
              <Feather name="clock" size={15} color="#D97706" />
            </View>
            <View style={styles.compactStatMeta}>
              <Text style={styles.compactStatLabel}>Bài cần chấm</Text>
              <View style={styles.compactStatValueRow}>
                <Text style={[styles.compactStatValue, { color: '#D97706' }]}>
                  {overview?.pendingSubmissionsCount ?? overview?.pendingSubmissions ?? pendingSubmissions.length}
                </Text>
                <Text style={styles.compactStatUnit}>bài</Text>
              </View>
            </View>
          </View>

          <View style={styles.compactStatDividerV} />

          {/* Item 4: Tiến độ trung bình */}
          <View style={styles.compactStatItem}>
            <View style={[styles.compactStatIcon, { backgroundColor: '#F5F3FF' }]}>
              <Feather name="trending-up" size={15} color="#7C3AED" />
            </View>
            <View style={styles.compactStatMeta}>
              <Text style={styles.compactStatLabel}>Tiến độ TB</Text>
              <View style={styles.compactStatValueRow}>
                <Text style={[styles.compactStatValue, { color: '#7C3AED' }]}>
                  {overview?.averagePassRate ?? overview?.averageProgress ?? 0}%
                </Text>
                <Text style={styles.compactStatUnit}>lớp</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Quick Shortcut Navigation Pills */}
      <View style={styles.quickNavRow}>
        <TouchableOpacity
          style={styles.quickNavPill}
          onPress={() => onNavigate && onNavigate('courses')}
          activeOpacity={0.7}
        >
          <View style={[styles.quickNavIcon, { backgroundColor: '#EFF6FF' }]}>
            <Feather name="book-open" size={13} color="#2563EB" />
          </View>
          <Text style={styles.quickNavText}>Lớp học phần</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickNavPill}
          onPress={() => onNavigate && onNavigate('grades')}
          activeOpacity={0.7}
        >
          <View style={[styles.quickNavIcon, { backgroundColor: '#ECFDF5' }]}>
            <Feather name="award" size={13} color="#059669" />
          </View>
          <Text style={styles.quickNavText}>Bảng điểm lớp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickNavPill}
          onPress={() => onNavigate && onNavigate('notifications')}
          activeOpacity={0.7}
        >
          <View style={[styles.quickNavIcon, { backgroundColor: '#FEF3C7' }]}>
            <Feather name="bell" size={13} color="#D97706" />
          </View>
          <Text style={styles.quickNavText}>Thông báo</Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  // Banner
  banner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 14,
    padding: 18,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1
  },
  bannerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 10
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginRight: 6
  },
  bannerPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1E40AF',
    letterSpacing: 0.5
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    marginTop: 6
  },
  // Grouped Stats Card (Thu gọn & gộp nhóm tinh tế)
  groupedStatsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginHorizontal: 16,
    marginBottom: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2
  },
  statsGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  compactStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4
  },
  compactStatIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  compactStatMeta: {
    flex: 1
  },
  compactStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 2
  },
  compactStatValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4
  },
  compactStatValue: {
    fontSize: 18,
    fontWeight: '800'
  },
  compactStatUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8'
  },
  compactStatDividerV: {
    width: 1,
    height: 32,
    backgroundColor: '#F1F5F9'
  },
  compactStatDividerH: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 8
  },
  // Quick Nav Pills
  quickNavRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 14
  },
  quickNavPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1
  },
  quickNavIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  quickNavText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155'
  }
});
