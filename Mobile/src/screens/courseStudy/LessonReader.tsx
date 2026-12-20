import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CourseDetail, CurriculumItem } from '../../types';
import { ParsedDocumentInfo, ParsedVideoInfo } from '../../utils/mediaHelper';
import { VideoPlayerCard } from './VideoPlayerCard';
import { DocumentViewerCard } from './DocumentViewerCard';

export interface LessonReaderProps {
  selectedActivity: CurriculumItem;
  course: CourseDetail | null;
  isVideoType: boolean;
  isDocType: boolean;
  videoInfo: ParsedVideoInfo | null;
  docInfo: ParsedDocumentInfo | null;
  markActivityComplete: (itemId: string) => void;
}

/** SUB-VIEW 3: BÀI GIẢNG / VIDEO / TÀI LIỆU (PDF, DOCX, TEXT) + completion button. */
export const LessonReader: React.FC<LessonReaderProps> = ({
  selectedActivity,
  course,
  isVideoType,
  isDocType,
  videoInfo,
  docInfo,
  markActivityComplete
}) => {
  return (
    <View style={styles.lessonReaderContainer}>
      {/* 1. In-app Direct Video Player (Hỗ trợ YouTube, Google Drive, MP4 trực tiếp trong box) */}
      {isVideoType ? (
        <VideoPlayerCard videoInfo={videoInfo} />
      ) : null}

      {/* 2. In-app Direct Document Reader (Hiển thị đề cương và tài liệu trực tiếp trong box) */}
      {isDocType && docInfo?.originalUrl ? (
        <DocumentViewerCard docInfo={docInfo} />
      ) : null}

      {/* 3. Text & Reading Material Section (Chỉ hiển thị khi KHÔNG phải video hay file tài liệu) */}
      {!isVideoType && !isDocType ? (
        selectedActivity.bodyMarkdown && selectedActivity.bodyMarkdown.trim() ? (
          <View style={styles.markdownCard}>
            <View style={styles.markdownHeader}>
              <Feather name="book-open" size={16} color="#2563EB" />
              <Text style={styles.markdownHeaderTitle}>Nội dung bài giảng & Lý thuyết</Text>
            </View>
            <Text style={styles.markdownText}>{selectedActivity.bodyMarkdown}</Text>
          </View>
        ) : (
          /* Clean overview when activity is a lecture without video/document */
          <View style={styles.lectureOverviewCard}>
            <View style={styles.lectureOverviewHeader}>
              <View style={styles.lectureOverviewIconBox}>
                <Feather name="book-open" size={20} color="#2563EB" />
              </View>
              <View style={styles.lectureOverviewMeta}>
                <Text style={styles.lectureOverviewTag}>THÔNG TIN BÀI HỌC</Text>
                <Text style={styles.lectureOverviewTitle}>{selectedActivity.title}</Text>
              </View>
            </View>

            <View style={styles.lectureOverviewBody}>
              <View style={styles.lectureOverviewItem}>
                <Feather name="user-check" size={14} color="#64748B" />
                <Text style={styles.lectureOverviewItemText}>
                  Giảng viên phụ trách: {course?.teacherName || 'Chưa phân công'}
                </Text>
              </View>
              <View style={styles.lectureOverviewItem}>
                <Feather name="check-circle" size={14} color="#16A34A" />
                <Text style={styles.lectureOverviewItemText}>
                  Hãy đọc kỹ tài liệu và nhấn nút "Đánh dấu đã hoàn thành" để mở khóa bài tiếp theo.
                </Text>
              </View>
            </View>
          </View>
        )
      ) : null}

      {/* Completion Toggle Button */}
      <TouchableOpacity
        style={[
          styles.completeLessonButton,
          selectedActivity.isCompleted && styles.completeLessonButtonDone
        ]}
        onPress={() => markActivityComplete(selectedActivity.id)}
        activeOpacity={0.8}
      >
        <Feather
          name={selectedActivity.isCompleted ? 'check-circle' : 'check'}
          size={16}
          color="#FFFFFF"
        />
        <Text style={styles.completeLessonButtonText}>
          {selectedActivity.isCompleted
            ? 'Đã hoàn thành bài học'
            : 'Đánh dấu đã hoàn thành'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  // Reading / Lesson Styles
  lessonReaderContainer: {
    gap: 14
  },
  markdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16
  },
  markdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  markdownHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B'
  },
  markdownText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#1E293B'
  },
  // Lecture Overview Styles
  lectureOverviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 12
  },
  lectureOverviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  lectureOverviewIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  lectureOverviewMeta: {
    flex: 1
  },
  lectureOverviewTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 2
  },
  lectureOverviewTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A'
  },
  lectureOverviewBody: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 8
  },
  lectureOverviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  lectureOverviewItemText: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
    lineHeight: 18
  },
  completeLessonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10
  },
  completeLessonButtonDone: {
    backgroundColor: '#16A34A'
  },
  completeLessonButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
