import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export interface LoadingIndicatorProps {
  message?: string;
  size?: 'small' | 'large';
  fullscreen?: boolean;
  style?: ViewStyle;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  message,
  size = 'large',
  fullscreen = false,
  style,
}) => {
  const { colors, spacing, typography } = useTheme();

  return (
    <View
      style={[
        fullscreen ? styles.fullscreen : styles.container,
        { backgroundColor: fullscreen ? colors.background : 'transparent' },
        style,
      ]}
    >
      <ActivityIndicator size={size} color={colors.primary} />
      {message && (
        <Text
          style={[
            typography.captionMedium,
            { color: colors.textSecondary, marginTop: spacing.md, textAlign: 'center' },
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

