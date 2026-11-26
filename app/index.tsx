import { Redirect } from 'expo-router';
import { useAuth } from '../src/features/auth/AuthProvider';

export default function Index() {
  const { status } = useAuth();
  if (status === 'locked') return <Redirect href="/auth/unlock" />;
  if (status !== 'ready') return null;
  return <Redirect href="/(tabs)" />;
}

