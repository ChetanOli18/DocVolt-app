import React, { useState, useMemo, useCallback, useSyncExternalStore } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Shield, Sparkles } from 'lucide-react-native';
import { ScreenContainer } from '../../src/components/common';
import {
  DocumentSearchBar,
  CategoryFilter, 
  SortSelector,
  ViewToggle,
  DocumentCard,
  DocumentListItem,
  DocumentActionMenu,
  DocumentEmptyState,
} from '../../src/components/documents';
import {
  DocumentItemModel,
  DocumentCategoryType,
  DocumentSortOption,
  DocumentViewMode,
  documentRepository,
} from '../../src/features/documents';
import { useTheme } from '../../src/theme';

export default function DocumentsScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();

  const documents = useSyncExternalStore(
    documentRepository.subscribe,
    documentRepository.getAll,
    documentRepository.getAll
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategoryType>('all');
  const [selectedSort, setSelectedSort] = useState<DocumentSortOption>('newest');
  const [viewMode, setViewMode] = useState<DocumentViewMode>('grid');
  const [refreshing, setRefreshing] = useState(false);

  // Action Menu State
  const [activeMenuDoc, setActiveMenuDoc] = useState<DocumentItemModel | null>(null);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void documentRepository.loadAll().finally(() => setRefreshing(false));
  }, []);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: documents.length,
      Identity: 0,
      Education: 0,
      Finance: 0,
      Insurance: 0,
      Personal: 0,
      Others: 0,
    };
    documents.forEach((d) => {
      if (counts[d.category] !== undefined) {
        counts[d.category] += 1;
      }
    });
    return counts;
  }, [documents]);

  // Filtered & Sorted documents
  const filteredAndSortedDocuments = useMemo(() => {
    let result = documents;

    // 1. Category Filter
    if (selectedCategory !== 'all') {
      result = result.filter(
        (doc) => doc.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // 2. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (doc) =>
          doc.title.toLowerCase().includes(q) ||
          doc.category.toLowerCase().includes(q) ||
          doc.fileName.toLowerCase().includes(q) ||
          (doc.notes && doc.notes.toLowerCase().includes(q))
      );
    }

    // 3. Sorting
    return [...result].sort((a, b) => {
      switch (selectedSort) {
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'name-asc':
          return a.title.localeCompare(b.title);
        case 'name-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });
  }, [documents, selectedCategory, searchQuery, selectedSort]);

  // Actions
  const handleOpenActionMenu = (doc: DocumentItemModel) => {
    setActiveMenuDoc(doc);
    setIsMenuVisible(true);
  };

  const handleCloseActionMenu = () => {
    setIsMenuVisible(false);
    setActiveMenuDoc(null);
  };

  const handleViewDetails = (doc: DocumentItemModel) => {
    router.push({
      pathname: '/documents/[id]',
      params: { id: doc.id },
    });
  };

  const handleRenameDocument = (doc: DocumentItemModel, newTitle: string) => {
    void documentRepository.rename(doc.id, newTitle).catch(() => Alert.alert('Rename failed', 'The document title could not be saved.'));
  };

  const handleChangeCategory = (doc: DocumentItemModel, category: DocumentItemModel['category']) => {
    void documentRepository.changeCategory(doc.id, category).catch(() => Alert.alert('Category update failed', 'The document category could not be saved.'));
  };

  const handleDeleteDocument = (doc: DocumentItemModel) => {
    void documentRepository.remove(doc.id).catch((error: unknown) => Alert.alert('Delete incomplete', error instanceof Error ? error.message : 'The document could not be deleted.'));
  };

  const handleAddDocument = () => {
    router.push('/documents/add');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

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
        {/* A. Header */}
        <View style={[styles.headerContainer, { paddingHorizontal: spacing.lg, paddingTop: spacing.md }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerTextContainer}>
              <View style={styles.vaultBadge}>
                <Shield size={12} color={colors.secondary} strokeWidth={2.5} />
                <Text style={[styles.vaultBadgeText, { color: colors.secondary }]}>
                  PRIVATE LOCAL VAULT
                </Text>
              </View>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
                My Documents
              </Text>
              <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                Manage all your important files.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleAddDocument}
              style={[
                styles.addHeaderButton,
                {
                  backgroundColor: colors.primary,
                  borderRadius: borderRadius.round,
                },
              ]}
              accessibilityLabel="Add new document"
              accessibilityRole="button"
            >
              <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

            {/* Sub-header document count */}
          <View style={styles.headerMetaRow}>
            <View style={[styles.countBadge, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.countBadgeText, { color: colors.textPrimary }]}>
                {documents.length} {documents.length === 1 ? 'document' : 'documents'}
              </Text>
            </View>
            <View style={[styles.sampleDataBadge, { backgroundColor: '#EFF6FF' }]}>
              <Sparkles size={11} color="#2563EB" />
              <Text style={styles.sampleDataBadgeText}>On this device</Text>
            </View>
          </View>
        </View>

        {/* B. Search Bar */}
        <DocumentSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />

        {/* C. Category Filter */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          categoryCounts={categoryCounts}
        />

        {/* D & E. Controls Bar (Sorting & View Mode Toggle) */}
        <View style={[styles.controlsRow, { paddingHorizontal: spacing.lg }]}>
          <SortSelector
            selectedSort={selectedSort}
            onSelectSort={setSelectedSort}
          />
          <ViewToggle
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
          />
        </View>

        {/* Document Grid / List Content or Empty State */}
        {filteredAndSortedDocuments.length === 0 ? (
          <DocumentEmptyState
            type={
              searchQuery.trim() !== ''
                ? 'no-search-results'
                : selectedCategory !== 'all'
                ? 'no-category-results'
                : 'no-documents'
            }
            searchQuery={searchQuery}
            categoryName={selectedCategory !== 'all' ? selectedCategory : undefined}
            onAddDocument={handleAddDocument}
            onClearFilters={handleResetFilters}
          />
        ) : viewMode === 'grid' ? (
          /* Grid View Layout (2 columns) */
          <View style={[styles.gridContainer, { paddingHorizontal: spacing.lg }]}>
            {filteredAndSortedDocuments.map((doc) => (
              <View key={doc.id} style={styles.gridItem}>
                <DocumentCard
                  document={doc}
                  onPress={handleViewDetails}
                  onActionPress={handleOpenActionMenu}
                />
              </View>
            ))}
          </View>
        ) : (
          /* List View Layout (Compact horizontal rows) */
          <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
            {filteredAndSortedDocuments.map((doc) => (
              <DocumentListItem
                key={doc.id}
                document={doc}
                onPress={handleViewDetails}
                onActionPress={handleOpenActionMenu}
              />
            ))}
          </View>
        )}

        {/* Bottom spacer for tab bar */}
        <View style={styles.bottomSpacer} />
      </ScreenContainer>

      {/* Floating Action Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleAddDocument}
        style={[
          styles.fab,
          {
            backgroundColor: colors.secondary,
            borderRadius: borderRadius.round,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Add new document"
      >
        <Plus size={26} color="#FFFFFF" strokeWidth={2.6} />
      </TouchableOpacity>

      {/* Action Menu (View Details, Rename, Delete confirmation) */}
      <DocumentActionMenu
        document={activeMenuDoc}
        visible={isMenuVisible}
        onClose={handleCloseActionMenu}
        onViewDetails={handleViewDetails}
        onRename={handleRenameDocument}
        onChangeCategory={handleChangeCategory}
        onDelete={handleDeleteDocument}
      />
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
  headerContainer: {
    paddingBottom: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 12,
  },
  vaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  vaultBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  addHeaderButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#173B67',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sampleDataBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sampleDataBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.3,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '48%',
    flexGrow: 1,
  },
  listContainer: {
    width: '100%',
  },
  bottomSpacer: {
    height: 80,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#173B67',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 99,
  },
});
