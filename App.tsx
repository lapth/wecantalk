import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, Keyboard, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsSheet } from './src/components/SettingsSheet';
import { LanguageSheet } from './src/components/LanguageSheet';
import { SourceText } from './src/components/SourceText';
import { glass, Icon, readingStyle, Text } from './src/components/ui';
import { I18nProvider, useI18n } from './src/i18n';
import { RecordButton } from './src/scene/RecordButton';
import { Scene } from './src/scene/Scene';
import { SCENE_WIDTH, useTide } from './src/scene/useTide';
import { CLAUDE_MODELS } from './src/settings';
import { useSky, type Sky } from './src/sky';
import { useSpeaker, type Speaker } from './src/useSpeaker';
import { useTranslator } from './src/useTranslator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <I18nProvider>
        <TranslatorScreen />
      </I18nProvider>
    </SafeAreaProvider>
  );
}

function TranslatorScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [sheet, setSheet] = useState<'language' | 'settings' | null>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const sky = useSky();
  const { s, say, languageName } = useI18n();
  const t = useTranslator();
  const speaker = useSpeaker();
  const { translation } = t;
  const latest = useRef({ speaker, automatic: t.automatic, to: t.pair.to });
  useEffect(() => {
    latest.current = { speaker, automatic: t.automatic, to: t.pair.to };
  });
  useEffect(() => {
    if (!translation) return;
    const { automatic, to } = latest.current;
    if (automatic.read) latest.current.speaker.speak(translation.text, to);
    // Another text, or none because the user speaks again.
    return () => latest.current.speaker.stop();
  }, [translation]);
  const { committed, partial } = t.transcript;
  const original = [committed, partial].filter(Boolean).join(' ');
  const recording = t.phase === 'recording';
  const idle = t.phase === 'idle';
  const waiting = t.phase === 'starting' || t.phase === 'finishing' || t.translating;

  const tide = useTide(t.phase, idle && Boolean(committed) && !t.translating);
  const pressed = useSharedValue(0);
  const scale = width / SCENE_WIDTH;
  const surface = Math.round(height * 0.545);

  // The original is written in the sky, above the sun; the translation in the sea.
  const skyRegion = { top: insets.top + 82, height: surface - 128 * scale - (insets.top + 82) };
  const seaTop = surface + 108 * scale;
  const soft = { color: sky.soft };

  let status = '';
  if (t.translation?.notice) status = say(t.translation.notice);
  else if (t.translation?.engine === 'claude') {
    status = s.byClaude(CLAUDE_MODELS.find((m) => m.id === t.translation?.model)?.name ?? t.translation.model ?? '');
  } else if (!t.translation && t.downloading && idle) status = s.downloading;

  const byGoogle = t.translation?.engine === 'offline';
  const voiceNotice = t.translation && speaker.notice ? say(speaker.notice) : '';
  const footer = insets.bottom + Math.max(footerHeight, 20);

  let title = s.ready;
  if (t.error) title = t.error.code === 'notHeard' ? s.notHeard : s.notRecorded;
  else if (!idle) title = '';

  let hint = s.readyHint;
  if (t.error) hint = say(t.error);
  else if (recording) hint = t.automatic.translate ? s.listeningUntilPause : s.listening;
  else if (t.translating) hint = s.translating;
  else if (!idle) hint = '';

  const from = languageName(t.pair.from);
  const to = languageName(t.pair.to);
  const canSwap = t.lists.sources.includes(t.pair.to) && t.lists.targets.includes(t.pair.from);
  const locked = !t.ready || !idle;

  return (
    <View style={[styles.fill, { backgroundColor: sky.sea[3] }]}>
      <Scene
        width={width}
        height={height}
        surface={surface}
        sky={sky}
        tide={tide}
        icon={recording ? 'stop' : waiting ? 'wait' : 'microphone'}
        pressed={pressed}
      />

      {/* A tap outside the text ends editing. */}
      <Pressable accessible={false} onPress={Keyboard.dismiss} style={StyleSheet.absoluteFill} />

      <View pointerEvents="box-none" style={[styles.region, skyRegion]}>
        {idle && committed ? (
          <SourceText text={committed} maxHeight={skyRegion.height} sky={sky} onChange={t.editTranscript} />
        ) : original ? (
          <Reading length={original.length} follow>
            {committed}
            {partial ? <Text style={styles.partial}>{`${committed ? ' ' : ''}${partial}`}</Text> : null}
          </Reading>
        ) : (
          <Text style={styles.title}>{title}</Text>
        )}
      </View>

      <RecordButton
        width={width}
        surface={surface}
        tide={tide}
        pressed={pressed}
        phase={t.phase}
        disabled={!t.ready}
        onPress={recording ? t.stop : t.start}
      />

      <View style={[styles.region, { top: seaTop, bottom: footer + 32 }]}>
        {t.translation ? (
          <View style={styles.translation}>
            <Reading key={t.translation.text} length={t.translation.text.length} strong>
              {t.translation.text}
            </Reading>
            <SpeakButton
              state={speaker.state}
              sky={sky}
              onPress={() =>
                speaker.state === 'idle' ? speaker.speak(t.translation!.text, t.pair.to) : speaker.stop()
              }
            />
          </View>
        ) : (
          <>
            <Text accessibilityLiveRegion="polite" style={[styles.hint, soft]}>
              {hint}
            </Text>
            {recording && <Timer />}
            {t.canRetry && (
              <Pressable
                accessibilityRole="button"
                onPress={t.retry}
                style={[styles.retry, { backgroundColor: sky.orb[1] }]}>
                <Text style={[styles.retryText, { color: sky.ink }]}>{s.retry}</Text>
              </Pressable>
            )}
          </>
        )}
      </View>
      <View
        onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
        style={[styles.status, { bottom: insets.bottom + 20 }]}>
        {byGoogle && (
          // Google's terms for ML Kit: their own image, unaltered, with every translation.
          <Image source={require('./assets/google-translate.png')} accessibilityLabel="Powered by Google Translate" />
        )}
        {status ? (
          <Text accessibilityLiveRegion="polite" style={[styles.statusText, soft]}>
            {status}
          </Text>
        ) : null}
        {voiceNotice ? (
          <Text accessibilityLiveRegion="polite" style={[styles.statusText, soft]}>
            {voiceNotice}
          </Text>
        ) : null}
      </View>

      <View style={[styles.header, { top: insets.top + 12 }, locked && { opacity: 0.45 }]}>
        <View style={styles.pair}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.changeFrom(from)}
            disabled={locked}
            onPress={() => setSheet('language')}
            style={[styles.pairSide, { paddingLeft: 18, paddingRight: 4 }]}>
            <Text style={styles.pairText}>{from}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.swap}
            accessibilityState={{ disabled: locked || !canSwap }}
            disabled={locked || !canSwap}
            onPress={() => t.setPair({ from: t.pair.to, to: t.pair.from })}
            style={[styles.swap, !canSwap && { opacity: 0.4 }]}>
            <Icon path="M4 9H19L15 5M20 15H5L9 19" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.changeTo(to)}
            disabled={locked}
            onPress={() => setSheet('language')}
            style={[styles.pairSide, { paddingLeft: 4, paddingRight: 18 }]}>
            <Text style={styles.pairText}>{to}</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={s.settingsTitle}
          disabled={locked}
          onPress={() => setSheet('settings')}
          style={styles.round}>
          <Icon path="M4 8H13.4M18.6 8H20M4 16H5.4M10.6 16H20M13.4 8A2.6 2.6 0 1 0 18.6 8A2.6 2.6 0 1 0 13.4 8M5.4 16A2.6 2.6 0 1 0 10.6 16A2.6 2.6 0 1 0 5.4 16" />
        </Pressable>
      </View>

      <LanguageSheet
        visible={sheet === 'language'}
        onClose={() => setSheet(null)}
        sky={sky}
        pair={t.pair}
        onPairChange={t.setPair}
        lists={t.lists}
        onListsChange={t.setLists}
      />
      <SettingsSheet
        visible={sheet === 'settings'}
        onClose={() => {
          speaker.stop();
          setSheet(null);
        }}
        sky={sky}
        automatic={t.automatic}
        onAutomaticChange={t.setAutomatic}
        claude={t.claude}
        onClaudeChange={t.setClaude}
        speaker={speaker}
      />
    </View>
  );
}

