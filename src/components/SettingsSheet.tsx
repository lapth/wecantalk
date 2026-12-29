import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '../i18n';
import { CLAUDE_MODELS, VOICES, type Automatic, type ClaudeConfig } from '../settings';
import type { Sky } from '../sky';
import { UI_LANGUAGES } from '../strings';
import type { Speaker } from '../useSpeaker';
import { KeyField, Suggestions, Toggle } from './fields';
import { Chevron, Choices, Section, Sheet, Text } from './ui';
import { VoiceSettings } from './VoiceSettings';

/** Google's terms for ML Kit ask for these exact words. */
const GOOGLE_DISCLAIMER =
  'THIS SERVICE MAY CONTAIN TRANSLATIONS POWERED BY GOOGLE. GOOGLE DISCLAIMS ALL WARRANTIES RELATED TO THE TRANSLATIONS, EXPRESS OR IMPLIED, INCLUDING ANY WARRANTIES OF ACCURACY, RELIABILITY, AND ANY IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.';

type Props = {
  visible: boolean;
  onClose: () => void;
  sky: Sky;
  automatic: Automatic;
  onAutomaticChange: (automatic: Automatic) => Promise<void>;
  claude: ClaudeConfig;
  onClaudeChange: (claude: ClaudeConfig) => Promise<void>;
  speaker: Speaker;
};

export function SettingsSheet({ visible, onClose, sky, automatic, onAutomaticChange, claude, onClaudeChange, speaker }: Props) {
  const { s, uiLanguage, setUiLanguage } = useI18n();
  const [failed, setFailed] = useState(false);
  const save = async (saving: Promise<void>) => {
    try {
      await saving;
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  const soft = { color: sky.soft };

  const nameOf = (list: readonly { id: string; name: string }[], id: string) => list.find((item) => item.id === id)?.name ?? id;
  const voice = speaker.config;

  return (
    <Sheet title={s.settingsTitle} visible={visible} onClose={onClose} sky={sky}>
      <Text style={[styles.label, soft]}>{s.uiLanguage}</Text>
      <Choices options={UI_LANGUAGES} selected={uiLanguage} onSelect={setUiLanguage} ink={sky.ink} />

      <View style={styles.toggles}>
        <Toggle
          sky={sky}
          label={s.autoTranslate}
          note={s.autoTranslateNote}
          value={automatic.translate}
          onChange={(translate) => save(onAutomaticChange({ ...automatic, translate }))}
        />
        <Toggle
          sky={sky}
          label={s.autoRead}
          note={s.autoReadNote}
          value={automatic.read}
          onChange={(read) => save(onAutomaticChange({ ...automatic, read }))}
        />
      </View>

      <View style={styles.sections}>
        <Section
          title={s.engine}
          summary={claude.key ? `Claude ${nameOf(CLAUDE_MODELS, claude.model)}` : s.usingOffline}
          sky={sky}>
          <Text style={[styles.intro, soft]}>{claude.key ? s.engineClaude : s.engineOffline}</Text>
          <KeyField
            sky={sky}
            label={s.keyLabel}
            placeholder="sk-ant-..."
            note={s.keyPrivacy}
            value={claude.key}
            onSave={(key) => save(onClaudeChange({ ...claude, key }))}
          />
          <Suggestions
            sky={sky}
            label={s.modelLabel}
            options={CLAUDE_MODELS.map(({ id, name, kind }) => ({ id, name, note: s.models[kind] }))}
            selected={claude.model}
            otherLabel={s.otherModel}
            onSelect={(model) => save(onClaudeChange({ ...claude, model }))}
          />
          <Text style={[styles.label, soft]}>{s.about}</Text>
          <Text style={[styles.aboutText, soft]}>{s.googleNote}</Text>
          <GoogleNotice sky={sky} />
        </Section>
        <Section
          title={s.voiceTitle}
          summary={voice.key ? `ElevenLabs ${nameOf(VOICES, voice.voice)}` : s.usingPhoneVoice}
          sky={sky}>
          <VoiceSettings sky={sky} speaker={speaker} onChange={(next) => save(speaker.setConfig(next))} />
        </Section>
      </View>
      {failed && <Text style={styles.hint}>{s.notSaved}</Text>}
    </Sheet>
  );
}

function GoogleNotice({ sky }: { sky: Sky }) {
  const { s } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.notice, pressed && { opacity: 0.6 }]}>
        <Text style={styles.noticeText}>{s.googleLegal}</Text>
        <Chevron open={open} />
      </Pressable>
      {open && <Text style={[styles.legal, { color: sky.soft }]}>{GOOGLE_DISCLAIMER}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  toggles: { marginTop: 20 },
  sections: { marginTop: 14 },
  intro: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  label: { fontSize: 15, fontWeight: '600', marginTop: 28, marginBottom: 10 },
  hint: { fontSize: 14, lineHeight: 21, marginTop: 12 },
  aboutText: { fontSize: 14, lineHeight: 21 },
  notice: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  noticeText: { flexShrink: 1, fontSize: 14, fontWeight: '600' },
  legal: { fontSize: 12, lineHeight: 18 },
});
