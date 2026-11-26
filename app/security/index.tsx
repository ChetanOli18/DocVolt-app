import React, { useState } from 'react';
import { Alert, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { AppHeader, Button, ScreenContainer } from '../../src/components/common';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/features/auth/AuthProvider';
import { documentRepository } from '../../src/features/documents';
import type { AutoLockDuration } from '../../src/services/encryption/encryption.types';

const AUTO_LOCK_OPTIONS: { value: AutoLockDuration; label: string }[] = [
  { value: 'immediate', label: 'Immediately' }, { value: '30s', label: '30 seconds' },
  { value: '1m', label: '1 minute' }, { value: '5m', label: '5 minutes' },
];

export default function SecuritySettingsScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const auth = useAuth();
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [storageReport, setStorageReport] = useState<Awaited<ReturnType<typeof documentRepository.verifyStorageIntegrity>> | null>(null);
  const [checkingStorage, setCheckingStorage] = useState(false);
  const [storageError, setStorageError] = useState('');

  const pinAction = async () => {
    setError(''); setBusy(true);
    try {
      if (!auth.pinEnabled) {
        if (newPin !== confirmPin) throw new Error('PIN entries do not match.');
        await auth.enablePin(newPin);
        Alert.alert('PIN lock enabled', 'Your vault will now require authentication when it is reopened.');
      } else if (newPin) {
        if (newPin !== confirmPin) throw new Error('New PIN entries do not match.');
        await auth.changePin(currentPin, newPin);
        Alert.alert('PIN changed', 'Your new PIN is active.');
      } else {
        await auth.disablePin(currentPin);
        Alert.alert('PIN lock disabled', 'Your vault no longer requires an app PIN.');
      }
      setCurrentPin(''); setNewPin(''); setConfirmPin('');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Security setting could not be saved.'); }
    finally { setBusy(false); }
  };

  const toggleBiometrics = async (enabled: boolean) => {
    setError(''); setBusy(true);
    try { await auth.setBiometricEnabled(enabled); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Biometric setting could not be saved.'); }
    finally { setBusy(false); }
  };

  const cycleAutoLock = async () => {
    const index = AUTO_LOCK_OPTIONS.findIndex((option) => option.value === auth.preferences.autoLockDuration);
    await auth.setAutoLockDuration(AUTO_LOCK_OPTIONS[(index + 1) % AUTO_LOCK_OPTIONS.length].value);
  };

  const verifyStorage = async () => {
    setCheckingStorage(true);
    setStorageError('');
    try {
      setStorageReport(await documentRepository.verifyStorageIntegrity());
    } catch {
      setStorageError('Storage could not be inspected. No files or database records were changed.');
    } finally {
      setCheckingStorage(false);
    }
  };

  const fileEncryptionStatus = storageReport?.fileEncryptionStatus ?? 'not-verified';
  const fileEncryptionLabel = fileEncryptionStatus === 'verified'
    ? 'Verified'
    : fileEncryptionStatus === 'not-enabled'
      ? 'Not enabled'
      : fileEncryptionStatus === 'failed'
        ? 'Failed'
        : 'Not verified';

  const rowStyle = { backgroundColor: colors.surface, borderColor: colors.borderLight, borderWidth: 1, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.sm } as const;
  const inputStyle = { minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.textPrimary, marginTop: spacing.sm } as const;
  const renderPinField = (label: string, value: string, onChangeText: (value: string) => void) => <View key={label}><Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>{label}</Text><TextInput value={value} onChangeText={(text) => onChangeText(text.replace(/\D/g, '').slice(0, 6))} secureTextEntry keyboardType="number-pad" maxLength={6} style={inputStyle} placeholder="6 digits" placeholderTextColor={colors.textMuted} /></View>;

  return <ScreenContainer scrollable>
    <AppHeader title="Security & Privacy" subtitle="Manage local vault protection" showBack />
    <View style={{ padding: spacing.lg, paddingBottom: spacing['5xl'] }}>
      <Text style={[typography.overline, { color: colors.textSecondary, marginBottom: spacing.sm }]}>PIN LOCK</Text>
      <View style={rowStyle}>
        <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{auth.pinEnabled ? 'PIN lock is enabled' : 'Set a six-digit PIN'}</Text>
        {!auth.pinEnabled ? <>{renderPinField('New PIN', newPin, setNewPin)}{renderPinField('Confirm PIN', confirmPin, setConfirmPin)}</> : <>
          {renderPinField('Current PIN', currentPin, setCurrentPin)}
          {renderPinField('New PIN (leave blank to disable lock)', newPin, setNewPin)}
          {newPin ? renderPinField('Confirm new PIN', confirmPin, setConfirmPin) : null}
        </>}
        {error ? <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.sm }]}>{error}</Text> : null}
        <Button title={!auth.pinEnabled ? 'Enable PIN Lock' : newPin ? 'Change PIN' : 'Disable PIN Lock'} onPress={pinAction} loading={busy} fullWidth style={{ marginTop: spacing.md }} />
      </View>

      <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>AUTHENTICATION</Text>
      <View style={[rowStyle, { flexDirection: 'row', alignItems: 'center' }]}>
        <View style={{ flex: 1 }}><Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Biometric Unlock</Text><Text style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>Uses the device biometric prompt to release the protected key copy.</Text></View>
        <Switch value={auth.preferences.biometricEnabled} onValueChange={(value) => void toggleBiometrics(value)} disabled={busy || !auth.pinEnabled} />
      </View>
      <Pressable onPress={() => void cycleAutoLock()} disabled={!auth.pinEnabled} style={rowStyle} accessibilityRole="button">
        <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Auto Lock</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{AUTO_LOCK_OPTIONS.find((option) => option.value === auth.preferences.autoLockDuration)?.label} after backgrounding</Text>
      </Pressable>

      <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>APP PRIVACY</Text>
      <View style={[rowStyle, { flexDirection: 'row', alignItems: 'center' }]}>
        <View style={{ flex: 1 }}><Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Hide App Preview</Text><Text style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>Blocks screenshots and protects the recent-apps preview where supported.</Text></View>
        <Switch value={auth.preferences.hideAppPreview} onValueChange={(value) => void auth.setHideAppPreview(value)} />
      </View>

      <Text style={[typography.overline, { color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm }]}>SECURITY STATUS</Text>
      <View style={rowStyle}>
        <StatusRow label="Document file encryption" value={fileEncryptionLabel} />
        <StatusRow label="Database encryption" value={auth.sqlCipherVerified ? 'Verified' : 'Not verified'} />
        <StatusRow label="AES-GCM engine self-test" value={auth.aesGcmVerified ? 'Verified' : 'Not verified'} />
        <StatusRow label="PIN lock" value={auth.pinEnabled ? 'Enabled' : 'Disabled'} />
        <StatusRow label="Biometric key access" value={auth.preferences.biometricEnabled ? 'Configured' : 'Not enabled'} />
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
          Database verification checks the active SQLCipher connection and encrypted file header. The AES-GCM self-test checks the crypto engine only; it does not verify saved files.
        </Text>
        {storageReport ? (
          <View style={{ marginTop: spacing.md }}>
            <StatusRow label="Saved document records" value={String(storageReport.documentCount)} />
            <StatusRow label="Missing file links" value={String(storageReport.missingFileCount)} />
            <StatusRow label="Authenticated files" value={String(storageReport.authenticatedFileCount)} />
            <StatusRow label="Unreferenced encrypted files" value={String(storageReport.orphanedEncryptedFileCount)} />
            <StatusRow label="Plaintext/staging candidates" value={String(storageReport.plaintextDocumentFileCount + storageReport.stagingFileCount)} />
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
              {fileEncryptionStatus === 'verified'
                ? 'Every saved document file was present and authenticated with AES-GCM.'
                : fileEncryptionStatus === 'not-enabled'
                  ? 'Saved records are not marked as encrypted.'
                  : fileEncryptionStatus === 'failed'
                    ? 'At least one saved file is missing or failed authentication.'
                    : 'No saved document files were available to verify.'}
            </Text>
          </View>
        ) : null}
        {storageError ? <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.sm }]}>{storageError}</Text> : null}
        <Button title="Run read-only storage check" onPress={() => void verifyStorage()} loading={checkingStorage} fullWidth variant="outline" style={{ marginTop: spacing.md }} />
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>The check reads document counts and verifies files in place. It does not rename, move, encrypt, or delete data. A custom native build is required; Expo Go is not supported.</Text>
      </View>
      <Button title="Lock Vault Now" onPress={() => { if (auth.pinEnabled) void auth.lock(); else Alert.alert('Set a PIN first', 'Enable PIN Lock before using the lock action.'); }} variant="outline" fullWidth style={{ marginTop: spacing.md }} />
    </View>
  </ScreenContainer>;
}

function StatusRow({ label, value }: { label: string; value: string }) {
  const { colors, spacing, typography } = useTheme();
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.xs }}><Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{label}</Text><Text style={[typography.captionMedium, { color: colors.textPrimary, textAlign: 'right', flex: 1 }]}>{value}</Text></View>;
}
