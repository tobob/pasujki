import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ItemArt } from '@/art';
import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icons';
import { Screen } from '@/components/screen';
import { SoftButton } from '@/components/soft-button';
import { useReport } from '@/e2e/hooks';
import { MOTION, SHADOW, TONE } from '@/constants/ui';
import { continueLevelId } from '@/game/engine/progression';
import type { ItemId } from '@/game/types';
import { useMusic } from '@/hooks/use-music';
import { useI18n } from '@/i18n';
import { useProgress, useSettings } from '@/storage/store';

/** the four corners of the little board on the start screen, like the game itself (a picture in each corner) */
const FRIENDS: { id: ItemId; tint: string; delay: number }[] = [
  { id: 'cat', tint: '#FFE3EC', delay: 0 },
  { id: 'strawberry', tint: '#FFF1C9', delay: 900 },
  { id: 'duck', tint: '#DDEFFD', delay: 1800 },
  { id: 'sun', tint: '#E2F4DF', delay: 2700 },
];
const GLASS = 'rgba(255,255,255,0.88)';
/** darker than TONE.muted: the little glyphs on the glass buttons must read at a glance */
const GLYPH = '#6F6679';

/** a corner tile that bobs very slowly (≤ 4 pt, ≈ 4.4 s per cycle; calm rules, docs/DESIGN.md) */
function Tile({ id, tint, delay, size, still }: { id: ItemId; tint: string; delay: number; size: number; still: boolean }) {
  const bob = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    bob.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.quad) }),
          ),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(bob);
  }, [still, delay, bob]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * bob.value }, { scale: 1 + 0.02 * bob.value }] }));
  return (
    <Animated.View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: tint }, style]}>
      <ItemArt id={id} size={size * 0.68} />
    </Animated.View>
  );
}

export default function Home() {
  const { lang, t, GUIDE } = useI18n(); // redraws (and re-labels the buttons) after the grown-ups change the language
  useMusic('menu_loop');
  useReport('home', { lang, play: t.play, map: t.map, guide: GUIDE.title, parents: t.parents });
  const progress = useProgress();
  const settings = useSettings();
  const reduceMotion = useReducedMotion();
  const breath = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    breath.set(withRepeat(withTiming(MOTION.breathScale, { duration: MOTION.breathHalf, easing: MOTION.easing }), -1, true));
    return () => {
      cancelAnimation(breath);
    };
  }, [reduceMotion, breath]);
  const breathStyle = useAnimatedStyle(() => ({ transform: [{ scale: breath.value }] }));

  // landscape (rotated iPad, the iPhone Duo folded on its side or unfolded): title and map button on the left, the
  // board on the right, so everything fits the lower screen
  const { width, height } = useWindowDimensions();
  const land = width > height * 1.15;
  const board = Math.round(Math.max(220, Math.min(land ? height * 0.7 : width * 0.9, land ? 460 : height * 0.5, 480)));
  const gap = Math.round(board * 0.07);
  const tile = Math.floor((board - gap) / 2);
  const playSize = Math.round(board * 0.3);

  const play = () => {
    const id = continueLevelId(progress, settings);
    if (id) router.push({ pathname: '/play/[levelId]', params: { levelId: id } });
  };

  // the map of worlds: a pill with its name so it never looks like a stray icon
  const mapButton = (
    <SoftButton size={60} width={land ? 60 : 210} onPress={() => router.push('/map')} accessibilityLabel={t.map} color={GLASS} testID="home-map">
      <Icon name="map" size={28} color={GLYPH} />
      {land ? null : <AppText style={styles.mapLabel}>{t.map}</AppText>}
    </SoftButton>
  );

  return (
    <View style={styles.root}>
      <Screen style={styles.screen} magic="full">
        <View style={styles.corner}>
          {/* "How to play" (?) next to the grown-ups' area: what each world is about, for parents and children */}
          <SoftButton size={48} onPress={() => router.push('/guide')} accessibilityLabel={GUIDE.title} color={GLASS} testID="home-guide">
            <Icon name="help" size={26} color={GLYPH} />
          </SoftButton>
          <SoftButton size={48} onPress={() => router.push('/parents')} accessibilityLabel={t.parents} color={GLASS} testID="home-parents">
            <Icon name="parents" size={26} color={GLYPH} />
          </SoftButton>
        </View>

        <View style={[styles.center, land && styles.centerLand]}>
          <View style={styles.titleGroup}>
            <AppText style={styles.title}>Pasujki</AppText>
            {land ? mapButton : null}
          </View>

          {/* the game in miniature: four corners with a picture each and the play button where the prompt appears */}
          <View style={{ width: board, height: board }}>
            <View style={{ gap }}>
              {[FRIENDS.slice(0, 2), FRIENDS.slice(2)].map((row, r) => (
                <View key={r} style={[styles.row, { gap }]}>
                  {row.map((f) => (
                    <Tile key={f.id} id={f.id} tint={f.tint} delay={f.delay} size={tile} still={reduceMotion} />
                  ))}
                </View>
              ))}
            </View>
            <View pointerEvents="box-none" style={styles.playWrap}>
              <Animated.View style={breathStyle}>
                <SoftButton size={playSize} color={TONE.playDark} onPress={play} accessibilityLabel={t.play} testID="home-play">
                  <View style={styles.playNudge}>
                    <Icon name="play" size={playSize / 2} color={TONE.card} />
                  </View>
                </SoftButton>
              </Animated.View>
            </View>
          </View>
          {land ? null : mapButton}
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { paddingHorizontal: 16 },
  corner: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingTop: 8, paddingRight: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32, paddingBottom: 56 },
  centerLand: { flexDirection: 'row', gap: 56, paddingBottom: 0 },
  titleGroup: { alignItems: 'center', gap: 18 },
  title: {
    fontSize: 68,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: TONE.text,
    textShadowColor: 'rgba(255,255,255,0.95)',
    textShadowRadius: 14,
    textShadowOffset: { width: 0, height: 0 },
  },
  row: { flexDirection: 'row' },
  tile: { alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.lifted, borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)' },
  playWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  mapLabel: { fontSize: 18, fontWeight: '700', color: GLYPH },
  playNudge: { marginLeft: 8 },
});
