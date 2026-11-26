import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck, Lock, BellRing } from 'lucide-react-native';
import { ScreenContainer, Button } from '../../src/components/common';
import { useTheme } from '../../src/theme';
import { APP_NAME, APP_TAGLINE } from '../../src/constants';

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, spacing, typography, borderRadius } = useTheme();

  return (
    <ScreenContainer padded>
      <View style={styles.container}>
        <View style={styles.heroSection}>
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.xxl },
            ]}
          >
            <ShieldCheck size={48} color={colors.primary} />
          </View>
          <Text style={[typography.h1, { color: colors.textPrimary, marginTop: spacing.xl, textAlign: 'center' }]}>
            {APP_NAME}
          </Text>
          <Text style={[typography.subtitle, { color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>
            {APP_TAGLINE}
          </Text>
        </View>

        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Lock size={20} color={colors.primary} />
            <Text style={[typography.body, { color: colors.textPrimary, marginLeft: 12 }]}>
              Biometric & PIN security for your vault
            </Text>
          </View>
          <View style={[styles.featureItem, { marginTop: spacing.md }]}>
            <BellRing size={20} color={colors.primary} />
            <Text style={[typography.body, { color: colors.textPrimary, marginLeft: 12 }]}>
              Timely reminders before your documents expire
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title="Get Started"
            onPress={() => router.replace('/(tabs)')}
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
    justifyContent: 'space-between',
    paddingVertical: 24,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 40,
  },
  logoCircle: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuresList: {
    marginVertical: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footer: {
    width: '100%',
  },
});
