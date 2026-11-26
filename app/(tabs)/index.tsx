import React, { useState, useMemo, useCallback, useSyncExternalStore } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/common';
import {
  WelcomeHeader,
  SearchBar,
  StorageOverviewCard,
  QuickActions,
  CategorySection,
  RecentDocumentsSection,
  ExpiringSoonSection,
  FloatingAddButton,
  SAMPLE_CATEGORIES,
  DashboardRecentDocument,
  DashboardExpiringDocument,
} from '../../src/components/dashboard';
import { documentRepository } from '../../src/features/documents';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/features/auth/AuthProvider';
import { getAvailableDiskSpaceBytes } from '../../src/services/storage';
import { formatDateOnly, getDaysUntilExpiry, getExpiryGroup } from '../../src/features/documents/expiryDate';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { sqlCipherVerified } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const documents = useSyncExternalStore(documentRepository.subscribe, documentRepository.getAll, documentRepository.getAll);
  useFocusEffect(useCallback(() => {
    void documentRepository.loadAll().catch(() => undefined);
  }, []));
  const dashboardDocuments = useMemo<DashboardRecentDocument[]>(() => documents.map((doc) => ({
    id: doc.id,
    title: doc.title,
    category: doc.category,
    fileType: doc.fileType === 'doc' ? 'pdf' : doc.fileType,
    fileSize: doc.fileSize,
    dateAdded: doc.formattedDate,
    isEncrypted: doc.isEncrypted,
  })), [documents]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void documentRepository.loadAll().catch(() => undefined).finally(() => setRefreshing(false));
  }, []);

  // Filter recent documents by search query and category selection
  const filteredDocuments = useMemo(() => {
    return dashboardDocuments.filter((doc) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.fileType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !selectedCategoryId ||
        doc.category.toLowerCase() === selectedCategoryId.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [dashboardDocuments, searchQuery, selectedCategoryId]);

  const storageUsedMB = Number((documents.reduce((sum, doc) => sum + doc.fileSizeBytes, 0) / (1024 * 1024)).toFixed(1));
  const availableBytes = getAvailableDiskSpaceBytes();
  const storageQuotaMB = Number((storageUsedMB + Math.max(0, availableBytes) / (1024 * 1024)).toFixed(1));
  const today = new Date();
  const expiringDocuments: DashboardExpiringDocument[] = [];
  const expiredDocuments: DashboardExpiringDocument[] = [];
  documents.forEach((doc) => {
    const expiryDate = doc.expiryDate;
    if (!expiryDate) return;
    const group = getExpiryGroup(expiryDate, today);
    if (!group || group === 'later') return;
    const daysRemaining = getDaysUntilExpiry(expiryDate, today);
    if (daysRemaining === null) return;
    const item: DashboardExpiringDocument = { id: doc.id, documentId: doc.id, documentName: doc.title, category: doc.category,
      expiryDate: formatDateOnly(expiryDate), daysRemaining,
      status: daysRemaining < 0 ? 'expired' : 'warning' };
    if (group === 'expired') expiredDocuments.push(item);
    else expiringDocuments.push(item);
  });
  expiringDocuments.sort((a, b) => a.daysRemaining - b.daysRemaining);
  expiredDocuments.sort((a, b) => b.daysRemaining - a.daysRemaining);

  const handleDocumentPress = useCallback(
    (doc: DashboardRecentDocument) => {
      router.push({
        pathname: '/documents/[id]',
        params: { id: doc.id },
      });
    },
    [router]
  );

  return (
    <View style={styles.root}>
      <ScreenContainer
        scrollable
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary, colors.secondary]}
          />
        }
      >
        {/* A. Welcome Header */}
        <WelcomeHeader onProfilePress={() => router.push('/(tabs)/settings')} />

        {/* B. Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />

        {/* C. Storage Overview Card */}
        <StorageOverviewCard overview={{ totalDocuments: documents.length, storageUsedMB, storageQuotaMB, isMockData: false, securityLabel: sqlCipherVerified ? 'DB verified; files unchecked' : 'Encryption unverified' }} />

        {/* D. Quick Actions */}
        <QuickActions />

        {/* E. Document Categories */}
        <CategorySection
          categories={SAMPLE_CATEGORIES.map((category) => ({ ...category, count: documents.filter((doc) => doc.category.toLowerCase() === category.name.toLowerCase()).length }))}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
          onSeeAllPress={() => router.push('/(tabs)/documents')}
        />

        {/* F. Recent Documents */}
        <RecentDocumentsSection
          documents={filteredDocuments}
          onSeeAllPress={() => router.push('/(tabs)/documents')}
          onDocumentPress={handleDocumentPress}
        />

        {/* G. Expiring Soon */}
        <ExpiringSoonSection
          items={expiringDocuments}
          expiredItems={expiredDocuments}
          onSeeAllPress={() => router.push('/(tabs)/reminders')}
        />

        {/* Bottom spacing to ensure FAB and bottom tab bar don't clip content */}
        <View style={styles.bottomSpacer} />
      </ScreenContainer>

      {/* I. Floating Action Button */}
      <FloatingAddButton onPress={() => router.push('/documents/add')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  bottomSpacer: {
    height: 72,
  },
});
