import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Shield,
  KeyRound,
  Database,
  Info,
  ChevronRight,
  Sparkles,
} from 'lucide-react-native';
import { ScreenContainer, AppHeader } from '../../src/components/common';
import { useTheme } from '../../src/theme';
import { APP_NAME, APP_VERSION } from '../../src/constants';

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showChevron?: boolean;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon, title, subtitle, onPress, showChevron = true }) => {
  const { colors, spacing, typography, borderRadius } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.settingRow,
        {
          backgroundColor: colors.surface,
          borderRadius: borderRadius.lg,
          padding: spacing.md,
          marginBottom: spacing.sm,
          borderColor: colors.borderLight,
        },
      ]}
    >
      <View style={[styles.settingIconContainer, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.md }]}>
        {icon}
      </View>
      <View style={styles.settingTextContainer}>
        <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle && (
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>{subtitle}</Text>
        )}
      </View>
      {showChevron && <ChevronRight size={18} color={colors.textMuted} />}
    </TouchableOpacity>
  );
};

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, spacing, typography, scheme, toggle } = useTheme();
  const [isDark, setIsDark] = useState(scheme === 'dark');

  const onToggle = () => {
    toggle();
    setIsDark(prev => !prev);
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Settings" subtitle="Security, preferences, and vault management" />

      <View style={[styles.container, { padding: spacing.lg }]}>
        {/* Security Section */}
        <Text style={[typography.overline, { color: colors.textSecondary, marginBottom: spacing.sm }]}>Security & Privacy</Text>
        <SettingRow icon={<KeyRound size={20} color={colors.primary} />} title="Security & Privacy" subtitle="PIN, biometrics, auto lock, and encryption status" onPress={() => router.push('/security')} />
        <SettingRow icon={<Shield size={20} color={colors.primary} />} title="Local Security Status" subtitle="View runtime verification for file and database encryption" onPress={() => router.push('/security')} />

        {/* Data Management Section */}
        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>Data & Backup</Text>
        <SettingRow icon={<Database size={20} color={colors.primary} />} title="Local Database" subtitle="Check active SQLCipher status in Security & Privacy" onPress={() => router.push('/security')} />
        <SettingRow icon={<Sparkles size={20} color={colors.secondary} />} title="DocVault Premium" subtitle="Cloud backup and enhanced tools" onPress={() => router.push('/premium')} />

        {/* Appearance Section */}
        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>Appearance</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Dark Mode</Text>
          <Switch value={isDark} onValueChange={onToggle} />
        </View>

        {/* About Section */}
        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>About</Text>
        <SettingRow icon={<Info size={20} color={colors.primary} />} title={APP_NAME} subtitle={`Version ${APP_VERSION} (Build 1)`} showChevron={false} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  settingIconContainer: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  settingTextContainer: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  label: { fontSize: 16 },
});
