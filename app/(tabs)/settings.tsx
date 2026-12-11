import React, { useCallback, useState } from 'react';
import { Alert, Modal, Switch, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Directory, File, Paths } from 'expo-file-system';
import {
  KeyRound,
  Info,
  ChevronRight,
  Sparkles,
  Moon,
  Trash2,
  FolderX,
} from 'lucide-react-native';
import { ScreenContainer, AppHeader, Button } from '../../src/components/common';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/features/auth/AuthProvider';
import { formatFileSize } from '../../src/services/storage';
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
  const auth = useAuth();
  const { colors, spacing, typography, borderRadius, scheme, toggle } = useTheme();
  const [cacheInfo, setCacheInfo] = useState({ count: 0, bytes: 0 });
  const [wipeModalVisible, setWipeModalVisible] = useState(false);
  const [wipeInput, setWipeInput] = useState('');
  const [wipeError, setWipeError] = useState('');
  const [wiping, setWiping] = useState(false);

  const refreshCacheInfo = useCallback(() => {
    try {
      const dir = new Directory(Paths.cache, 'docvault_preview');
      if (!dir.exists) {
        setCacheInfo({ count: 0, bytes: 0 });
        return;
      }
      const entries = dir.list().filter((entry): entry is File => entry instanceof File);
      const bytes = entries.reduce((sum, file) => sum + (file.size ?? 0), 0);
      setCacheInfo({ count: entries.length, bytes });
    } catch {
      setCacheInfo({ count: 0, bytes: 0 });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshCacheInfo();
    }, [refreshCacheInfo]),
  );

  const clearPreviewCache = () => {
    try {
      const dir = new Directory(Paths.cache, 'docvault_preview');
      if (dir.exists) dir.delete();
      refreshCacheInfo();
      Alert.alert('Cache cleared', 'Temporary decrypted PDF previews have been removed.');
    } catch {
      Alert.alert('Could not clear cache', 'Please try again.');
    }
  };

  const openWipeModal = () => {
    setWipeInput('');
    setWipeError('');
    setWipeModalVisible(true);
  };

  const confirmWipe = async () => {
    setWipeError('');
    if (!auth.pinEnabled && wipeInput.trim().toUpperCase() !== 'DELETE') {
      setWipeError('Type DELETE to confirm.');
      return;
    }
    setWiping(true);
    try {
      await auth.wipeVault(auth.pinEnabled ? wipeInput : undefined);
      setWipeModalVisible(false);
      setWipeInput('');
      Alert.alert('Vault wiped', 'All documents, database records, and encryption keys have been deleted.');
    } catch (cause) {
      setWipeError(cause instanceof Error ? cause.message : 'Vault could not be wiped.');
    } finally {
      setWiping(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Settings" subtitle="Security, preferences, and vault management" />

      <View style={[styles.container, { padding: spacing.lg }]}>
        <Text style={[typography.overline, { color: colors.textSecondary, marginBottom: spacing.sm }]}>Security & Privacy</Text>
        <SettingRow
          icon={<KeyRound size={20} color={colors.primary} />}
          title="Security & Privacy"
          subtitle="PIN, biometrics, auto lock, and encryption status"
          onPress={() => router.push('/security')}
        />

        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>Data & Storage</Text>
        <SettingRow
          icon={<FolderX size={20} color={colors.primary} />}
          title="Clear Preview Cache"
          subtitle={cacheInfo.count === 0 ? 'No temporary preview files cached' : `${cacheInfo.count} file(s) · ${formatFileSize(cacheInfo.bytes)}`}
          onPress={clearPreviewCache}
          showChevron={false}
        />
        <SettingRow
          icon={<Sparkles size={20} color={colors.secondary} />}
          title="DocVault Premium"
          subtitle="Cloud backup and enhanced tools"
          onPress={() => router.push('/premium')}
        />

        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>Appearance</Text>
        <View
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
            <Moon size={20} color={colors.primary} />
          </View>
          <View style={styles.settingTextContainer}>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Dark Mode</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
              {scheme === 'dark' ? 'Dark theme active' : 'Light theme active'}
            </Text>
          </View>
          <Switch value={scheme === 'dark'} onValueChange={toggle} />
        </View>

        <Text style={[typography.overline, { color: colors.danger, marginTop: spacing.md, marginBottom: spacing.sm }]}>Danger Zone</Text>
        <SettingRow
          icon={<Trash2 size={20} color={colors.danger} />}
          title="Delete All Vault Data"
          subtitle="Permanently erase all documents, database, and encryption keys"
          onPress={openWipeModal}
        />

        <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>About</Text>
        <SettingRow icon={<Info size={20} color={colors.primary} />} title={APP_NAME} subtitle={`Version ${APP_VERSION} (Build 1)`} showChevron={false} />
      </View>

      <Modal visible={wipeModalVisible} transparent animationType="fade" onRequestClose={() => { if (!wiping) setWipeModalVisible(false); }}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, padding: spacing.lg }]}>
            <Text style={[typography.h3, { color: colors.danger }]}>Delete All Vault Data?</Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              {auth.pinEnabled
                ? 'This permanently deletes all encrypted documents, your database, and PIN/biometric keys. Enter your current 6-digit PIN to continue.'
                : 'This permanently deletes all encrypted documents, your database, and encryption keys. Type DELETE to confirm.'}
            </Text>
            <TextInput
              value={wipeInput}
              onChangeText={(text) => setWipeInput(auth.pinEnabled ? text.replace(/\D/g, '').slice(0, 6) : text)}
              placeholder={auth.pinEnabled ? 'Enter 6-digit PIN' : 'Type DELETE'}
              placeholderTextColor={colors.textMuted}
              secureTextEntry={auth.pinEnabled}
              keyboardType={auth.pinEnabled ? 'number-pad' : 'default'}
              maxLength={auth.pinEnabled ? 6 : 10}
              autoCapitalize="characters"
              style={{
                minHeight: 48,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: borderRadius.md,
                paddingHorizontal: spacing.md,
                color: colors.textPrimary,
                marginTop: spacing.md,
              }}
            />
            {wipeError ? <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]}>{wipeError}</Text> : null}
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
              <Button title="Cancel" variant="outline" onPress={() => setWipeModalVisible(false)} disabled={wiping} style={{ flex: 1 }} />
              <Button title="Wipe Vault" onPress={confirmWipe} loading={wiping} style={{ flex: 1, backgroundColor: colors.danger }} />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  settingIconContainer: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  settingTextContainer: { flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%' },
});
