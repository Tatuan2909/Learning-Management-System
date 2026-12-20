import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CurriculumItem } from '../../types';

export interface ActivityBottomNavProps {
  currentActivityIndex: number;
  allCurriculumItems: CurriculumItem[];
  handlePrevActivity: () => void;
  handleNextActivity: () => void;
}

/** Bottom stepper: previous / next lesson buttons. */
export const ActivityBottomNav: React.FC<ActivityBottomNavProps> = ({
  currentActivityIndex,
  allCurriculumItems,
  handlePrevActivity,
  handleNextActivity
}) => {
  return (
    <View style={styles.bottomNavRow}>
      <TouchableOpacity
        style={[
          styles.bottomNavButton,
          currentActivityIndex <= 0 && styles.bottomNavButtonDisabled
        ]}
        onPress={handlePrevActivity}
        disabled={currentActivityIndex <= 0}
        activeOpacity={0.7}
      >
        <Feather name="arrow-left" size={14} color="#1E293B" />
        <Text style={styles.bottomNavButtonText}>Bài trước</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.bottomNavButton,
          styles.bottomNavButtonPrimary,
          currentActivityIndex >= allCurriculumItems.length - 1 &&
            styles.bottomNavButtonDisabled
        ]}
        onPress={handleNextActivity}
        disabled={currentActivityIndex >= allCurriculumItems.length - 1}
        activeOpacity={0.8}
      >
        <Text style={styles.bottomNavButtonPrimaryText}>Bài tiếp theo</Text>
        <Feather name="arrow-right" size={14} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  // Bottom Nav
  bottomNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0'
  },
  bottomNavButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 11,
    borderRadius: 8
  },
  bottomNavButtonPrimary: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  bottomNavButtonDisabled: {
    opacity: 0.4
  },
  bottomNavButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B'
  },
  bottomNavButtonPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
