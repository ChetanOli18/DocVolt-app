import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { LayoutGrid, List } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DocumentViewMode } from '../../features/documents';

export interface ViewToggleProps {
  viewMode: DocumentViewMode;
  onChangeViewMode: (mode: DocumentViewMode) => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ viewMode, onChangeViewMode }) => {
  const { colors, borderRadius } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceVariant,
          borderRadius: borderRadius.md,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onChangeViewMode('grid')}
        style={[
          styles.toggleButton,
          {
            backgroundColor: viewMode === 'grid' ? colors.surface : 'transparent',
            borderRadius: borderRadius.sm,
            shadowColor: '#172033',
            shadowOpacity: viewMode === 'grid' ? 0.08 : 0,
            shadowRadius: 2,
            elevation: viewMode === 'grid' ? 1 : 0,
          },
        ]}
        accessibilityLabel="Switch to Grid View"
        accessibilityRole="button"
      >
        <LayoutGrid
          size={16}
          color={viewMode === 'grid' ? colors.primary : colors.textMuted}
          strokeWidth={viewMode === 'grid' ? 2.4 : 2}
        />
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onChangeViewMode('list')}
        style={[
          styles.toggleButton,
          {
            backgroundColor: viewMode === 'list' ? colors.surface : 'transparent',
            borderRadius: borderRadius.sm,
            shadowColor: '#172033',
            shadowOpacity: viewMode === 'list' ? 0.08 : 0,
            shadowRadius: 2,
            elevation: viewMode === 'list' ? 1 : 0,
          },
        ]}
        accessibilityLabel="Switch to List View"
        accessibilityRole="button"
      >
        <List
          size={16}
          color={viewMode === 'list' ? colors.primary : colors.textMuted}
          strokeWidth={viewMode === 'list' ? 2.4 : 2}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 3,
    alignItems: 'center',
  },
  toggleButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
