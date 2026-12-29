import { StyleSheet, View } from 'react-native';

import { useI18n } from '../i18n';
import { SPEED, VOICE_MODELS, VOICES, type VoiceConfig } from '../settings';
import type { Sky } from '../sky';
import type { Speaker } from '../useSpeaker';
import { KeyField, Stepper, Suggestions } from './fields';
import { GlassButton, Text } from './ui';

type Props = { sky: Sky; speaker: Speaker; onChange: (voice: VoiceConfig) => Promise<void> };

/** How translations are read aloud. What only ElevenLabs uses is shown once there is a key. */
export function VoiceSettings({ sky, speaker, onChange }: Props) {
  const { s, say, uiLanguage } = useI18n();
  const { config, state, notice } = speaker;
  const set = (change: Partial<VoiceConfig>) => onChange({ ...config, ...change });
  return (
    <View>
      <Text style={[styles.intro, { color: sky.soft }]}>{config.key ? s.voiceOnline : s.voicePhone}</Text>
      <KeyField
        sky={sky}
        label={s.voiceKeyLabel}
        placeholder="sk_..."
        note={s.voiceKeyPrivacy}
        value={config.key}
        onSave={(key) => set({ key })}
      />
      {config.key ? (
        <>
          <Suggestions
            sky={sky}
            label={s.voiceLabel}
            options={VOICES.map(({ id, name, kind }) => ({ id, name, note: s.voices[kind] }))}
            selected={config.voice}
            otherLabel={s.otherVoice}
            onSelect={(voice) => set({ voice })}
          />
          <Suggestions
            sky={sky}
            label={s.voiceModelLabel}
            options={VOICE_MODELS.map(({ id, name, kind }) => ({ id, name, note: s.voiceModels[kind] }))}
            selected={config.model}
            otherLabel={s.otherModel}
            onSelect={(model) => set({ model })}
          />
          <Stepper
            sky={sky}
            label={s.stability}
            note={s.stabilityNote}
            value={config.stability}
            onChange={(stability) => set({ stability })}
          />
          <Stepper
            sky={sky}
            label={s.similarity}
            note={s.similarityNote}
            value={config.similarity}
            onChange={(similarity) => set({ similarity })}
          />
        </>
      ) : null}
      <Stepper sky={sky} label={s.speed} value={config.speed} {...SPEED} onChange={(speed) => set({ speed })} />
      <View style={styles.try}>
        <GlassButton
          label={state === 'idle' ? s.tryVoice : s.stopSpeaking}
          onPress={() => (state === 'idle' ? speaker.speak(s.voiceSample, uiLanguage) : speaker.stop())}
        />
      </View>
      {notice && (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>
          {say(notice)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  try: { flexDirection: 'row', marginTop: 14 },
  notice: { fontSize: 14, lineHeight: 21, marginTop: 12 },
});
