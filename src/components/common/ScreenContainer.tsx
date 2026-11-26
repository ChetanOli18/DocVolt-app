import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ViewStyle,
  RefreshControlProps,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  withSafeArea?: boolean;
  padded?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
  refreshControl,
  withSafeArea = true,
  padded = false,
}) => {
  const { colors, spacing, isDark } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
  };

  const innerStyle: ViewStyle = {
    flex: scrollable ? undefined : 1,
    padding: padded ? spacing.lg : 0,
  };

  const content = scrollable ? (
    <ScrollView
      style={[styles.flex, innerStyle, style]}
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, innerStyle, style]}>{children}</View>
  );

  return (
    <View style={containerStyle}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {withSafeArea ? (
        <SafeAreaView style={styles.flex} edges={['top', 'right', 'bottom', 'left']}>{content}</SafeAreaView>
      ) : (
        content
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

