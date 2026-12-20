import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CurriculumItem, SectionSummary } from '../../types';
import { getActivityIcon } from './activityMeta';

export interface CurriculumDrawerProps {
  drawerVisible: boolean;
  setDrawerVisible: React.Dispatch<React.SetStateAction<boolean>>;
  sections: SectionSummary[];
  selectedActivity: CurriculumItem | null;
  selectActivity: (item: CurriculumItem) => void;
}

/** MODAL: Curriculum drawer (Mục lục bài giảng). */
export const CurriculumDrawer: React.FC<CurriculumDrawerProps> = ({
  drawerVisible,
  setDrawerVisible,
  sections,
  selectedActivity,
  selectActivity
}) => {
  return (
    <Modal
      visible={drawerVisible}
      animationType="slide"
      transparent
      onRequestClose={() => setDrawerVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.drawerCard}>
          <View style={styles.drawerHeader}>
            <View style={styles.drawerHeaderLeft}>
              <Feather name="layers" size={18} color="#2563EB" />
              <Text style={styles.drawerTitle}>Mục lục khóa học</Text>
            </View>
            <TouchableOpacity
              style={styles.drawerCloseButton}
              onPress={() => setDrawerVisible(false)}
              activeOpacity={0.7}
            >
              <Feather name="x" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.drawerList} showsVerticalScrollIndicator={false}>
            {sections.map((section, sIdx) => {
              const total = section.items?.length || 0;
              const completed = section.items?.filter((i) => i.isCompleted).length || 0;

              return (
                <View key={section.id} style={styles.drawerSectionBox}>
                  <Text style={styles.drawerSectionTitle}>
                    {sIdx + 1}. {section.title} ({completed}/{total})
                  </Text>

                  {section.items?.map((item) => {
                    const isSelected = selectedActivity?.id === item.id;

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.drawerItemRow,
                          isSelected && styles.drawerItemRowSelected,
                          item.isLocked && styles.drawerItemRowLocked
                        ]}
                        onPress={() => selectActivity(item)}
                        activeOpacity={item.isLocked ? 1 : 0.7}
                      >
                        <View style={styles.drawerItemLeft}>
                          {getActivityIcon(item.type)}
                          <Text
                            style={[
                              styles.drawerItemText,
                              isSelected && styles.drawerItemTextSelected,
                              item.isLocked && styles.drawerItemTextLocked
                            ]}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                        </View>

                        {item.isLocked ? (
                          <Feather name="lock" size={12} color="#94A3B8" />
                        ) : item.isCompleted ? (
                          <Feather name="check-circle" size={14} color="#16A34A" />
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  // Drawer Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end'
  },
  drawerCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
    padding: 16
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  drawerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  drawerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  drawerCloseButton: {
    padding: 4
  },
  drawerList: {
    marginTop: 10
  },
  drawerSectionBox: {
    marginBottom: 12
  },
  drawerSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6
  },
  drawerItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 2
  },
  drawerItemRowSelected: {
    backgroundColor: '#EFF6FF'
  },
  drawerItemRowLocked: {
    opacity: 0.5
  },
  drawerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1
  },
  drawerItemText: {
    fontSize: 13,
    color: '#334155',
    flex: 1
  },
  drawerItemTextSelected: {
    color: '#2563EB',
    fontWeight: '700'
  },
  drawerItemTextLocked: {
    color: '#94A3B8'
  }
});
