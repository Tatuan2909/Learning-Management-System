import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { QuizAttemptSummary, QuizDetail } from '../../types';
import { formatTimer } from './activityMeta';
import { sharedStyles } from './sharedStyles';

export interface QuizRunnerProps {
  quizDetail: QuizDetail;
  latestAttempt: QuizAttemptSummary | null;
  loadQuizReview: (attemptId: string) => void;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: React.Dispatch<React.SetStateAction<number>>;
  quizTimeLeft: number;
  selectedAnswers: Record<string, string[]>;
  handleSelectOption: (questionId: string, optionId: string, isMultiple: boolean) => void;
  submittingQuiz: boolean;
  executeQuizSubmission: () => void;
}

/** ACTIVE QUIZ RUNNER (Giao diện làm bài trực tiếp). */
export const QuizRunner: React.FC<QuizRunnerProps> = ({
  quizDetail,
  latestAttempt,
  loadQuizReview,
  currentQuestionIndex,
  setCurrentQuestionIndex,
  quizTimeLeft,
  selectedAnswers,
  handleSelectOption,
  submittingQuiz,
  executeQuizSubmission
}) => {
  return (
    <View style={styles.quizRunnerCard}>
      {/* Latest attempt quick banner (if exists) */}
      {latestAttempt && (
        <View style={styles.latestAttemptBar}>
          <View style={styles.latestAttemptLeft}>
            <Feather name="award" size={16} color="#2563EB" />
            <Text style={styles.latestAttemptText}>
              Điểm gần nhất: {latestAttempt.scoreAchieved.toFixed(1)}/{latestAttempt.maxScore || 10}
            </Text>
            <View
              style={[
                styles.latestPassBadge,
                latestAttempt.isPassed ? styles.latestPassBadgePass : styles.latestPassBadgeFail
              ]}
            >
              <Text
                style={[
                  styles.latestPassText,
                  latestAttempt.isPassed ? styles.latestPassTextPass : styles.latestPassTextFail
                ]}
              >
                {latestAttempt.isPassed ? 'ĐẠT' : 'CHƯA ĐẠT'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.viewReviewQuickBtn}
            onPress={() => loadQuizReview(latestAttempt.attemptId)}
            activeOpacity={0.7}
          >
            <Feather name="eye" size={13} color="#2563EB" />
            <Text style={styles.viewReviewQuickText}>Xem lời giải</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Timer & Question Progress Bar */}
      <View style={styles.quizRunnerHeader}>
        <View style={styles.questionCounterBadge}>
          <Text style={styles.questionCounterText}>
            Câu {currentQuestionIndex + 1}/{quizDetail.questions.length}
          </Text>
        </View>

        <View style={styles.timerBadge}>
          <Feather name="clock" size={13} color="#DC2626" />
          <Text style={styles.timerText}>{formatTimer(quizTimeLeft)}</Text>
        </View>
      </View>

      {/* Question Jump Selector Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.questionNavPills}
      >
        {quizDetail.questions.map((q, idx) => {
          const isCurrent = idx === currentQuestionIndex;
          const isAnswered = (selectedAnswers[q.questionId] || []).length > 0;

          return (
            <TouchableOpacity
              key={q.questionId}
              style={[
                styles.questionPill,
                isCurrent && styles.questionPillCurrent,
                isAnswered && !isCurrent && styles.questionPillAnswered
              ]}
              onPress={() => setCurrentQuestionIndex(idx)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.questionPillText,
                  isCurrent && styles.questionPillTextCurrent,
                  isAnswered && !isCurrent && styles.questionPillTextAnswered
                ]}
              >
                {idx + 1}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Current Question Display */}
      {(() => {
        const q = quizDetail.questions[currentQuestionIndex];
        if (!q) return null;
        const isMultiple = q.questionType === 'MULTIPLE_CHOICE';
        const currentAnswers = selectedAnswers[q.questionId] || [];

        return (
          <View style={styles.questionBox}>
            <View style={styles.questionBoxHeader}>
              <Text style={styles.questionPointsText}>
                {q.points} điểm • {isMultiple ? 'Chọn nhiều đáp án' : 'Chọn 1 đáp án'}
              </Text>
            </View>

            <Text style={styles.questionTitle}>
              {currentQuestionIndex + 1}. {q.questionText}
            </Text>

            {/* Options List */}
            <View style={styles.optionsList}>
              {q.options?.map((opt, oIdx) => {
                const isSelected = currentAnswers.includes(opt.optionId);
                const letter = String.fromCharCode(65 + oIdx);

                return (
                  <TouchableOpacity
                    key={opt.optionId}
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionCardSelected
                    ]}
                    onPress={() =>
                      handleSelectOption(q.questionId, opt.optionId, isMultiple)
                    }
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.optionCircle,
                        isSelected && styles.optionCircleSelected
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionLetter,
                          isSelected && styles.optionLetterSelected
                        ]}
                      >
                        {letter}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected
                      ]}
                    >
                      {opt.optionText}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Question Navigation Controls */}
            <View style={styles.quizNavRow}>
              <TouchableOpacity
                style={[
                  styles.quizNavButton,
                  currentQuestionIndex === 0 && styles.quizNavButtonDisabled
                ]}
                onPress={() =>
                  setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
                }
                disabled={currentQuestionIndex === 0}
                activeOpacity={0.7}
              >
                <Feather name="arrow-left" size={14} color="#1E293B" />
                <Text style={styles.quizNavButtonText}>Câu trước</Text>
              </TouchableOpacity>

              {currentQuestionIndex < quizDetail.questions.length - 1 ? (
                <TouchableOpacity
                  style={styles.quizNavButtonPrimary}
                  onPress={() =>
                    setCurrentQuestionIndex((prev) =>
                      Math.min(quizDetail.questions.length - 1, prev + 1)
                    )
                  }
                  activeOpacity={0.8}
                >
                  <Text style={styles.quizNavButtonPrimaryText}>Câu tiếp</Text>
                  <Feather name="arrow-right" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.quizSubmitButton,
                    submittingQuiz && sharedStyles.buttonDisabled
                  ]}
                  onPress={() => {
                    const answeredCount = Object.keys(selectedAnswers).filter(
                      (k) => (selectedAnswers[k] || []).length > 0
                    ).length;

                    Alert.alert(
                      'Xác nhận nộp bài',
                      `Bạn đã hoàn thành ${answeredCount}/${quizDetail.questions.length} câu. Bạn có chắc chắn muốn nộp bài thi?`,
                      [
                        { text: 'Kiểm tra lại', style: 'cancel' },
                        {
                          text: 'Nộp bài ngay',
                          style: 'destructive',
                          onPress: executeQuizSubmission
                        }
                      ]
                    );
                  }}
                  disabled={submittingQuiz}
                  activeOpacity={0.8}
                >
                  {submittingQuiz ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Feather name="check" size={14} color="#FFFFFF" />
                      <Text style={styles.quizSubmitButtonText}>Nộp bài thi</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      })()}
    </View>
  );
};

