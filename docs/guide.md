# WeCanTalk user guide

[Tiếng Việt](huong-dan.md)

Speak to your phone: WeCanTalk shows what you said and its translation, and reads the translation aloud if you like. It's made for talking to people when you travel, and for learning a language.

It works right away, **with no account and no API key**. Keys only make the translation and the voice more natural when you're online.

## Install

You need Android 7 or later on a 64-bit ARM phone (most phones since 2017).

1. Download the APK on your phone and open it.
2. If asked, allow installing apps from this source.
3. Open the app, tap the sun and allow the microphone.

If a Samsung phone blocks the install, turn off **Settings → Security and privacy → Auto Blocker**, install, then turn it back on.

## Translate a sentence

1. Pick the languages at the top: the one you speak on the left, the one to translate to on the right.
2. Tap the sun and speak.
3. Tap again to stop. The translation appears below.
4. Tap the speaker button to hear it.

If a word was misheard, tap the pencil beside the original text, correct it, then tap the check mark to translate again.

## When you travel

Do this before you leave, on Wi-Fi. For a trip to Japan:

1. Tap a language name at the top. Under **You speak**, tap **Add or remove** and choose Japanese (about 35 MB). The app can then hear the other person too.
2. Choose **English → Japanese** and translate one sentence. The first time, the app downloads offline translation (about 30 MB per language).
3. Tap the two-way arrow for **Japanese → English** and try again.
4. Turn on airplane mode and test both directions and the speaker button. If that works, you're ready to go without internet.

If you've added a Claude key, remove it while you do steps 2 and 3. When online, the app translates with Claude, so it doesn't download offline translation.

In a conversation: speak, let the other person listen, tap the two-way arrow, then let them speak.

- A dimmed arrow means the other language isn't in your **You speak** list yet.
- The app hears 50 languages and translates to 59. A few can be translated to but not heard.
- Translations can be wrong. Don't rely on them alone for medical, legal or emergency matters.

## When you learn a language

- **Learn how to say it:** speak your own language, read the translation, tap the speaker and repeat. Lower **Speaking speed** in Settings if it's too fast.
- **Practise pronunciation:** swap the languages and speak the foreign one. The text shows what the app heard. Take it as a hint, not a score.

## Translate and read automatically

Tap the settings button at the top right. Both are off at first:

- **Translate automatically:** translates when you pause for 3 seconds, without a second tap.
- **Read aloud automatically:** reads each translation as soon as it's ready.

## Add a Claude key (better translation)

You pay for what you use. This account is separate from a Claude Pro or Max plan.

1. Sign up at [platform.claude.com](https://platform.claude.com).
2. Go to [Settings → Billing](https://platform.claude.com/settings/billing) and tap **Buy credits**. Credits expire after a year and aren't refunded, so start small.
3. We suggest setting a monthly maximum under [Spend limits](https://platform.claude.com/settings/spend-limits).
4. Go to **API keys**, tap **Create key** and copy the text that starts with `sk-ant-` right away. It's shown only once.
5. In the app: **Settings → Translation → Claude API key**, paste the key and tap **Save**.

Keep **Haiku 5.5** for low cost and speed. With it, 1 USD translates roughly 10,000 short sentences or more.

## Add an ElevenLabs key (better voice)

There's a free plan with about 10,000 characters a month (around 100 sentences), for non-commercial use.

1. Sign up at [elevenlabs.io](https://elevenlabs.io).
2. Open [API Keys](https://elevenlabs.io/app/developers/api-keys) and create a key. If you restrict it, allow **Text to Speech**.
3. Copy the text that starts with `sk_` right away. Don't copy the key's ID, which won't work.
4. In the app: **Settings → Read aloud → ElevenLabs API key**, paste the key and tap **Save**.
5. Choose a voice and tap **Try the voice**.

**On the free plan you have to create your own voice**, because the voices suggested in the app need a paid plan:

1. On elevenlabs.io, open **Voices → Voice Design**.
2. Describe the voice, for example: *A warm, calm woman, about 35 years old, natural conversational tone.*
3. Pick the one you like and save it.
4. In **My Voices**, tap the three dots beside it and choose **Copy voice ID**.
5. Paste it into **Another voice ID** in the app and tap **Save**.

## Keep your keys safe

- Never send a key to anyone or post a screenshot that shows one. Whoever has it can spend your money.
- If a key leaks, delete it on the site where you made it and create another.
- Before you lend or sell your phone, tap **Remove key** in the app.

## Where your data goes

| Data | Where it's processed |
|---|---|
| Your voice | Only on your phone |
| Original text, translated offline | On your phone. Google receives performance and usage data |
| Original text, with a Claude key and internet | Sent to Anthropic |
| Translation read aloud with an ElevenLabs key | Sent to ElevenLabs |
| Your keys | Stored encrypted on your phone, sent only to the service each belongs to |

## If you see a message

When Claude or ElevenLabs fails, the app switches to offline translation or the phone's voice by itself.

| Message | What to do |
|---|---|
| Hold the phone closer | Speak nearer the microphone, and check that the language you speak is selected |
| Allow the microphone | Turn on the microphone permission in the phone's settings |
| Connect to the internet to download the language | Go online and translate once |
| This phone has no voice for this language | Add a voice in the phone's text-to-speech settings |
| Claude API key is not valid | Create a new key and enter it again |
| Claude returned an error | Often no credits left, or too many requests. Check the Billing page |
| ElevenLabs API key is not valid or lacks permission | The key must start with `sk_` and allow Text to Speech |
| This voice needs a paid ElevenLabs plan | Create your own voice as above, or upgrade |
| Your ElevenLabs credits are used up | Wait for next month or upgrade |
