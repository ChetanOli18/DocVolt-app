import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import {
  UserCheck,
  GraduationCap,
  Landmark,
  ShieldCheck,
  FileText,
  Folder,
} from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DashboardCategory, SAMPLE_CATEGORIES } from './sampleData';

export interface CategoryCardProps {
  category: DashboardCategory;
  isSelected?: boolean;
  onPress: (category: DashboardCategory) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  isSelected = false,
  onPress,
}) => {
  const { colors, borderRadius } = useTheme();

  const renderIcon = () => {
    const size = 20;
    const strokeWidth = 2.2;

    switch (category.iconName) {
      case 'identity':
        return <UserCheck size={size} color={category.color} strokeWidth={strokeWidth} />;
      case 'education':
        return <GraduationCap size={size} color={category.color} strokeWidth={strokeWidth} />;
      case 'finance':
        return <Landmark size={size} color={category.color} strokeWidth={strokeWidth} />;
      case 'insurance':
        return <ShieldCheck size={size} color={category.color} strokeWidth={strokeWidth} />;
      case 'personal':
        return <FileText size={size} color={category.color} strokeWidth={strokeWidth} />;
      case 'others':
      default:
        return <Folder size={size} color={category.color} strokeWidth={strokeWidth} />;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress(category)}
      style={[
        styles.card,
        {
          backgroundColor: isSelected ? colors.primary : colors.surface,
          borderColor: isSelected ? colors.primary : colors.borderLight,
          borderRadius: borderRadius.lg,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${category.name} category, ${category.count} documents`}
    >
      <View
        style={[
          styles.iconBubble,
          {
            backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : category.bgColor,
          },
        ]}
      >
        {renderIcon()}
      </View>
      <Text
        style={[
          styles.categoryName,
          { color: isSelected ? '#FFFFFF' : colors.textPrimary },
        ]}
        numberOfLines={1}
      >
        {category.name}
      </Text>
      <Text
        style={[
          styles.documentCount,
          { color: isSelected ? '#CBD5E1' : colors.textSecondary },
        ]}
      >
        {category.count} {category.count === 1 ? 'doc' : 'docs'}
      </Text>
    </TouchableOpacity>
  );
};

export interface CategorySectionProps {
  categories?: DashboardCategory[];
  selectedCategoryId?: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onSeeAllPress?: () => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  categories = SAMPLE_CATEGORIES,
  selectedCategoryId,
  onSelectCategory,
  onSeeAllPress,
}) => {
  const { colors, spacing } = useTheme();

  return (
    <View style={[styles.sectionContainer, { marginVertical: spacing.sm }]}>
      <View style={[styles.sectionHeader, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Categories</Text>
        {selectedCategoryId && (
          <TouchableOpacity
            onPress={() => onSelectCategory(null)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.clearFilterText, { color: colors.secondary }]}>Clear Filter</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.lg }]}
      >
        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          return (
            <CategoryCard
              key={category.id}
              category={category}
              isSelected={isSelected}
              onPress={(cat) => {
                if (selectedCategoryId === cat.id) {
                  onSelectCategory(null);
                } else {
                  onSelectCategory(cat.id);
                }
              }}
            />
          );
        })}
      </ScrollView>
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
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContent: {
    paddingRight: 16,
    gap: 10,
  },
  card: {
    width: 100,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
    textAlign: 'center',
  },
  documentCount: {
    fontSize: 11,
    textAlign: 'center',
  },
});
