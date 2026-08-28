import { Stack } from 'expo-router';
import { useColors } from '@/hooks/useColors';

export default function AdminLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.foreground,
        headerTitleStyle: { fontFamily: 'Inter_600SemiBold' },
        headerBackTitle: 'Back',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Admin Panel' }} />
      <Stack.Screen name="create-event" options={{ title: 'Create Event' }} />
      <Stack.Screen name="edit-event" options={{ title: 'Edit Event' }} />
      <Stack.Screen name="edit-announcement" options={{ title: 'Edit Announcement' }} />
      <Stack.Screen name="create-announcement" options={{ title: 'New Announcement' }} />
      <Stack.Screen name="manage-roster" options={{ title: 'Manage Roster' }} />
      <Stack.Screen name="create-player" options={{ title: 'Add Player' }} />
      <Stack.Screen name="edit-player" options={{ title: 'Edit Player' }} />
    </Stack>
  );
}
