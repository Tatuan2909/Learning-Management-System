import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CurriculumItem, QuizReview, SubmitQuizResponse } from '../../types';

export interface QuizReviewViewProps {
  quizReview: QuizReview;
  setSelectedActivity: React.Dispatch<React.SetStateAction<CurriculumItem | null>>;
  setShowReviewMode: React.Dispatch<React.SetStateAction<boolean>>;
  setQuizResult: React.Dispatch<React.SetStateAction<SubmitQuizResponse | null>>;
  handleRetakeQuiz: () => void;
}

/** QUIZ REVIEW VIEW (Xem lại bài làm, đáp án & lời giải). */
export const QuizReviewView: React.FC<QuizReviewViewProps> = ({
  quizReview,
  setSelectedActivity,
  setShowReviewMode,
  setQuizResult,
  handleRetakeQuiz
}) => {
  return (
    <View style={styles.reviewModeContainer}>
      {/* Score Banner */}
      <View
        style={[
          styles.quizResultBanner,
          quizReview.isPassed
            ? styles.quizResultBannerPass
            : styles.quizResultBannerFail
        ]}
      >
        <Feather
          name={quizReview.isPassed ? 'check-circle' : 'x-circle'}
          size={36}
          color={quizReview.isPassed ? '#16A34A' : '#DC2626'}
        />
        <Text style={styles.quizResultScore}>
          {quizReview.scoreAchieved.toFixed(1)} / {quizReview.maxScore || 10} điểm
        </Text>
        <Text style={styles.quizResultStatus}>
          {quizReview.isPassed
            ? 'XIN CHÚC MỪNG! BẠN ĐÃ ĐẠT YÊU CẦU'
            : `CHƯA ĐẠT (YÊU CẦU >= ${quizReview.passingScore || 5.0} ĐIỂM)`}
        </Text>
      </View>

      {/* Action Bar: Retake or Back to outline */}
      <View style={styles.reviewActionBar}>
        <TouchableOpacity
          style={styles.backOutlineFromReviewBtn}
          onPress={() => {
            setSelectedActivity(null);
            setShowReviewMode(false);
            setQuizResult(null);
          }}
          activeOpacity={0.7}
        >
          <Feather name="layers" size={14} color="#475569" />
          <Text style={styles.backOutlineFromReviewText}>Đề cương khóa học</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.retakeQuizButton}
          onPress={handleRetakeQuiz}
          activeOpacity={0.8}
        >
          <Feather name="rotate-ccw" size={14} color="#2563EB" />
          <Text style={styles.retakeQuizButtonText}>Làm lại bài kiểm tra</Text>
        </TouchableOpacity>
      </View>

      {/* Review Questions List */}
      <View style={styles.reviewSection}>
        <View style={styles.reviewSectionHeader}>
          <Feather name="book-open" size={16} color="#2563EB" />
          <Text style={styles.reviewSectionTitle}>
            Chi tiết đáp án & lời giải ({quizReview.questions?.length || 0} câu)
          </Text>
        </View>

        {quizReview.questions?.map((rq, rqIdx) => {
          return (
            <View key={rq.questionId} style={styles.reviewQuestionCard}>
              <View style={styles.reviewQuestionHeader}>
                <Text style={styles.reviewQuestionTitle}>
                  Câu {rqIdx + 1}: {rq.questionText}
                </Text>
                <View
                  style={[
                    styles.rqResultBadge,
                    rq.isCorrect
                      ? styles.rqResultBadgeCorrect
                      : styles.rqResultBadgeWrong
                  ]}
                >
                  <Text
                    style={[
                      styles.rqResultText,
                      rq.isCorrect
                        ? styles.rqResultTextCorrect
                        : styles.rqResultTextWrong
                    ]}
                  >
                    {rq.isCorrect ? `+${rq.pointsEarned} điểm` : '0 điểm'}
                  </Text>
                </View>
              </View>

              {/* Review Options */}
              <View style={styles.reviewOptionsList}>
                {rq.options?.map((ro, roIdx) => {
                  const isSelected = rq.selectedOptionIds?.includes(ro.optionId);
                  const isCorrect = ro.isCorrect;
                  const letter = String.fromCharCode(65 + roIdx);

                  return (
                    <View
                      key={ro.optionId}
                      style={[
                        styles.reviewOption,
                        isCorrect && styles.reviewOptionCorrect,
                        isSelected && !isCorrect && styles.reviewOptionWrong
                      ]}
                    >
                      <Text style={styles.reviewOptionLetter}>{letter}.</Text>
                      <Text style={styles.reviewOptionText}>{ro.optionText}</Text>
                      {isCorrect && (
                        <Feather name="check" size={14} color="#16A34A" />
                      )}
                      {isSelected && !isCorrect && (
                        <Feather name="x" size={14} color="#DC2626" />
                      )}
                    </View>
                  );
                })}
              </View>

              {/* Explanation */}
              {rq.explanation ? (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationLabel}>Giải thích chi tiết:</Text>
                  <Text style={styles.explanationText}>{rq.explanation}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Review Mode Styles
  reviewModeContainer: {
    gap: 12
  },
  quizResultBanner: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 6
  },
  quizResultBannerPass: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0'
  },
  quizResultBannerFail: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA'
  },
  quizResultScore: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A'
  },
  quizResultStatus: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  reviewActionBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 4
  },
  backOutlineFromReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8
  },
  backOutlineFromReviewText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569'
  },
  retakeQuizButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  retakeQuizButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB'
  },
  reviewSection: {
    gap: 10
  },
  reviewSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4
  },
  reviewSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B'
  },
  reviewQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    gap: 8
  },
  reviewQuestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8
  },
  reviewQuestionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    lineHeight: 18
  },
  rqResultBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  rqResultBadgeCorrect: {
    backgroundColor: '#DCFCE7'
  },
  rqResultBadgeWrong: {
    backgroundColor: '#FEE2E2'
  },
  rqResultText: {
    fontSize: 11,
    fontWeight: '700'
  },
  rqResultTextCorrect: {
    color: '#16A34A'
  },
  rqResultTextWrong: {
    color: '#DC2626'
  },
  reviewOptionsList: {
    gap: 6
  },
  reviewOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    padding: 8,
    gap: 8
  },
  reviewOptionCorrect: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC'
  },
  reviewOptionWrong: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5'
  },
  reviewOptionLetter: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B'
  },
  reviewOptionText: {
    fontSize: 12,
    color: '#334155',
    flex: 1
  },
  explanationBox: {
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
    padding: 8,
    borderRadius: 4,
    marginTop: 4
  },
  explanationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 2
  },
  explanationText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16
  }
});