type ReadingProps = {
  length: number;
  strong?: boolean;
  /** Keep the newest words in view. */
  follow?: boolean;
  children: ReactNode;
};

/** Text that gets smaller as it gets longer, then scrolls. */
function Reading({ length, strong, follow, children }: ReadingProps) {
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <ScrollView
      ref={scroll}
      showsVerticalScrollIndicator={false}
      onContentSizeChange={() => follow && scroll.current?.scrollToEnd({ animated: true })}>
      <Text selectable style={[readingStyle(length), strong && styles.strong]}>
        {children}
      </Text>
    </ScrollView>
  );
}

type SpeakButtonProps = { state: Speaker['state']; sky: Sky; onPress: () => void };

function SpeakButton({ state, sky, onPress }: SpeakButtonProps) {
  const { s } = useI18n();
  const active = state !== 'idle';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? s.stopSpeaking : s.speak}
      accessibilityState={{ busy: state === 'loading' }}
      hitSlop={4}
      onPress={onPress}
      style={[styles.speak, active && { backgroundColor: sky.orb[1], borderColor: sky.orb[1] }]}>
      {state === 'loading' ? (
        <ActivityIndicator size="small" color={sky.ink} />
      ) : active ? (
        <Icon path="M7 7H17V17H7Z" color={sky.ink} />
      ) : (
        <Icon path="M4 9.5V14.5H7.5L12 18.5V5.5L7.5 9.5H4M15.5 9C17.2 10.7 17.2 13.3 15.5 15M18 6.5C21 9.5 21 14.5 18 17.5" />
      )}
    </Pressable>
  );
}

/** How long the recording is, from when this appears. */
function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <Text style={styles.timer}>
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </Text>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  region: { position: 'absolute', left: 24, right: 24 },
  title: { fontSize: 36, lineHeight: 44, fontWeight: '600', letterSpacing: -0.7 },
  translation: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  speak: { ...glass, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  strong: { fontWeight: '600' },
  partial: { color: 'rgba(255,255,255,0.72)' },
  hint: { fontSize: 21, lineHeight: 29, fontWeight: '500' },
  timer: { fontSize: 44, lineHeight: 54, fontWeight: '500', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  status: { position: 'absolute', left: 24, right: 24, gap: 8 },
  statusText: { fontSize: 14, lineHeight: 20 },
  retry: { alignSelf: 'flex-start', height: 48, paddingHorizontal: 22, borderRadius: 24, justifyContent: 'center', marginTop: 16 },
  retryText: { fontSize: 16, fontWeight: '600' },
  header: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  pair: { ...glass, flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 24 },
  pairSide: { height: 46, justifyContent: 'center' },
  pairText: { fontSize: 15, fontWeight: '600' },
  swap: { width: 40, height: 46, alignItems: 'center', justifyContent: 'center' },
  round: { ...glass, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
