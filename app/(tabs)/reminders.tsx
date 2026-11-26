import React from 'react';
import { Bell } from 'lucide-react-native';
import { ScreenContainer, AppHeader, EmptyState } from '../../src/components/common';
import { useTheme } from '../../src/theme';

export default function RemindersScreen() {
  const { colors } = useTheme();

  return (
    <ScreenContainer>
      <AppHeader
        title="Reminders"
        subtitle="Document expiry and renewal alerts"
      />
      <EmptyState
        icon={<Bell size={36} color={colors.primary} />}
        title="Notifications Not Available Yet"
        description="Local notification scheduling is pending. Expiring and expired documents are shown on the Home dashboard."
      />
    </ScreenContainer>
  );
}
