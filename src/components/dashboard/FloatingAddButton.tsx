import React from 'react';
import { StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useTheme } from '../../theme';

export interface FloatingAddButtonProps {
  onPress?: () => void;
}

export const FloatingAddButton: React.FC<FloatingAddButtonProps> = ({ onPress }) => {
  const router = useRouter();
  const { colors, borderRadius } = useTheme();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/documents/add');
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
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
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'android' ? 20 : 28,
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
