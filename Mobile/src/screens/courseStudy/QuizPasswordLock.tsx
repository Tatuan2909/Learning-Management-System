import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CurriculumItem } from '../../types';
import { sharedStyles } from './sharedStyles';

export interface QuizPasswordLockProps {
  quizPasswordInput: string;
  setQuizPasswordInput: React.Dispatch<React.SetStateAction<string>>;
  quizPasswordError: string;
  setQuizPasswordError: React.Dispatch<React.SetStateAction<string>>;
  setSelectedActivity: React.Dispatch<React.SetStateAction<CurriculumItem | null>>;
  verifyingPassword: boolean;
  handleVerifyQuizPassword: () => void;
}

/** Password unlock view for password-protected quizzes. */
export const QuizPasswordLock: React.FC<QuizPasswordLockProps> = ({
  quizPasswordInput,
  setQuizPasswordInput,
  quizPasswordError,
  setQuizPasswordError,
  setSelectedActivity,
  verifyingPassword,
  handleVerifyQuizPassword
}) => {
  return (
    <View style={styles.passwordLockCard}>
      <View style={styles.passwordIconBox}>
        <Feather name="lock" size={28} color="#2563EB" />
      </View>
      <Text style={styles.passwordLockTitle}>Bài kiểm tra có mật khẩu</Text>
      <Text style={styles.passwordLockDesc}>
        Vui lòng nhập mật mã được cấp bởi giảng viên để mở khóa và bắt đầu làm bài trắc nghiệm.
      </Text>

      <TextInput
        style={styles.passwordInlineInput}
        placeholder="Nhập mật khẩu bài thi..."
        placeholderTextColor="#94A3B8"
        value={quizPasswordInput}
        onChangeText={(val) => {
          setQuizPasswordInput(val);
          setQuizPasswordError('');
        }}
        secureTextEntry
      />

      {quizPasswordError ? (
        <View style={styles.passwordErrorBox}>
          <Feather name="alert-circle" size={14} color="#DC2626" />
          <Text style={styles.passwordErrorText}>{quizPasswordError}</Text>
        </View>
      ) : null}

      <View style={styles.passwordLockBtnRow}>
        <TouchableOpacity
          style={styles.passwordBackOutlineBtn}
          onPress={() => setSelectedActivity(null)}
          activeOpacity={0.7}
        >
          <Text style={styles.passwordBackOutlineText}>Quay lại đề cương</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.unlockButton, verifyingPassword && sharedStyles.buttonDisabled]}
          onPress={handleVerifyQuizPassword}
          disabled={verifyingPassword}
          activeOpacity={0.8}
        >
          {verifyingPassword ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Feather name="key" size={15} color="#FFFFFF" />
              <Text style={styles.unlockButtonText}>Mở khóa</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Password Lock Card
  passwordLockCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    gap: 12
  },
  passwordIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  passwordLockTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  passwordLockDesc: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 8
  },
  passwordInlineInput: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginTop: 4
  },
  passwordErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    width: '100%'
  },
  passwordErrorText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
    flex: 1
  },
  passwordLockBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6
  },
  passwordBackOutlineBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  passwordBackOutlineText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B'
  },
  unlockButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingVertical: 11,
    borderRadius: 8
  },
  unlockButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
