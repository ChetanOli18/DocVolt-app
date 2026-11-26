import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertTriangle, AlertCircle, Calendar, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DashboardExpiringDocument } from './sampleData';
import { getExpiryLabel } from '../../features/documents/expiryDate';

export interface ExpiringDocumentCardProps {
  item: DashboardExpiringDocument;
  onPress?: (item: DashboardExpiringDocument) => void;
}

export const ExpiringDocumentCard: React.FC<ExpiringDocumentCardProps> = ({
  item,
  onPress,
}) => {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();

  const isExpired = item.status === 'expired' || item.daysRemaining < 0;
  const statusColor = isExpired ? colors.danger : colors.warning;
  const badgeBg = isExpired ? '#FEF2F2' : '#FFFBEB';
  const badgeTextColor = isExpired ? '#B91C1C' : '#B45309';

  const handlePress = () => {
    if (onPress) {
      onPress(item);
    } else {
      router.push({
        pathname: '/documents/[id]',
        params: { id: item.documentId },
      });
    }
  };

  const remainingText = getExpiryLabel(item.daysRemaining);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: isExpired ? '#FECACA' : '#FDE68A',
          borderRadius: borderRadius.lg,
          padding: spacing.md,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${item.documentName}, ${remainingText}`}
    >
      <View style={styles.leftRow}>
        <View style={[styles.iconContainer, { backgroundColor: badgeBg }]}>
          {isExpired ? (
            <AlertCircle size={20} color={statusColor} strokeWidth={2.2} />
          ) : (
            <AlertTriangle size={20} color={statusColor} strokeWidth={2.2} />
          )}
        </View>

        <View style={styles.infoArea}>
          <Text style={[styles.documentName, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.documentName}
          </Text>

          <View style={styles.dateRow}>
            <Calendar size={11} color={colors.textMuted} />
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>
              {item.expiryDate}
            </Text>
            <Text style={styles.dot}>•</Text>
            <Text style={[styles.categoryText, { color: colors.textMuted }]}>
              {item.category}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightRow}>
        <View style={[styles.remainingBadge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.remainingText, { color: badgeTextColor }]}>
            {remainingText}
          </Text>
        </View>
        <ChevronRight size={16} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
};

export interface ExpiringSoonSectionProps {
  items: DashboardExpiringDocument[];
  expiredItems?: DashboardExpiringDocument[];
  onSeeAllPress?: () => void;
  onItemPress?: (item: DashboardExpiringDocument) => void;
}

export const ExpiringSoonSection: React.FC<ExpiringSoonSectionProps> = ({
  items,
  expiredItems = [],
  onSeeAllPress,
  onItemPress,
}) => {
  const router = useRouter();
  const { colors, spacing } = useTheme();

  const handleSeeAll = () => {
    if (onSeeAllPress) {
      onSeeAllPress();
    } else {
      router.push('/(tabs)/reminders');
    }
  };

  return (
    <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg, marginVertical: spacing.sm }]}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleWithBadge}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Expiring Soon
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleSeeAll}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Manage all reminders"
        >
          <Text style={[styles.seeAllText, { color: colors.secondary }]}>Reminders</Text>
        </TouchableOpacity>
      </View>

      {items.length ? <View style={styles.listContainer}>
        {items.map((item) => <ExpiringDocumentCard key={item.id} item={item} onPress={onItemPress} />)}
      </View> : <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>No documents expire in the next 30 days.</Text>}

      {expiredItems.length > 0 && <View style={styles.expiredSection}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Expired</Text>
        <View style={styles.listContainer}>
          {expiredItems.map((item) => <ExpiringDocumentCard key={item.id} item={item} onPress={onItemPress} />)}
        </View>
      </View>}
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
  emptyMessage: { fontSize: 13, paddingVertical: 14, paddingHorizontal: 4 },
  expiredSection: { marginTop: 18, gap: 10 },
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
    paddingRight: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoArea: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 3,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 11,
  },
  dot: {
    marginHorizontal: 3,
    fontSize: 10,
    color: '#94A3B8',
  },
  categoryText: {
    fontSize: 11,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  remainingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  remainingText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
