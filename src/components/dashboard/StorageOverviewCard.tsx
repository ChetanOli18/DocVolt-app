import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck, HardDrive, FileText, Lock } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DashboardStorageOverview } from './sampleData';

export interface StorageOverviewCardProps {
  overview: DashboardStorageOverview;
}

export const StorageOverviewCard: React.FC<StorageOverviewCardProps> = ({ overview }) => {
  const { colors, spacing, borderRadius } = useTheme();

  const progressPercent = overview.storageQuotaMB > 0
    ? Math.min(100, Math.round((overview.storageUsedMB / overview.storageQuotaMB) * 100))
    : 0;
  const fillWidthPercent = overview.storageUsedMB > 0 ? Math.max(2, progressPercent) : 0;

  return (
    <View style={[styles.wrapper, { paddingHorizontal: spacing.lg, marginVertical: spacing.sm }]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: '#173B67',
            borderRadius: borderRadius.xl,
            padding: spacing.lg,
          },
        ]}
      >
        {/* Top Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.vaultBadge}>
            <ShieldCheck size={14} color="#93C5FD" strokeWidth={2.5} />
            <Text style={styles.vaultBadgeText}>LOCAL STORAGE</Text>
          </View>
          {overview.isMockData && (
            <View style={styles.sampleBadge}>
              <Text style={styles.sampleBadgeText}>Sample Data</Text>
            </View>
          )}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <FileText size={18} color="#93C5FD" />
            </View>
            <View>
              <Text style={styles.statNumber}>{overview.totalDocuments}</Text>
              <Text style={styles.statLabel}>Total Documents</Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <HardDrive size={18} color="#93C5FD" />
            </View>
            <View>
              <Text style={styles.statNumber}>{overview.storageUsedMB} MB</Text>
              <Text style={styles.statLabel}>of {overview.storageQuotaMB} MB Used</Text>
            </View>
          </View>
        </View>

        {/* Clean Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: `${fillWidthPercent}%` }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressPercentText}>{progressPercent}% utilized</Text>
            <Text style={styles.progressRemainingText}>
              {(overview.storageQuotaMB - overview.storageUsedMB).toFixed(1)} MB available
            </Text>
          </View>
        </View>

        {/* Security Indicator Footer */}
        <View style={styles.footerRow}>
          <View style={styles.securityIndicator}>
            <Lock size={12} color="#6EE7B7" strokeWidth={2} />
            <Text style={styles.securityText}>{overview.securityLabel}</Text>
          </View>
          <Text style={styles.offlineText}>• Offline Vault</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  card: {
    shadowColor: '#173B67',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vaultBadgeText: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  sampleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sampleBadgeText: {
    color: '#E0E7FF',
    fontSize: 10,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  statIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginHorizontal: 12,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  statLabel: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 1,
  },
  progressSection: {
    marginBottom: 14,
  },
  progressBackground: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 3,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  progressPercentText: {
    fontSize: 11,
    color: '#93C5FD',
    fontWeight: '500',
  },
  progressRemainingText: {
    fontSize: 11,
    color: '#CBD5E1',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    gap: 8,
  },
  securityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  securityText: {
    fontSize: 11,
    color: '#6EE7B7',
    fontWeight: '600',
  },
  offlineText: {
    fontSize: 11,
    color: '#CBD5E1',
  },
});
