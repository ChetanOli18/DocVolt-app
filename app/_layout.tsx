import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../src/theme';
import { AuthProvider, useAuth } from '../src/features/auth/AuthProvider';
import AnimatedSplash from './dev/AnimatedSplash';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          {showSplash ? (
            <AnimatedSplash onFinish={() => setShowSplash(false)} />
          ) : (
            <RootNavigator />
          )}
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { colors, typography, spacing } = useTheme();
  const { status, error } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const onUnlockScreen = pathname.endsWith('/auth/unlock');

  useEffect(() => {
    if (status === 'locked' && !onUnlockScreen) router.replace('/auth/unlock');
  }, [onUnlockScreen, router, status]);

  if (status === 'checking' || status === 'opening') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>
          {status === 'opening' ? 'Opening encrypted vault…' : 'Preparing DocVault…'}
        </Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background }}>
        <Text style={[typography.bodyMedium, { color: colors.danger, textAlign: 'center' }]}>
          {error || 'Error loading app.'}
        </Text>
      </View>
    );
  }

  if (status === 'locked') {
    return (
      <Stack id="root" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth/unlock" options={{ headerShown: false }} />
      </Stack>
    );
  }

  // ready state – normal navigation
  return (
    <Stack id="root" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
      <Stack.Screen name="auth/unlock" options={{ headerShown: false }} />
      <Stack.Screen name="security/index" options={{ headerShown: false }} />
      <Stack.Screen name="documents/add" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="documents/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="premium/index" options={{ presentation: 'modal', headerShown: false }} />
    </Stack>
  );
}
