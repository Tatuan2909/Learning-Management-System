import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TeacherRecentSubmission } from '../../types';
import { sharedStyles } from './sharedStyles';

export interface PendingSubmissionsSectionProps {
  loading: boolean;
  recentSubmissions: TeacherRecentSubmission[];
  handleOpenGradeModal: (sub: TeacherRecentSubmission) => void;
}

/** Section 1: Pending student submissions. */
export const PendingSubmissionsSection: React.FC<PendingSubmissionsSectionProps> = ({
  loading,
  recentSubmissions,
  handleOpenGradeModal
}) => {
  return (
    <View style={sharedStyles.sectionCard}>
      <View style={sharedStyles.sectionHeader}>
        <View style={sharedStyles.sectionHeaderLeft}>
          <View style={sharedStyles.sectionIconBadge}>
            <Feather name="file-text" size={18} color="#2563EB" />
          </View>
          <View style={sharedStyles.sectionHeaderTextGroup}>
            <Text style={sharedStyles.sectionTitle} numberOfLines={1}>Bài nộp cần chấm điểm</Text>
            <Text style={sharedStyles.sectionSubtitle} numberOfLines={1}>Các bài tập và bài kiểm tra sinh viên vừa nộp</Text>
          </View>
        </View>
        {recentSubmissions.length > 0 && (
          <View style={sharedStyles.countBadge}>
            <Text style={sharedStyles.countBadgeText}>{recentSubmissions.length} bài</Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={sharedStyles.loadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={sharedStyles.loadingText}>Đang tải danh sách bài nộp...</Text>
        </View>
      ) : recentSubmissions.length === 0 ? (
        <View style={sharedStyles.emptyContainer}>
          <Feather name="check-circle" size={32} color="#10B981" />
          <Text style={sharedStyles.emptyTitle}>Tất cả bài nộp đã được chấm điểm!</Text>
          <Text style={sharedStyles.emptySubtitle}>
            Hiện không có bài nộp nào của sinh viên đang chờ phê duyệt.
          </Text>
        </View>
      ) : (
        <View style={styles.submissionList}>
          {recentSubmissions.map((sub) => {
            const isGraded = sub.status === 'GRADED';
            return (
              <View key={sub.id} style={styles.submissionCard}>
                <View style={styles.submissionTopRow}>
                  <View style={styles.codePillRow}>
                    <View style={sharedStyles.courseCodeBadge}>
                      <Text style={sharedStyles.courseCodeText}>{sub.courseCode || 'INT3306'}</Text>
                    </View>
                    <View style={styles.studentCodeBadge}>
                      <Text style={styles.studentCodeText}>{sub.studentCode}</Text>
                    </View>
                  </View>

                  {isGraded ? (
                    <View style={styles.gradedPill}>
                      <Text style={styles.gradedPillText}>ĐÃ CHẤM: {sub.grade}/10</Text>
                    </View>
                  ) : (
                    <View style={styles.pendingPill}>
                      <Text style={styles.pendingPillText}>CHỜ CHẤM</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.assignmentTitle} numberOfLines={2}>
                  {sub.assignmentTitle}
                </Text>

                <View style={styles.submissionBottomRow}>
                  <View style={styles.studentInfoCol}>
                    <Text style={styles.studentNameText}>SV: {sub.studentName}</Text>
                    <Text style={styles.submittedTimeText}>
                      <Feather name="clock" size={11} color="#94A3B8" /> {sub.submittedAt}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.gradeActionBtn, isGraded && styles.gradeActionBtnSecondary]}
                    onPress={() => handleOpenGradeModal(sub)}
                    activeOpacity={0.8}
                  >
                    <Feather name="edit-3" size={13} color="#FFFFFF" />
                    <Text style={styles.gradeActionBtnText}>
                      {isGraded ? 'Sửa điểm' : 'Chấm điểm'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Submissions
  submissionList: {
    gap: 10
  },
  submissionCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14
  },
  submissionTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  codePillRow: {
    flexDirection: 'row',
    gap: 6
  },
  studentCodeBadge: {
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2
  },
  studentCodeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569'
  },
  pendingPill: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#FDE68A'
  },
  pendingPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D97706'
  },
  gradedPill: {
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#A7F3D0'
  },
  gradedPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#059669'
  },
  assignmentTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8
  },
  submissionBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0'
  },
  studentInfoCol: {
    flex: 1
  },
  studentNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155'
  },
  submittedTimeText: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2
  },
  gradeActionBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  gradeActionBtnSecondary: {
    backgroundColor: '#475569'
  },
  gradeActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
