import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { LeaveNotice, LikePrompt, NotReallyCard, PillButton } from '@/components/feedback-overlays';
import { ParentalGate } from '@/components/parental-gate';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { RADIUS, TONE } from '@/constants/ui';
import { appPageUrl, feedbackUrl, markReviewAnswered, openExternal, openWriteReview, recordGrownUpsVisit, siteUrl, snoozeReview, STORE_NAME, STORE_PAGE_URL, YOUTUBE_URL } from '@/feedback/review';
import { useReviewPrompt } from '@/feedback/review-prompt';
import { usePressable, useReport } from '@/e2e/hooks';
import { devGate, devSite } from '@/game/engine/dev';
import { useMusic } from '@/hooks/use-music';
import { LANGS, languageName, setLanguage, useI18n } from '@/i18n';
import { LOCALES } from '@/i18n/core';
import { resetProgress, updateSettings, useSettings } from '@/storage/store';

function Row({ label, detail, k }: { label: string; detail?: string; k: 'music' | 'sounds' | 'showHints' | 'unlockAll' }) {
  const settings = useSettings();
  usePressable(`setting-${k}`, () => updateSettings({ [k]: !settings[k] }));
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <AppText style={styles.rowLabel}>{label}</AppText>
        {detail ? <AppText style={styles.rowDetail}>{detail}</AppText> : null}
      </View>
      <Switch testID={`setting-${k}`} value={settings[k]} onValueChange={(v) => updateSettings({ [k]: v })} trackColor={{ true: TONE.play }} />
    </View>
  );
}

/** one language of the picker */
function LangChip({ code, on }: { code: (typeof LANGS)[number]; on: boolean }) {
  usePressable(`lang-${code}`, () => setLanguage(code));
  return (
    <Pressable
      testID={`lang-${code}`}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={() => setLanguage(code)}
      style={[styles.lang, on && styles.langOn]}
    >
      <AppText style={[styles.langText, on && styles.langTextOn]}>{languageName(code)}</AppText>
    </Pressable>
  );
}

