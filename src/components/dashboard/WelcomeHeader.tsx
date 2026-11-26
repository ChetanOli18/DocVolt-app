import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Settings, Shield } from 'lucide-react-native';
import { useTheme } from '../../theme';

export interface WelcomeHeaderProps {
  onProfilePress?: () => void;
}

export const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ onProfilePress }) => {
  const router = useRouter();
  const { colors, spacing, typography, borderRadius } = useTheme();

  const greeting = useMemo(() => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) return 'Good Morning';
    if (currentHour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const handlePressSettings = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      router.push('/(tabs)/settings');
    }
  };

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.lg, paddingTop: spacing.md }]}>
      <View style={styles.topRow}>
        <View style={styles.titleArea}>
          <View style={styles.greetingBadge}>
            <Shield size={12} color={colors.secondary} strokeWidth={2.5} />
            <Text style={[styles.greetingText, { color: colors.secondary }]}>
              {greeting}
            </Text>
          </View>
          <Text style={[typography.h1, styles.mainTitle, { color: colors.textPrimary }]}>
            Your Documents
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
            Everything important, in one secure place.
          </Text>
        </View>

        <TouchableOpacity
          onPress={handlePressSettings}
          activeOpacity={0.7}
          style={[
            styles.profileButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderLight,
              borderRadius: borderRadius.round,
            },
          ]}
          accessibilityLabel="Open settings and profile"
          accessibilityRole="button"
        >
          <Settings size={20} color={colors.textPrimary} strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleArea: {
    flex: 1,
    paddingRight: 12,
  },
  greetingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  greetingText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  profileButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
});
