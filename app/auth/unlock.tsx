import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Fingerprint, Lock } from 'lucide-react-native';
import { ScreenContainer, Button } from '../../src/components/common';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/features/auth/AuthProvider';

const LOGO = require('../../assets/logo.png');

export default function UnlockScreen() {
  const router = useRouter();
  const { colors, spacing, typography, borderRadius } = useTheme();
  const auth = useAuth();
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(auth.error);
  const [forgotMode, setForgotMode] = useState<'closed' | 'menu' | 'biometric-reset' | 'erase'>('closed');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [eraseConfirmText, setEraseConfirmText] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotBusy, setForgotBusy] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (auth.error) setMessage(auth.error);
  }, [auth.error]);

  const unlock = async () => {
    setBusy(true); setMessage('');
    try {
      const result = await auth.unlockWithPin(pin);
      if (!result.valid) {
        setMessage(result.retryAfterMs > 0 ? `Too many attempts. Try again in ${Math.ceil(result.retryAfterMs / 1000)} seconds.` : 'Incorrect PIN. Please try again.');
        setPin(''); return;
      }
      router.replace('/(tabs)');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unlock failed.');
    } finally { setBusy(false); }
  };

  const unlockBiometric = async () => {
    setBusy(true); setMessage('');
    try { await auth.unlockWithBiometrics(); router.replace('/(tabs)'); }
    catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (/cancel/i.test(msg)) {
        setMessage('Biometric unlock cancelled. Enter your PIN.');
      } else {
        setMessage(msg || 'Biometric unlock failed. Use your PIN.');
      }
    }
    finally { setBusy(false); }
  };

  const openForgotModal = () => {
    setNewPin('');
    setConfirmNewPin('');
    setEraseConfirmText('');
    setForgotError('');
    setForgotMode('menu');
  };

  const handleBiometricPinReset = async () => {
    setForgotError('');
    if (!/^\d{6}$/.test(newPin)) {
      setForgotError('New PIN must contain exactly 6 digits.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setForgotError('PIN entries do not match.');
      return;
    }
    setForgotBusy(true);
    try {
      await auth.resetPinWithBiometrics(newPin);
      setForgotMode('closed');
      Alert.alert('PIN reset', 'Your new PIN is active.');
      router.replace('/(tabs)');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setForgotError(/cancel/i.test(msg) ? 'Biometric verification cancelled.' : msg || 'Could not reset PIN with biometrics.');
    } finally {
      setForgotBusy(false);
    }
  };

  const handleEraseVault = async () => {
    setForgotError('');
    if (eraseConfirmText.trim().toUpperCase() !== 'RESET') {
      setForgotError('Type RESET to confirm erasing the vault.');
      return;
    }
    setForgotBusy(true);
    try {
      await auth.resetLockedVault();
      setForgotMode('closed');
      Alert.alert('Vault reset', 'Your vault has been erased. You can now start fresh.');
      router.replace('/(tabs)');
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : 'Could not reset vault.');
    } finally {
      setForgotBusy(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              backgroundColor: colors.surfaceVariant,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: spacing.md,
            }}
          >
            <Image source={LOGO} style={{ width: 56, height: 56, resizeMode: 'contain' }} />
          </View>
          <Text style={[typography.h2, { color: colors.textPrimary, textAlign: 'center' }]}>Unlock DocVault</Text>
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
            Enter your 6-digit PIN to open your encrypted vault.
          </Text>
        </View>

        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: borderRadius.xl,
            borderWidth: 1,
            borderColor: colors.borderLight,
            padding: spacing.lg,
          }}
        >
          <View style={{ position: 'relative', marginBottom: spacing.sm }}>
            <Pressable
              onPress={() => inputRef.current?.focus()}
              style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}
              accessibilityLabel="Six digit PIN"
            >
              {Array.from({ length: 6 }, (_, index) => {
                const filled = index < pin.length;
                const active = index === pin.length;
                return (
                  <View
                    key={index}
                    style={{
                      flex: 1,
                      height: 52,
                      borderRadius: borderRadius.md,
                      borderWidth: active ? 2 : 1,
                      borderColor: active ? colors.primary : filled ? colors.primary : colors.border,
                      backgroundColor: filled ? colors.surfaceVariant : colors.background,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: filled ? colors.primary : 'transparent',
                      }}
                    />
                  </View>
                );
              })}
            </Pressable>

            <TextInput
              ref={inputRef}
              value={pin}
              onChangeText={(value) => setPin(value.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              autoFocus
              caretHidden
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.01,
              }}
            />
          </View>

          {message ? (
            <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs, textAlign: 'center' }]}>
              {message}
            </Text>
          ) : null}

          <Button
            title="Unlock with PIN"
            onPress={unlock}
            loading={busy}
            disabled={pin.length !== 6}
            leftIcon={<Lock size={16} color="#FFFFFF" />}
            fullWidth
            size="large"
            style={{ marginTop: spacing.md }}
          />

          {auth.preferences.biometricEnabled && (
            <Button
              title="Unlock with Biometrics"
              onPress={unlockBiometric}
              disabled={busy}
              variant="outline"
              leftIcon={<Fingerprint size={18} color={colors.primary} />}
              fullWidth
              style={{ marginTop: spacing.sm }}
            />
          )}

          <Pressable
            onPress={openForgotModal}
            disabled={busy}
            style={{ alignSelf: 'center', marginTop: spacing.md, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm }}
            accessibilityRole="button"
          >
            <Text style={[typography.captionMedium, { color: colors.secondary }]}>Forgot PIN?</Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={forgotMode !== 'closed'}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!forgotBusy) setForgotMode('closed');
        }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: spacing.lg }}>
          <View style={{ backgroundColor: colors.surface, borderRadius: borderRadius.xl, padding: spacing.lg }}>
            {forgotMode === 'menu' ? (
              <>
                <Text style={[typography.h3, { color: colors.textPrimary }]}>Forgot PIN?</Text>
                <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                  {auth.preferences.biometricEnabled
                    ? 'You can reset your PIN using your enrolled biometrics without losing any documents, or erase the vault to start fresh.'
                    : 'Without your PIN, encrypted documents cannot be recovered. You can erase and reset the vault to start fresh.'}
                </Text>
                {auth.preferences.biometricEnabled && (
                  <Button
                    title="Reset PIN with Biometrics"
                    onPress={() => {
                      setForgotError('');
                      setForgotMode('biometric-reset');
                    }}
                    leftIcon={<Fingerprint size={18} color="#FFFFFF" />}
                    fullWidth
                    style={{ marginTop: spacing.lg }}
                  />
                )}
                <Button
                  title="Erase & Reset Vault"
                  onPress={() => {
                    setForgotError('');
                    setForgotMode('erase');
                  }}
                  variant="outline"
                  fullWidth
                  style={{ marginTop: spacing.sm, borderColor: colors.danger }}
                />
                <Button title="Cancel" variant="outline" onPress={() => setForgotMode('closed')} fullWidth style={{ marginTop: spacing.sm }} />
              </>
            ) : forgotMode === 'biometric-reset' ? (
              <>
                <Text style={[typography.h3, { color: colors.textPrimary }]}>Reset PIN with Biometrics</Text>
                <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                  Enter a new 6-digit PIN, then confirm with your fingerprint or face.
                </Text>
                <TextInput
                  value={newPin}
                  onChangeText={(v) => setNewPin(v.replace(/\D/g, '').slice(0, 6))}
                  placeholder="New 6-digit PIN"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  keyboardType="number-pad"
                  maxLength={6}
                  style={{ minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.textPrimary, marginTop: spacing.md }}
                />
                <TextInput
                  value={confirmNewPin}
                  onChangeText={(v) => setConfirmNewPin(v.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Confirm new 6-digit PIN"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  keyboardType="number-pad"
                  maxLength={6}
                  style={{ minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.textPrimary, marginTop: spacing.sm }}
                />
                {forgotError ? <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]}>{forgotError}</Text> : null}
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
                  <Button title="Back" variant="outline" onPress={() => setForgotMode('menu')} disabled={forgotBusy} style={{ flex: 1 }} />
                  <Button title="Verify & Reset" onPress={handleBiometricPinReset} loading={forgotBusy} style={{ flex: 1 }} />
                </View>
              </>
            ) : (
              <>
                <Text style={[typography.h3, { color: colors.danger }]}>Erase & Reset Vault?</Text>
                <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                  This permanently deletes all encrypted documents, database records, and keys. Type RESET to confirm.
                </Text>
                <TextInput
                  value={eraseConfirmText}
                  onChangeText={setEraseConfirmText}
                  placeholder="Type RESET"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                  maxLength={10}
                  style={{ minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.textPrimary, marginTop: spacing.md }}
                />
                {forgotError ? <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]}>{forgotError}</Text> : null}
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
                  <Button title="Back" variant="outline" onPress={() => setForgotMode('menu')} disabled={forgotBusy} style={{ flex: 1 }} />
                  <Button title="Erase Vault" onPress={handleEraseVault} loading={forgotBusy} style={{ flex: 1, backgroundColor: colors.danger }} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