export default function Parents() {
  const { lang, t } = useI18n(); // redraws every text when the grown-ups pick another language
  useMusic(null);
  const [passed, setPassed] = useState(devGate() === 'open');
  useReport('parents', { passed, lang });
  const [card, setCard] = useState<'like' | 'notReally' | null>(null);
  /** a web page waiting for the grown-up's Open in the browser notice */
  const [leave, setLeave] = useState<string | null>(() => {
    const site = devSite();
    return site ? appPageUrl(site) : null;
  });
  /** Result of counting this visit (counted once, even if the effect runs twice in dev). */
  const ask = useRef<boolean | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  // DEV screenshots: a dev script with `site` also scrolls to the last cards (src/game/engine/dev.ts)
  useEffect(() => {
    if (passed && devSite()) setTimeout(() => scroll.current?.scrollToEnd({ animated: false }), 600);
  }, [passed]);

  // iOS: no card of our own; the system review dialog, if nothing is touched (src/feedback/review-prompt-logic.ts).
  const onTouch = useReviewPrompt(passed);

  // Android: one visit = one pass through the gate. On the 6th visit the "Do you like Pasujki?" card appears once,
  // a moment after the screen settles (src/feedback/review.ts holds the rules).
  useEffect(() => {
    if (!passed || Platform.OS === 'ios') return;
    if (ask.current === null) ask.current = recordGrownUpsVisit();
    if (!ask.current) return;
    const timer = setTimeout(() => setCard('like'), 900);
    return () => clearTimeout(timer);
  }, [passed]);

  const likeYes = () => {
    markReviewAnswered();
    setCard(null);
    // Let the card fade out before the store opens.
    setTimeout(openWriteReview, 350);
  };
  const likeNo = () => {
    markReviewAnswered();
    setCard('notReally');
  };
  const likeLater = () => {
    snoozeReview();
    setCard(null);
  };
  // Links open outside the app; close the card first so it is gone when the grown-up comes back.
  const leaveWith = (open: () => void) => {
    setCard(null);
    setTimeout(open, 350);
  };
  // Web pages (pastelki.club) first show the browser notice; Open closes it, then hands the page to the browser.
  const askToOpen = (url: string) => {
    setCard(null);
    setLeave(url);
  };

  const confirmReset = () =>
    Alert.alert(t.resetTitle, t.resetBody, [
      { text: t.cancel, style: 'cancel' },
      { text: t.resetConfirm, style: 'destructive', onPress: resetProgress },
    ]);

  return (
    <View style={styles.root} onTouchStart={onTouch}>
      <Screen tint={TONE.bgAlt}>
        <TopBar onBack={() => router.back()} icon="home" backLabel={t.start} />
        {!passed ? (
          <View style={styles.gate}>
            <ParentalGate onPass={() => setPassed(true)} onFail={() => router.back()} />
          </View>
        ) : (
          <ScrollView ref={scroll} contentContainerStyle={styles.content}>
            <AppText style={styles.h1}>{t.parents}</AppText>

            <View style={styles.card}>
              <Row label={t.music} k="music" />
              <Row label={t.sounds} k="sounds" />
              <Row label={t.hints} detail={t.hintsDetail} k="showHints" />
              <Row label={t.unlockAll} detail={t.unlockAllDetail} k="unlockAll" />
            </View>

            <View style={styles.card}>
              <AppText style={styles.h2}>{t.languageTitle}</AppText>
              <View style={styles.langs}>
                {LANGS.map((code) => (
                  <LangChip key={code} code={code} on={code === lang} />
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <AppText style={styles.resetText} onPress={confirmReset} accessibilityRole="button">
                {t.reset}
              </AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.h2}>{t.aboutTitle}</AppText>
              <AppText style={styles.p}>{t.about}</AppText>
              <AppText style={styles.h3}>{t.worldsTitle}</AppText>
              <AppText style={styles.p}>{t.worlds}</AppText>
              <AppText style={styles.h3}>{t.soundTitle}</AppText>
              <AppText style={styles.p}>{t.soundNote}</AppText>
              <AppText style={styles.h3}>{t.safetyTitle}</AppText>
              <AppText style={styles.p}>{t.safety}</AppText>
              <AppText style={styles.version}>
                {t.version} {Constants.expoConfig?.version ?? '1.0.0'}
              </AppText>
            </View>

            {(lang === 'en' ? [LOCALES.en.privacy] : [LOCALES[lang].privacy, LOCALES.en.privacy]).map((policy) => (
              <View key={policy.title} style={styles.card}>
                <AppText style={styles.h2}>{policy.title}</AppText>
                {policy.sections.map((sec, i) => (
                  <View key={i} style={styles.section}>
                    {sec.heading ? <AppText style={styles.h3}>{sec.heading}</AppText> : null}
                    <AppText style={styles.p}>{sec.body}</AppText>
                  </View>
                ))}
              </View>
            ))}

            <View style={styles.card}>
              <AppText style={styles.h2}>{t.siteTitle}</AppText>
              <PillButton label={t.siteSupport} onPress={() => askToOpen(appPageUrl('support'))} />
              <PillButton label={t.sitePrivacy} onPress={() => askToOpen(appPageUrl('privacy'))} />
              <PillButton label={t.siteTerms} onPress={() => askToOpen(appPageUrl('terms'))} />
              {/* "Check for updates" (Bob 2026-12-18): the installed version; the notice, then this app's store page. No version check. */}
              <PillButton label={t.siteUpdate} onPress={() => askToOpen(STORE_PAGE_URL)} />
              <AppText style={styles.linkNote}>
                {t.version} {Constants.expoConfig?.version ?? '1.0.0'}
              </AppText>
            </View>

            <View style={styles.card}>
              <PillButton label={t.rateApp(STORE_NAME)} onPress={openWriteReview} />
              <PillButton label={t.feedbackButton} onPress={() => askToOpen(feedbackUrl(null))} />
              <AppText style={styles.linkNote}>{t.linksNote}</AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.h2}>{t.moreTitle}</AppText>
              <PillButton label={t.moreYoutube} onPress={() => openExternal(YOUTUBE_URL)} />
              <PillButton label={t.moreSite} onPress={() => askToOpen(siteUrl())} />
              <AppText style={styles.linkNote}>{t.moreNote}</AppText>
            </View>
          </ScrollView>
        )}
      </Screen>
      {passed && card === 'like' ? <LikePrompt onYes={likeYes} onNo={likeNo} onLater={likeLater} /> : null}
      {passed && card === 'notReally' ? (
        <NotReallyCard
          onTellUs={() => askToOpen(feedbackUrl(false))}
          onRate={() => leaveWith(openWriteReview)}
          onClose={() => setCard(null)}
        />
      ) : null}
      {passed && leave ? (
        <LeaveNotice
          url={leave}
          store={leave === STORE_PAGE_URL}
          onOpen={() => {
            const url = leave;
            setLeave(null);
            setTimeout(() => openExternal(url), 350);
          }}
          onClose={() => setLeave(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gate: { flex: 1, justifyContent: 'center', paddingBottom: 60 },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  h1: { fontSize: 28, fontWeight: '700', marginBottom: 4 },
  h2: { fontSize: 19, fontWeight: '700', marginTop: 4 },
  h3: { fontSize: 16, fontWeight: '700' },
  section: { gap: 4 },
  p: { fontSize: 16, lineHeight: 23, color: TONE.text },
  card: { backgroundColor: TONE.card, borderRadius: RADIUS.card, padding: 18, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 18 },
  rowDetail: { fontSize: 14, color: TONE.muted },
  resetText: { fontSize: 18, color: '#B5654A', textAlign: 'center', paddingVertical: 6 },
  linkNote: { fontSize: 14, lineHeight: 19, color: TONE.muted, textAlign: 'center' },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  lang: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill, backgroundColor: TONE.bgAlt },
  langOn: { backgroundColor: TONE.play },
  langText: { fontSize: 16 },
  langTextOn: { color: TONE.card, fontWeight: '700' },
  version: { fontSize: 14, color: TONE.muted, marginTop: 6 },
});
