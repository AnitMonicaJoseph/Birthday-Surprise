import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { BackgroundMusicProvider } from '@/hooks/use-background-music';

export default function RootLayout() {
  return (
    <BackgroundMusicProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
      </Stack>
    </BackgroundMusicProvider>
  );
}
