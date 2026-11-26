import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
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
        </View>
      </View>
    </ScreenContainer>
  );
}
