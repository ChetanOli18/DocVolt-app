import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  FileText,
  Image as ImageIcon,
  Scan,
  FileCode,
  MoreVertical,
  Lock,
} from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DocumentItemModel } from '../../features/documents';

export interface DocumentCardProps {
  document: DocumentItemModel;
  onPress: (doc: DocumentItemModel) => void;
  onActionPress: (doc: DocumentItemModel) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onPress,
  onActionPress,
}) => {
  const { colors, borderRadius } = useTheme();

  const renderIcon = () => {
    switch (document.fileType) {
      case 'image':
        return <ImageIcon size={22} color="#7E22CE" strokeWidth={2} />;
      case 'scan':
        return <Scan size={22} color="#047857" strokeWidth={2} />;
      case 'doc':
        return <FileCode size={22} color="#D97706" strokeWidth={2} />;
      case 'pdf':
      default:
        return <FileText size={22} color="#2563EB" strokeWidth={2} />;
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
      activeOpacity={0.75}
      onPress={() => onPress(document)}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderLight,
          borderRadius: borderRadius.lg,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${document.title}, ${document.category}, ${document.fileSize}`}
    >
      {/* Top Card Row */}
      <View style={styles.topRow}>
        <View style={[styles.iconWrapper, { backgroundColor: typeConfig.bg }]}>
          {renderIcon()}
        </View>

        <View style={styles.topRightActions}>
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
      </View>

      {/* Middle Card Title */}
      <View style={styles.middleArea}>
        <Text
          style={[styles.title, { color: colors.textPrimary }]}
          numberOfLines={2}
        >
          {document.title}
        </Text>
        <Text style={[styles.category, { color: colors.secondary }]}>
          {document.category}
        </Text>
      </View>

      {/* Footer Info */}
      <View style={[styles.footerRow, { borderTopColor: colors.borderLight }]}>
        <View style={styles.footerLeft}>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {document.formattedDate}
          </Text>
          <Text style={[styles.dot, { color: colors.textMuted }]}>•</Text>
          <Text style={[styles.sizeText, { color: colors.textMuted }]}>
            {document.fileSize}
          </Text>
        </View>
        {document.isEncrypted && (
          <Lock size={11} color="#10B981" strokeWidth={2.2} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
    minHeight: 146,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  moreButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleArea: {
    marginBottom: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
    marginBottom: 2,
  },
  category: {
    fontSize: 11,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  dateText: {
    fontSize: 10,
  },
  dot: {
    fontSize: 9,
  },
  sizeText: {
    fontSize: 10,
  },
});
