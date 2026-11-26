import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import {
  FileText,
  Image as ImageIcon,
  Scan,
  Lock,
  ChevronRight,
  Clock,
} from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DashboardRecentDocument } from './sampleData';

export interface RecentDocumentCardProps {
  document: DashboardRecentDocument;
  onPress?: (document: DashboardRecentDocument) => void;
}

export const RecentDocumentCard: React.FC<RecentDocumentCardProps> = ({
  document,
  onPress,
}) => {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();

  const handlePress = () => {
    if (onPress) {
      onPress(document);
    } else {
      router.push({
        pathname: '/documents/[id]',
        params: { id: document.id },
      });
    }
  };

  const renderTypeBadge = () => {
    let badgeBg = '#EFF6FF';
    let badgeColor = '#2563EB';
    let label = 'PDF';

    if (document.fileType === 'image') {
      badgeBg = '#F3E8FF';
      badgeColor = '#7E22CE';
      label = 'IMG';
    } else if (document.fileType === 'scan') {
      badgeBg = '#ECFDF5';
      badgeColor = '#047857';
      label = 'SCAN';
    }

    return (
      <View style={[styles.typeBadge, { backgroundColor: badgeBg }]}>
        <Text style={[styles.typeBadgeText, { color: badgeColor }]}>{label}</Text>
      </View>
    );
  };

  const renderIcon = () => {
    if (document.fileType === 'image') {
      return <ImageIcon size={20} color="#7E22CE" strokeWidth={2} />;
    }
    if (document.fileType === 'scan') {
      return <Scan size={20} color="#047857" strokeWidth={2} />;
    }
    return <FileText size={20} color="#2563EB" strokeWidth={2} />;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderLight,
          borderRadius: borderRadius.lg,
          padding: spacing.md,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${document.title}, ${document.category}, ${document.dateAdded}`}
    >
      <View style={styles.leftRow}>
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor:
                document.fileType === 'image'
                  ? '#FAF5FF'
                  : document.fileType === 'scan'
                  ? '#F0FDF4'
                  : '#EFF6FF',
            },
          ]}
        >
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
            <Text style={styles.dot}>•</Text>
            <View style={styles.dateContainer}>
              <Clock size={11} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {document.dateAdded}
              </Text>
            </View>
            <Text style={styles.dot}>•</Text>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {document.fileSize}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightRow}>
        {renderTypeBadge()}
        <ChevronRight size={16} color={colors.textMuted} style={styles.chevron} />
      </View>
    </TouchableOpacity>
  );
};

export interface RecentDocumentsSectionProps {
  documents: DashboardRecentDocument[];
  onSeeAllPress?: () => void;
  onDocumentPress?: (doc: DashboardRecentDocument) => void;
}

export const RecentDocumentsSection: React.FC<RecentDocumentsSectionProps> = ({
  documents,
  onSeeAllPress,
  onDocumentPress,
}) => {
  const router = useRouter();
  const { colors, spacing } = useTheme();

  const handleSeeAll = () => {
    if (onSeeAllPress) {
      onSeeAllPress();
    } else {
      router.push('/(tabs)/documents');
    }
  };

  return (
    <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg, marginVertical: spacing.sm }]}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleWithBadge}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Recent Documents
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleSeeAll}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="See all documents"
        >
          <Text style={[styles.seeAllText, { color: colors.secondary }]}>See All</Text>
        </TouchableOpacity>
      </View>

      {documents.length === 0 ? (
        <View style={[styles.emptyContainer, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <FileText size={28} color={colors.textMuted} strokeWidth={1.5} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            No matching documents
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Try clearing your search query or category filter.
          </Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {documents.map((doc) => (
            <RecentDocumentCard
              key={doc.id}
              document={doc}
              onPress={onDocumentPress}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    width: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sampleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sampleBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContainer: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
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
  dot: {
    marginHorizontal: 5,
    fontSize: 10,
    color: '#94A3B8',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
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
    letterSpacing: 0.5,
  },
  chevron: {
    marginLeft: 2,
  },
  emptyContainer: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 2,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
});