const styles = StyleSheet.create({
  // Active Quiz Runner
  quizRunnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 12
  },
  latestAttemptBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  latestAttemptLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1
  },
  latestAttemptText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B'
  },
  latestPassBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4
  },
  latestPassBadgePass: {
    backgroundColor: '#DCFCE7'
  },
  latestPassBadgeFail: {
    backgroundColor: '#FEE2E2'
  },
  latestPassText: {
    fontSize: 10,
    fontWeight: '800'
  },
  latestPassTextPass: {
    color: '#16A34A'
  },
  latestPassTextFail: {
    color: '#DC2626'
  },
  viewReviewQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  viewReviewQuickText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB'
  },
  quizRunnerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  questionCounterBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6
  },
  questionCounterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB'
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FEE2E2'
  },
  timerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626'
  },
  // Question Jump Pills
  questionNavPills: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4
  },
  questionPill: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  questionPillCurrent: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  questionPillAnswered: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD'
  },
  questionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B'
  },
  questionPillTextCurrent: {
    color: '#FFFFFF'
  },
  questionPillTextAnswered: {
    color: '#2563EB'
  },
  questionBox: {
    gap: 12,
    marginTop: 4
  },
  questionBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  questionPointsText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600'
  },
  questionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 22
  },
  optionsList: {
    gap: 8
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    gap: 10
  },
  optionCardSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB'
  },
  optionCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  optionCircleSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  optionLetter: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B'
  },
  optionLetterSelected: {
    color: '#FFFFFF'
  },
  optionText: {
    fontSize: 13,
    color: '#334155',
    flex: 1,
    lineHeight: 18
  },
  optionTextSelected: {
    color: '#1E293B',
    fontWeight: '600'
  },
  quizNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  quizNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8
  },
  quizNavButtonDisabled: {
    opacity: 0.4
  },
  quizNavButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B'
  },
  quizNavButtonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  quizNavButtonPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  quizSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  quizSubmitButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
