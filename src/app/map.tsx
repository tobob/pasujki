import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ItemArt } from '@/art';
import { AppText } from '@/components/app-text';
import { Icon, StarIcon } from '@/components/icons';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { useReport } from '@/e2e/hooks';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { isWorldUnlocked, worldPicture, worldStars } from '@/game/engine/progression';
import { WORLDS } from '@/game/levels';
import { playSfx } from '@/game/engine/sound';
import { useMusic } from '@/hooks/use-music';
import { t, worldTitle } from '@/i18n';
import { useProgress, useSettings } from '@/storage/store';

export default function WorldMap() {
  useMusic('menu_loop');
  useReport('map', { worlds: WORLDS.length });
  const progress = useProgress();
  const settings = useSettings();
  // landscape with room (rotated iPad, the unfolded iPhone Duo): the worlds in two columns
  const { width, height } = useWindowDimensions();
  const two = width > height * 1.15 && width >= 760;
  const cardW = two ? (Math.min(width - 80, 1100) - 40 - 18) / 2 : undefined;

  return (
    <Screen magic="calm">
      <TopBar onBack={() => router.back()} icon="home" backLabel={t.start} />
      <ScrollView contentContainerStyle={[styles.list, two && styles.listTwo]}>
        {WORLDS.map((world) => {
          const open = isWorldUnlocked(world, progress, settings);
          const { earned, max } = worldStars(world, progress);
          return (
            <Pressable
              key={world.id}
              accessibilityRole="button"
              accessibilityLabel={worldTitle(world)}
              accessibilityState={{ disabled: !open }}
              disabled={!open}
              onPress={() => {
                playSfx('tap');
                router.push({ pathname: '/world/[worldId]', params: { worldId: String(world.id) } });
              }}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: world.tint },
                cardW !== undefined && { width: cardW },
                !open && styles.locked,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.art}>
                <ItemArt id={worldPicture(world)} size={84} />
              </View>
              <View style={styles.info}>
                <AppText style={styles.name} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {worldTitle(world)}
                </AppText>
                <View style={styles.stars}>
                  <StarIcon size={22} color={earned > 0 ? TONE.star : TONE.dot} />
                  <AppText style={styles.count}>
                    {earned} / {max}
                  </AppText>
                </View>
              </View>
              {!open && <Icon name="lock" size={30} color={TONE.muted} />}
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, gap: 18, width: '100%', maxWidth: 640, alignSelf: 'center' },
  listTwo: { maxWidth: 1100, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    padding: 18,
    minHeight: 132,
    borderRadius: RADIUS.card,
    boxShadow: SHADOW.soft,
  },
  locked: { opacity: 0.7, boxShadow: 'none' },
  pressed: { transform: [{ scale: 0.98 }] },
  art: { width: 100, height: 100, borderRadius: 50, backgroundColor: TONE.card, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 8 },
  name: { fontSize: 22, lineHeight: 27, fontWeight: '600' },
  stars: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontSize: 17, color: TONE.muted },
});
