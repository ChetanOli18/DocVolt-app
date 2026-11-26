import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  FileText,
  Image as ImageIcon,
  Scan,
  FileCode,
  MoreVertical,
  Lock,
  Clock,
} from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DocumentItemModel } from '../../features/documents';

export interface DocumentListItemProps {
  document: DocumentItemModel;
  onPress: (doc: DocumentItemModel) => void;
  onActionPress: (doc: DocumentItemModel) => void;
}

export const DocumentListItem: React.FC<DocumentListItemProps> = ({
  document,
  onPress,
  onActionPress,
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  const renderIcon = () => {
    switch (document.fileType) {
      case 'image':
        return <ImageIcon size={20} color="#7E22CE" strokeWidth={2} />;
      case 'scan':
        return <Scan size={20} color="#047857" strokeWidth={2} />;
      case 'doc':
        return <FileCode size={20} color="#D97706" strokeWidth={2} />;
      case 'pdf':
      default:
        return <FileText size={20} color="#2563EB" strokeWidth={2} />;
    }
  };

  const getTypeStyle = () => {
    switch (document.fileType) {
      case 'image':
        return { bg: '#FAF5FF', text: '#7E22CE', label: 'IMG' };
      case 'scan':
        return { bg: '#F0FDF4', text: '#047857', label: 'SCAN' };
      case 'doc':
        return { bg: '#FFFBEB', text: '#D97706', label: 'DOC' };
      case 'pdf':
      default:
        return { bg: '#EFF6FF', text: '#2563EB', label: 'PDF' };
    }
  };

  const typeConfig = getTypeStyle();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(document)}
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderLight,
          borderRadius: borderRadius.lg,
          padding: spacing.md,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${document.title}, ${document.category}, ${document.formattedDate}`}
    >
      <View style={styles.leftRow}>
        <View style={[styles.iconWrapper, { backgroundColor: typeConfig.bg }]}>
          {renderIcon()}
        </View>

        <View style={styles.infoArea}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.title, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {document.title}
            </Text>
            {document.isEncrypted && (
              <Lock size={12} color="#10B981" strokeWidth={2.2} style={styles.lockIcon} />
            )}
          </View>

          <View style={styles.metaRow}>
            <Text style={[styles.categoryText, { color: colors.secondary }]}>
              {document.category}
            </Text>
            <Text style={[styles.dot, { color: colors.textMuted }]}>•</Text>
            <View style={styles.dateGroup}>
              <Clock size={11} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {document.formattedDate}
              </Text>
            </View>
            <Text style={[styles.dot, { color: colors.textMuted }]}>•</Text>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {document.fileSize}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightRow}>
        <View style={[styles.typeBadge, { backgroundColor: typeConfig.bg }]}>
          <Text style={[styles.typeBadgeText, { color: typeConfig.text }]}>
            {typeConfig.label}
          </Text>
        </View>

        <TouchableOpacity
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={() => onActionPress(document)}
          style={styles.moreButton}
          accessibilityLabel={`Actions for ${document.title}`}
        >
          <MoreVertical size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 8,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoArea: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  lockIcon: {
    flexShrink: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    marginHorizontal: 5,
    fontSize: 10,
  },
  metaText: {
    fontSize: 11,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  moreButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
