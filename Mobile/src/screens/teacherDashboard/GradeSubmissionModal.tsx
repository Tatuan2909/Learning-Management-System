import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TeacherRecentSubmission } from '../../types';

export interface GradeSubmissionModalProps {
  gradingSubmission: TeacherRecentSubmission | null;
  setGradingSubmission: React.Dispatch<React.SetStateAction<TeacherRecentSubmission | null>>;
  gradeInput: string;
  setGradeInput: React.Dispatch<React.SetStateAction<string>>;
  feedbackInput: string;
  setFeedbackInput: React.Dispatch<React.SetStateAction<string>>;
  submittingGrade: boolean;
  handleSubmitGrade: () => void;
}

/** Grading modal (Chấm điểm bài nộp). */
export const GradeSubmissionModal: React.FC<GradeSubmissionModalProps> = ({
  gradingSubmission,
  setGradingSubmission,
  gradeInput,
  setGradeInput,
  feedbackInput,
  setFeedbackInput,
  submittingGrade,
  handleSubmitGrade
}) => {
  return (
    <Modal
      visible={Boolean(gradingSubmission)}
      transparent
      animationType="fade"
      onRequestClose={() => setGradingSubmission(null)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View style={styles.modalIconWrap}>
              <Feather name="award" size={20} color="#2563EB" />
            </View>
            <Text style={styles.modalTitle}>Chấm điểm bài nộp</Text>
            <TouchableOpacity
              onPress={() => setGradingSubmission(null)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="x" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalStudentBanner}>
            <Text style={styles.modalStudentName}>
              {gradingSubmission?.studentName} ({gradingSubmission?.studentCode})
            </Text>
            <Text style={styles.modalAssignmentTitle} numberOfLines={2}>
              {gradingSubmission?.assignmentTitle}
            </Text>
          </View>

          {/* Score Input */}
          <View style={styles.modalInputGroup}>
            <Text style={styles.modalInputLabel}>ĐIỂM SỐ (THANG 10)</Text>
            <TextInput
              style={styles.modalScoreInput}
              placeholder="Ví dụ: 8.5"
              placeholderTextColor="#94A3B8"
              keyboardType="decimal-pad"
              value={gradeInput}
              onChangeText={setGradeInput}
            />
          </View>

          {/* Feedback Input */}
          <View style={styles.modalInputGroup}>
            <Text style={styles.modalInputLabel}>LỜI NHẬN XÉT CỦA GIẢNG VIÊN</Text>
            <TextInput
              style={styles.modalFeedbackInput}
              placeholder="Nhập nhận xét, điểm cộng hoặc nhắc nhở cho sinh viên..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              value={feedbackInput}
              onChangeText={setFeedbackInput}
            />
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setGradingSubmission(null)}
              activeOpacity={0.7}
            >
              <Text style={styles.modalCancelText}>Hủy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalSubmitBtn, submittingGrade && { opacity: 0.6 }]}
              disabled={submittingGrade || !gradeInput.trim()}
              onPress={handleSubmitGrade}
              activeOpacity={0.8}
            >
              {submittingGrade ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalSubmitText}>Lưu điểm & Gửi nhận xét</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 20
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  modalIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginLeft: 10
  },
  modalStudentBanner: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    marginBottom: 14
  },
  modalStudentName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E40AF'
  },
  modalAssignmentTitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2
  },
  modalInputGroup: {
    marginBottom: 12
  },
  modalInputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 0.5,
    marginBottom: 6
  },
  modalScoreInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#F8FAFC'
  },
  modalFeedbackInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
    minHeight: 65,
    textAlignVertical: 'top'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  modalCancelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B'
  },
  modalSubmitBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8
  },
  modalSubmitText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
