import { router, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useReport } from '@/e2e/hooks';
import { TONE } from '@/constants/ui';
import { useCountUseDays } from '@/feedback/review-prompt';
import { takeDevScript } from '@/game/engine/dev';
import { initSound } from '@/game/engine/sound';
import { resetProgress } from '@/storage/store';

// DEV only: the e2e history starts with the launch (docs/E2E.md); nothing of it is in a release bundle
// eslint-disable-next-line @typescript-eslint/no-require-imports
const e2e = __DEV__ ? (require('@/e2e/start') as typeof import('@/e2e/start')) : null;

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 500, fade: true });

export default function RootLayout() {
  useReport('route', { path: usePathname() });
  useCountUseDays();
  useEffect(() => {
    initSound();
    SplashScreen.hideAsync().catch(() => {});
    if (__DEV__) {
      e2e?.startE2E();
      const script = takeDevScript();
      if (script?.reset) resetProgress();
      const route = script?.route;
      if (route) setTimeout(() => router.push(route as never), 600);
    }
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 400,
          contentStyle: { backgroundColor: TONE.bg },
        }}
      >
        <Stack.Screen name="play/[levelId]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="complete" options={{ gestureEnabled: false }} />
        {/* "How to play" (?): leaves only with its Home button (no edge swipe, no Android back) so scrolling never drops out of it */}
        <Stack.Screen name="guide" options={{ gestureEnabled: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.bg },
});
