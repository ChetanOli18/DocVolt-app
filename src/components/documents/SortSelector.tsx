import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { ArrowUpDown, Check, X } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DocumentSortOption, SORT_OPTIONS } from '../../features/documents';

export interface SortSelectorProps {
  selectedSort: DocumentSortOption;
  onSelectSort: (sort: DocumentSortOption) => void;
}

export const SortSelector: React.FC<SortSelectorProps> = ({
  selectedSort,
  onSelectSort,
}) => {
  const { colors, borderRadius } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === selectedSort)?.label || 'Sort';

  const handleSelect = (sortId: DocumentSortOption) => {
    onSelectSort(sortId);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setModalVisible(true)}
        style={[
          styles.sortButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderLight,
            borderRadius: borderRadius.md,
          },
        ]}
        accessibilityLabel={`Sort documents, current sort is ${currentSortLabel}`}
        accessibilityRole="button"
      >
        <ArrowUpDown size={14} color={colors.textSecondary} strokeWidth={2.2} />
        <Text style={[styles.sortButtonText, { color: colors.textPrimary }]}>
          {currentSortLabel}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: colors.backdrop }]}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modalContent,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: borderRadius.xl,
                    borderColor: colors.borderLight,
                  },
                ]}
              >
                <View style={styles.modalHeader}>
                  <View style={styles.headerTitleRow}>
                    <ArrowUpDown size={18} color={colors.primary} />
                    <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                      Sort Documents By
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setModalVisible(false)}
                    style={[styles.closeButton, { backgroundColor: colors.surfaceVariant }]}
                    accessibilityLabel="Close sort options"
                  >
                    <X size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.optionsList}>
                  {SORT_OPTIONS.map((option) => {
                    const isSelected = selectedSort === option.id;
                    return (
                      <TouchableOpacity
                        key={option.id}
                        activeOpacity={0.7}
                        onPress={() => handleSelect(option.id)}
                        style={[
                          styles.optionRow,
                          {
                            backgroundColor: isSelected
                              ? colors.surfaceVariant
                              : 'transparent',
                            borderRadius: borderRadius.md,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionLabel,
                            {
                              color: isSelected ? colors.primary : colors.textPrimary,
                              fontWeight: isSelected ? '700' : '500',
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                        {isSelected && (
                          <Check size={18} color={colors.primary} strokeWidth={2.5} />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  optionLabel: {
    fontSize: 14,
  },
});
