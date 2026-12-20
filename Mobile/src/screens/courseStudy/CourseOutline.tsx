import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CurriculumItem, SectionSummary } from '../../types';
import { getActivityIcon, getActivityTypeLabel } from './activityMeta';

export interface CourseOutlineProps {
  sections: SectionSummary[];
  expandedSections: Record<string, boolean>;
  toggleSection: (sectionId: string) => void;
  selectActivity: (item: CurriculumItem) => void;
}

/** VIEW A: Full course outline (shown when no activity is open). */
export const CourseOutline: React.FC<CourseOutlineProps> = ({
  sections,
  expandedSections,
  toggleSection,
  selectActivity
}) => {
  return (
    <View style={styles.outlineContainer}>
      <View style={styles.outlineHeader}>
        <Feather name="layers" size={18} color="#2563EB" />
        <Text style={styles.outlineHeaderText}>Chương trình học phần</Text>
      </View>

      {sections.map((section, sIdx) => {
        const isExpanded = expandedSections[section.id] !== false;
        const totalSecItems = section.items?.length || 0;
        const completedSecItems = section.items?.filter((i) => i.isCompleted).length || 0;

        return (
          <View key={section.id} style={styles.sectionCard}>
            {/* Section Title Header Accordion */}
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => toggleSection(section.id)}
              activeOpacity={0.7}
            >
              <View style={styles.sectionHeaderLeft}>
                <View style={styles.sectionIndexBadge}>
                  <Text style={styles.sectionIndexText}>{sIdx + 1}</Text>
                </View>
                <View style={styles.sectionHeaderInfo}>
                  <Text style={styles.sectionTitleText}>{section.title}</Text>
                  <Text style={styles.sectionSubCount}>
                    Đã hoàn thành {completedSecItems}/{totalSecItems} bài
                  </Text>
                </View>
              </View>
              <Feather
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>

            {/* Section Items List */}
            {isExpanded && (
              <View style={styles.sectionItemsContainer}>
                {section.items?.map((item) => {
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.itemRow,
                        item.isLocked && styles.itemRowLocked
                      ]}
                      onPress={() => selectActivity(item)}
                      activeOpacity={item.isLocked ? 1 : 0.7}
                    >
                      <View style={styles.itemRowLeft}>
                        <View style={styles.itemIconContainer}>
                          {getActivityIcon(item.type)}
                        </View>
                        <View style={styles.itemInfo}>
                          <Text
                            style={[
                              styles.itemTitleText,
                              item.isLocked && styles.itemTitleLocked
                            ]}
                            numberOfLines={2}
                          >
                            {item.title}
                          </Text>
                          <View style={styles.itemTypeBadgeRow}>
                            <Text style={styles.itemTypeBadgeText}>
                              {getActivityTypeLabel(item.type, item.subtitle)}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.itemRowRight}>
                        {item.isLocked ? (
                          <View style={styles.lockedPill}>
                            <Feather name="lock" size={12} color="#94A3B8" />
                          </View>
                        ) : item.isCompleted ? (
                          <View style={styles.completedPill}>
                            <Feather name="check-circle" size={16} color="#16A34A" />
                          </View>
                        ) : (
                          <View style={styles.todoPill}>
                            <Feather name="circle" size={16} color="#94A3B8" />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  // Outline View
  outlineContainer: {
    gap: 14
  },
  outlineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  outlineHeaderText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B'
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden'
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1
  },
  sectionIndexBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center'
  },
  sectionIndexText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  sectionHeaderInfo: {
    flex: 1
  },
  sectionTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B'
  },
  sectionSubCount: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2
  },
  sectionItemsContainer: {
    backgroundColor: '#FFFFFF'
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  itemRowLocked: {
    opacity: 0.6
  },
  itemRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1
  },
  itemIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center'
  },
  itemInfo: {
    flex: 1
  },
  itemTitleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B'
  },
  itemTitleLocked: {
    color: '#94A3B8'
  },
  itemTypeBadgeRow: {
    flexDirection: 'row',
    marginTop: 2
  },
  itemTypeBadgeText: {
    fontSize: 11,
    color: '#64748B'
  },
  itemRowRight: {
    marginLeft: 8
  },
  lockedPill: {
    padding: 4
  },
  completedPill: {
    padding: 2
  },
  todoPill: {
    padding: 2
  }
});
