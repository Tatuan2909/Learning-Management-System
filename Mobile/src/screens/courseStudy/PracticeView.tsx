import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AssignmentDetail, CurriculumItem } from '../../types';
import { sharedStyles } from './sharedStyles';

export interface PracticeViewProps {
  selectedActivity: CurriculumItem;
  loadingAssignment: boolean;
  assignmentDetail: AssignmentDetail | null;
  isEditingSubmission: boolean;
  setIsEditingSubmission: React.Dispatch<React.SetStateAction<boolean>>;
  stagedNote: string;
  setStagedNote: React.Dispatch<React.SetStateAction<string>>;
  stagedGitUrl: string;
  setStagedGitUrl: React.Dispatch<React.SetStateAction<string>>;
  stagedFileUrl: string;
  setStagedFileUrl: React.Dispatch<React.SetStateAction<string>>;
  submittingAssignment: boolean;
  handleSubmitAssignment: () => void;
}

/** SUB-VIEW 1: PRACTICE (Bài tập thực hành) - instructions, grade, submission status / form. */
export const PracticeView: React.FC<PracticeViewProps> = ({
  selectedActivity,
  loadingAssignment,
  assignmentDetail,
  isEditingSubmission,
  setIsEditingSubmission,
  stagedNote,
  setStagedNote,
  stagedGitUrl,
  setStagedGitUrl,
  stagedFileUrl,
  setStagedFileUrl,
  submittingAssignment,
  handleSubmitAssignment
}) => {
  return (
    <View style={styles.practiceContainer}>
      {loadingAssignment ? (
        <View style={sharedStyles.subLoadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={sharedStyles.subLoadingText}>Đang tải nội dung bài tập...</Text>
        </View>
      ) : (
        <>
          {/* Assignment Instructions Card */}
          <View style={styles.instructionCard}>
            <View style={styles.instructionHeader}>
              <Feather name="file-text" size={16} color="#2563EB" />
              <Text style={styles.instructionTitle}>Yêu cầu bài tập thực hành</Text>
            </View>

            {assignmentDetail?.dueDate && (
              <View style={styles.dueRow}>
                <Feather name="clock" size={13} color="#DC2626" />
                <Text style={styles.dueText}>
                  Hạn nộp: {new Date(assignmentDetail.dueDate).toLocaleString('vi-VN')}
                </Text>
                <Text style={styles.maxScoreText}>
                  (Thang điểm: {assignmentDetail.maxScore || 10})
                </Text>
              </View>
            )}

            <Text style={styles.instructionBody}>
              {assignmentDetail?.instructions ||
                selectedActivity.bodyMarkdown ||
                'Chưa có hướng dẫn chi tiết cho bài tập này. Vui lòng tham khảo tài liệu bài giảng.'}
            </Text>

            {assignmentDetail?.attachmentUrl && (
              <TouchableOpacity
                style={styles.attachmentButton}
                onPress={() => Linking.openURL(assignmentDetail.attachmentUrl!)}
                activeOpacity={0.7}
              >
                <Feather name="paperclip" size={14} color="#2563EB" />
                <Text style={styles.attachmentButtonText}>Tải tài liệu đính kèm đề bài</Text>
                <Feather name="download" size={14} color="#2563EB" />
              </TouchableOpacity>
            )}
          </View>

          {/* Graded Feedback Card if already graded */}
          {assignmentDetail?.mySubmission?.grade !== undefined &&
            assignmentDetail.mySubmission.grade !== null && (
              <View style={styles.gradeResultCard}>
                <View style={styles.gradeResultHeader}>
                  <Feather name="award" size={18} color="#16A34A" />
                  <Text style={styles.gradeResultTitle}>Kết quả chấm điểm</Text>
                </View>
                <View style={styles.gradeScoreRow}>
                  <Text style={styles.gradeScoreBig}>
                    {assignmentDetail.mySubmission.grade}
                  </Text>
                  <Text style={styles.gradeScoreMax}>
                    / {assignmentDetail.maxScore || 10} điểm
                  </Text>
                </View>
                {assignmentDetail.mySubmission.feedback ? (
                  <View style={styles.feedbackContainer}>
                    <Text style={styles.feedbackLabel}>Nhận xét của giảng viên:</Text>
                    <Text style={styles.feedbackText}>
                      {assignmentDetail.mySubmission.feedback}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}

          {/* Submission History / Status */}
          {assignmentDetail?.mySubmission && !isEditingSubmission ? (
            <View style={styles.submissionStatusCard}>
              <View style={styles.submissionStatusHeader}>
                <Feather name="check-circle" size={16} color="#16A34A" />
                <Text style={styles.submissionStatusTitle}>Bài nộp của bạn</Text>
                <View style={styles.statusPillSubmitted}>
                  <Text style={styles.statusPillSubmittedText}>ĐÃ NỘP</Text>
                </View>
              </View>

              <Text style={styles.submittedAtText}>
                Thời gian nộp:{' '}
                {new Date(assignmentDetail.mySubmission.submittedAt).toLocaleString('vi-VN')}
              </Text>

              {assignmentDetail.mySubmission.submissionText ? (
                <View style={styles.subHistoryBlock}>
                  <Text style={styles.subHistoryLabel}>Ghi chú:</Text>
                  <Text style={styles.subHistoryValue}>
                    {assignmentDetail.mySubmission.submissionText}
                  </Text>
                </View>
              ) : null}

              {assignmentDetail.mySubmission.gitRepoUrl ? (
                <TouchableOpacity
                  style={styles.subHistoryLink}
                  onPress={() => Linking.openURL(assignmentDetail.mySubmission!.gitRepoUrl!)}
                  activeOpacity={0.7}
                >
                  <Feather name="github" size={14} color="#0F172A" />
                  <Text style={styles.subHistoryLinkText} numberOfLines={1}>
                    {assignmentDetail.mySubmission.gitRepoUrl}
                  </Text>
                  <Feather name="external-link" size={12} color="#64748B" />
                </TouchableOpacity>
              ) : null}

              {assignmentDetail.mySubmission.fileUrl ? (
                <TouchableOpacity
                  style={styles.subHistoryLink}
                  onPress={() => Linking.openURL(assignmentDetail.mySubmission!.fileUrl!)}
                  activeOpacity={0.7}
                >
                  <Feather name="link" size={14} color="#2563EB" />
                  <Text style={styles.subHistoryLinkText} numberOfLines={1}>
                    {assignmentDetail.mySubmission.fileUrl}
                  </Text>
                  <Feather name="download" size={12} color="#2563EB" />
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.resubmitButton}
                onPress={() => setIsEditingSubmission(true)}
                activeOpacity={0.8}
              >
                <Feather name="rotate-ccw" size={14} color="#2563EB" />
                <Text style={styles.resubmitButtonText}>Nộp lại bài làm khác</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Submission Form
            <View style={styles.submitFormCard}>
              <View style={styles.submitFormHeader}>
                <Feather name="send" size={16} color="#2563EB" />
                <Text style={styles.submitFormTitle}>
                  {assignmentDetail?.mySubmission ? 'Chỉnh sửa nộp bài' : 'Nộp bài làm thực hành'}
                </Text>
              </View>

              {/* GitHub Repo URL Input */}
              <Text style={styles.inputLabel}>Đường dẫn GitHub / Git Repository (tùy chọn):</Text>
              <View style={styles.inputContainer}>
                <Feather name="github" size={15} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="https://github.com/username/project-repo"
                  placeholderTextColor="#94A3B8"
                  value={stagedGitUrl}
                  onChangeText={setStagedGitUrl}
                  autoCapitalize="none"
                />
              </View>

              {/* Attachment Link Input */}
              <Text style={styles.inputLabel}>Link tài liệu bài làm / Google Drive / OneDrive:</Text>
              <View style={styles.inputContainer}>
                <Feather name="link" size={15} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="https://drive.google.com/... hoặc link file nộp"
                  placeholderTextColor="#94A3B8"
                  value={stagedFileUrl}
                  onChangeText={setStagedFileUrl}
                  autoCapitalize="none"
                />
              </View>

              {/* Submission Note Input */}
              <Text style={styles.inputLabel}>Ghi chú / Lời nhắn gửi giảng viên:</Text>
              <TextInput
                style={[styles.textInput, styles.textAreaInput]}
                placeholder="Mô tả công việc đã hoàn thành hoặc các lưu ý khi chấm bài..."
                placeholderTextColor="#94A3B8"
                value={stagedNote}
                onChangeText={setStagedNote}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              {/* Action Buttons */}
              <View style={styles.submitButtonRow}>
                {isEditingSubmission && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setIsEditingSubmission(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.cancelButtonText}>Hủy</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[
                    styles.submitActionButton,
                    submittingAssignment && sharedStyles.buttonDisabled
                  ]}
                  onPress={handleSubmitAssignment}
                  disabled={submittingAssignment}
                  activeOpacity={0.8}
                >
                  {submittingAssignment ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Feather name="send" size={15} color="#FFFFFF" />
                      <Text style={styles.submitActionButtonText}>Gửi nộp bài làm</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Practice Screen Styles
  practiceContainer: {
    gap: 14
  },
  instructionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  instructionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B'
  },
  dueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FEE2E2'
  },
  dueText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626'
  },
  maxScoreText: {
    fontSize: 12,
    color: '#64748B'
  },
  instructionBody: {
    fontSize: 13,
    lineHeight: 20,
    color: '#334155'
  },
  attachmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8
  },
  attachmentButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB'
  },
  gradeResultCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 14,
    gap: 8
  },
  gradeResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  gradeResultTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#166534'
  },
  gradeScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4
  },
  gradeScoreBig: {
    fontSize: 28,
    fontWeight: '900',
    color: '#16A34A'
  },
  gradeScoreMax: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600'
  },
  feedbackContainer: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#DCFCE7'
  },
  feedbackLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 2
  },
  feedbackText: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 18
  },
  submissionStatusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10
  },
  submissionStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  submissionStatusTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B'
  },
  statusPillSubmitted: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4
  },
  statusPillSubmittedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A'
  },
  submittedAtText: {
    fontSize: 12,
    color: '#64748B'
  },
  subHistoryBlock: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8
  },
  subHistoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 2
  },
  subHistoryValue: {
    fontSize: 13,
    color: '#1E293B'
  },
  subHistoryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    padding: 10,
    borderRadius: 8
  },
  subHistoryLinkText: {
    flex: 1,
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '500'
  },
  resubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
    marginTop: 4
  },
  resubmitButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB'
  },
  submitFormCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 8
  },
  submitFormHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  submitFormTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B'
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 4
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10
  },
  inputIcon: {
    marginRight: 8
  },
  textInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A'
  },
  textAreaInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    height: 90,
    textAlignVertical: 'top'
  },
  submitButtonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B'
  },
  submitActionButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 11,
    borderRadius: 8
  },
  submitActionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
