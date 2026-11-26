import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Sparkles, CheckCircle2, Shield, Cloud } from 'lucide-react-native';
import { ScreenContainer, AppHeader, Button } from '../../src/components/common';
import { useTheme } from '../../src/theme';

export default function PremiumScreen() {
  const { colors, spacing, typography, borderRadius, elevation } = useTheme();

  return (
    <ScreenContainer scrollable>
      <AppHeader title="DocVault Premium" showBack />

      <View style={[styles.container, { padding: spacing.lg }]}>
        <View
          style={[
            styles.banner,
            {
              backgroundColor: colors.surface,
              borderRadius: borderRadius.xl,
              borderColor: colors.borderLight,
              padding: spacing.xl,
              ...elevation.sm,
            },
          ]}
        >
          <View
            style={[
              styles.sparkleIcon,
              { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg },
            ]}
          >
            <Sparkles size={32} color={colors.secondary} />
          </View>
          <Text style={[typography.h2, { color: colors.textPrimary, marginTop: spacing.md }]}>
            Elevate Your Vault
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>
            Unlock automated encrypted backups, unlimited files, and advanced categorization.
          </Text>

          <View style={[styles.perksList, { marginTop: spacing.lg }]}>
            <View style={styles.perkItem}>
              <CheckCircle2 size={18} color={colors.success} />
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, marginLeft: 10 }]}>
                End-to-End Encrypted Cloud Backup
              </Text>
            </View>
            <View style={[styles.perkItem, { marginTop: spacing.md }]}>
              <Shield size={18} color={colors.success} />
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, marginLeft: 10 }]}>
                Unlimited Document Storage
              </Text>
            </View>
            <View style={[styles.perkItem, { marginTop: spacing.md }]}>
              <Cloud size={18} color={colors.success} />
              <Text style={[typography.bodyMedium, { color: colors.textPrimary, marginLeft: 10 }]}>
                Cross-device Secure Sync
              </Text>
            </View>
          </View>
        </View>

        <View style={{ marginTop: spacing.xxl }}>
          <Button
            title="Upgrade to Premium"
            onPress={() => {}}
            variant="secondary"
            size="large"
            fullWidth
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  banner: {
    borderWidth: 1,
  },
  sparkleIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perksList: {
    width: '100%',
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
