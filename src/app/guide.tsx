import { router } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native';

import { ItemArt } from '@/art';
import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { useReport } from '@/e2e/hooks';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { WORLDS } from '@/game/levels';
import type { ItemId } from '@/game/types';
import { useMusic } from '@/hooks/use-music';
import { useI18n } from '@/i18n';
import { worldTitleIn } from '@/i18n/core';

/** one picture per world, in WORLDS order */
const WORLD_ART: ItemId[] = ['cat', 'strawberry', 'ball', 'owl', 'zebra', 'bee', 'umbrella', 'dinosaur'];

/** "How to play": the ? on the start screen. Plain text for grown-ups, no links and no network (no gate needed). */
export default function Guide() {
  const { lang, t, GUIDE } = useI18n();
  useMusic('menu_loop');
  // e2e: basics = the intro card + the tip cards
  useReport('guide', { lang, title: GUIDE.title, basics: 1 + GUIDE.basics.length, worlds: WORLDS.filter((_, i) => GUIDE.worlds[i]).length });
  // Android back does nothing here: the Home button in the top bar is the only way out
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);
  return (
    <View style={styles.root}>
      <Screen magic="full">
        <TopBar onBack={() => router.back()} icon="home" backLabel={t.start} title={GUIDE.title} backTestID="guide-home" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <AppText style={styles.p}>{GUIDE.intro}</AppText>
          </View>

          {GUIDE.basics.map((b, i) => (
            <View key={i} style={styles.card}>
              <AppText style={styles.h2}>{b.title}</AppText>
              <AppText style={styles.p}>{b.body}</AppText>
            </View>
          ))}

          <AppText style={styles.h1}>{GUIDE.worldsTitle}</AppText>
          {WORLDS.map((world, i) => {
            const g = GUIDE.worlds[i];
            if (!g) return null;
            return (
              <View key={world.id} style={[styles.card, { backgroundColor: world.tint }]}>
                <View style={styles.head}>
                  <View style={styles.pic}>
                    <ItemArt id={WORLD_ART[i] ?? 'cat'} size={44} />
                  </View>
                  <AppText style={styles.h2}>{worldTitleIn(lang, world)}</AppText>
                </View>
                <AppText style={styles.p}>{g.what}</AppText>
                <View style={styles.tip}>
                  <AppText style={styles.tipLabel}>{GUIDE.tipLabel}</AppText>
                  <AppText style={styles.p}>{g.tip}</AppText>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center', paddingBottom: 40 },
  h1: { fontSize: 26, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  h2: { fontSize: 19, fontWeight: '700', flexShrink: 1 },
  p: { fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: RADIUS.card, padding: 18, gap: 10, boxShadow: SHADOW.soft },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pic: { width: 56, height: 56, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  tip: { backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 18, padding: 12, gap: 4 },
  tipLabel: { fontSize: 13, fontWeight: '700', color: TONE.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
});
