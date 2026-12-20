import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MagicBackground } from '@/components/magic-background';
import { TONE } from '@/constants/ui';

/**
 * Calm full-screen surface (`magic`: the "magic" backdrop behind it, `calm` = the quieter one for play and lists) with safe-area padding and an optional world tint. Top/bottom are corner-adapted, so the
 * top buttons clear an iPad window's controls (iOS 27 resizable windows) and the folded iPhone Duo's corners; left/
 * right include the iPhone Duo's vertical status-bar rail.
 */
export function Screen({ children, tint = TONE.bg, style, magic }: { children: ReactNode; tint?: string; style?: StyleProp<ViewStyle>; magic?: 'full' | 'calm' }) {
  return (
    <View style={[styles.fill, { backgroundColor: tint }]}>
      {/* the drifting, softly tilting backdrop in the screen's own tint (components/magic-background.tsx) */}
      {magic ? <MagicBackground tint={tint === TONE.bg ? undefined : tint} calm={magic === 'calm'} /> : null}
      <SafeAreaView style={[styles.fill, style]} cornerAdaptation="vertical">{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
