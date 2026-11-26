import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Files, SearchX, FilterX, Plus } from 'lucide-react-native';
import { Button } from '../common';
import { useTheme } from '../../theme';

export interface DocumentEmptyStateProps {
  type: 'no-documents' | 'no-search-results' | 'no-category-results';
  searchQuery?: string;
  categoryName?: string;
  onAddDocument: () => void;
  onClearFilters?: () => void;
}

export const DocumentEmptyState: React.FC<DocumentEmptyStateProps> = ({
  type,
  searchQuery,
  categoryName,
  onAddDocument,
  onClearFilters,
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  const renderContent = () => {
    switch (type) {
      case 'no-search-results':
        return {
          icon: <SearchX size={44} color={colors.textMuted} strokeWidth={1.5} />,
          title: 'No Matching Documents',
          description: `No documents found matching "${searchQuery}". Check the spelling or try searching for another term.`,
          actionTitle: 'Clear Search',
          onAction: onClearFilters,
          secondaryActionTitle: 'Add Document',
          onSecondaryAction: onAddDocument,
        };
      case 'no-category-results':
        return {
          icon: <FilterX size={44} color={colors.textMuted} strokeWidth={1.5} />,
          title: `No ${categoryName} Documents`,
          description: `You haven't added any documents to the ${categoryName} category yet.`,
          actionTitle: 'Add Document',
          onAction: onAddDocument,
          secondaryActionTitle: onClearFilters ? 'View All Categories' : undefined,
          onSecondaryAction: onClearFilters,
        };
      case 'no-documents':
      default:
        return {
          icon: <Files size={44} color={colors.primary} strokeWidth={1.5} />,
          title: 'No Documents in Vault',
          description: 'Keep your IDs, certificates, policies, and receipts secure and accessible offline.',
          actionTitle: 'Add Your First Document',
          onAction: onAddDocument,
          secondaryActionTitle: undefined,
          onSecondaryAction: undefined,
        };
    }
  };

  const content = renderContent();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderLight,
          borderRadius: borderRadius.xl,
          padding: spacing.xl,
        },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.round },
        ]}
      >
        {content.icon}
      </View>

      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {content.title}
      </Text>

      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {content.description}
      </Text>

      <View style={styles.buttonStack}>
        {content.onAction && (
          <Button
            title={content.actionTitle}
            variant="primary"
            size="medium"
            leftIcon={<Plus size={16} color="#FFFFFF" />}
            onPress={content.onAction}
            style={styles.primaryButton}
          />
        )}

        {content.onSecondaryAction && content.secondaryActionTitle && (
          <Button
            title={content.secondaryActionTitle}
            variant="ghost"
            size="small"
            onPress={content.onSecondaryAction}
            style={styles.secondaryButton}
            textStyle={{ color: colors.secondary }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 24,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: 280,
  },
  buttonStack: {
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  primaryButton: {
    alignSelf: 'center',
  },
  secondaryButton: {
    alignSelf: 'center',
  },
});
