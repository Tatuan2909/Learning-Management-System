import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { QuizDetail, QuizReview } from '../../types';
import { QuizPasswordLock, QuizPasswordLockProps } from './QuizPasswordLock';
import { QuizReviewView, QuizReviewViewProps } from './QuizReviewView';
import { QuizRunner, QuizRunnerProps } from './QuizRunner';
import { sharedStyles } from './sharedStyles';

export type QuizViewProps = QuizPasswordLockProps &
  Omit<QuizReviewViewProps, 'quizReview'> &
  Omit<QuizRunnerProps, 'quizDetail'> & {
    loadingQuiz: boolean;
    isQuizLocked: boolean;
    quizDetail: QuizDetail | null;
    showReviewMode: boolean;
    quizReview: QuizReview | null;
  };

/** SUB-VIEW 2: QUIZ - loading / password lock / empty / review / active runner. */
export const QuizView: React.FC<QuizViewProps> = (props) => {
  const { loadingQuiz, isQuizLocked, quizDetail, showReviewMode, quizReview } = props;
  return (
    <View style={styles.quizContainer}>
      {loadingQuiz ? (
        <View style={sharedStyles.subLoadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={sharedStyles.subLoadingText}>Đang tải đề thi trắc nghiệm...</Text>
        </View>
      ) : isQuizLocked ? (
        // Password Unlock View
        <QuizPasswordLock {...props} />
      ) : !quizDetail || !quizDetail.questions || quizDetail.questions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Feather name="alert-circle" size={32} color="#DC2626" />
          <Text style={styles.emptyTitle}>Chưa có câu hỏi trắc nghiệm</Text>
          <Text style={styles.emptySubtitle}>
            Giảng viên đang hoàn thiện ngân hàng câu hỏi cho bài này. Vui lòng quay lại sau!
          </Text>
        </View>
      ) : showReviewMode && quizReview ? (
        // =======================================================
        // QUIZ REVIEW VIEW (Xem lại bài làm, đáp án & lời giải)
        // =======================================================
        <QuizReviewView {...props} quizReview={quizReview} />
      ) : (
        // =======================================================
        // ACTIVE QUIZ RUNNER (Giao diện làm bài trực tiếp)
        // =======================================================
        <QuizRunner {...props} quizDetail={quizDetail} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Quiz Screen Styles
  quizContainer: {
    gap: 14
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B'
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center'
  }
});
