/** The languages of the app's own text; not the ones it translates. */
export type UiLanguage = 'vi' | 'en';

export const UI_LANGUAGES: { code: UiLanguage; name: string }[] = [
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'en', name: 'English' },
];

/** Something to tell the user, kept as a code so that it follows a change of language. */
export type Message = { code: keyof Strings['messages']; detail?: string };

export type Strings = {
  ready: string;
  readyHint: string;
  listening: string;
  listeningUntilPause: string;
  translating: string;
  notHeard: string;
  notRecorded: string;
  retry: string;
  byClaude: (model: string) => string;
  downloading: string;
  messages: {
    notHeard: string;
    microphone: string;
    offlinePack: string;
    error: string;
    badKey: string;
    badModel: string;
    claudeStatus: string;
    claudeRefused: string;
    claudeUnreachable: string;
    noVoice: string;
    badVoiceKey: string;
    voicePlan: string;
    voiceQuota: string;
    badVoice: string;
    voiceStatus: string;
    voiceUnreachable: string;
  };

  start: string;
  stop: string;
  swap: string;
  changeFrom: (language: string) => string;
  changeTo: (language: string) => string;
  sourceText: string;
  edit: string;
  finishEditing: string;
  speak: string;
  stopSpeaking: string;
  close: string;
  done: string;

  languagesTitle: string;
  youSpeak: string;
  translateTo: string;
  editList: string;
  editSources: string;
  editTargets: string;
  sourcesNote: string;
  targetsNote: string;
  search: string;
  noMatch: string;
  download: string;
  downloadFailed: string;

  settingsTitle: string;
  uiLanguage: string;
  autoTranslate: string;
  autoTranslateNote: string;
  autoRead: string;
  autoReadNote: string;
  engine: string;
  usingOffline: string;
  usingPhoneVoice: string;
  engineOffline: string;
  engineClaude: string;
  models: { haiku: string; sonnet: string; opus: string };
  modelLabel: string;
  otherModel: string;
  keyLabel: string;
  keyPrivacy: string;
  saveKey: string;
  removeKey: string;
  notSaved: string;

  voiceTitle: string;
  voicePhone: string;
  voiceOnline: string;
  voiceKeyLabel: string;
  voiceKeyPrivacy: string;
  voiceLabel: string;
  voices: { talia: string; maisie: string; alicia: string; florence: string };
  otherVoice: string;
  voiceModelLabel: string;
  voiceModels: { turbo: string; best: string; flash: string };
  stability: string;
  stabilityNote: string;
  similarity: string;
  similarityNote: string;
  speed: string;
  less: (name: string) => string;
  more: (name: string) => string;
  tryVoice: string;
  voiceSample: string;

  about: string;
  googleNote: string;
  googleLegal: string;
};

const vi: Strings = {
  ready: 'Chạm để nói',
  readyHint: 'Nói càng to, sóng càng cao',
  listening: 'Đang nghe',
  listeningUntilPause: 'Đang nghe, ngừng 3 giây để dịch',
  translating: 'Đang dịch…',
  notHeard: 'Tôi chưa nghe rõ',
  notRecorded: 'Chưa ghi âm được',
  retry: 'Thử lại',
  byClaude: (model) => `Dịch bởi Claude ${model}`,
  downloading: 'Đang tải gói dịch offline…',
  messages: {
    notHeard: 'Đưa điện thoại lại gần hơn rồi chạm để nói lại.',
    microphone: 'Hãy cho phép dùng micro trong phần Cài đặt của máy.',
    offlinePack: 'Chưa dịch được. Hãy kết nối mạng để tải gói ngôn ngữ.',
    error: 'Có lỗi',
    badKey: 'API key Claude không đúng, đã dịch offline',
    badModel: 'Không có model này, đã dịch offline',
    claudeStatus: 'Claude báo lỗi, đã dịch offline',
    claudeRefused: 'Claude không dịch được câu này, đã dịch offline',
    claudeUnreachable: 'Không kết nối được Claude, đã dịch offline',
    noVoice: 'Máy chưa có giọng đọc cho ngôn ngữ này. Hãy cài thêm trong phần Chuyển văn bản thành giọng nói của máy.',
    badVoiceKey: 'API key ElevenLabs không đúng hoặc thiếu quyền, đang dùng giọng của máy',
    voicePlan: 'Giọng này cần gói ElevenLabs trả phí, đang dùng giọng của máy',
    voiceQuota: 'Đã hết lượt đọc ElevenLabs, đang dùng giọng của máy',
    badVoice: 'Không có giọng ElevenLabs này, đang dùng giọng của máy',
    voiceStatus: 'ElevenLabs báo lỗi, đang dùng giọng của máy',
    voiceUnreachable: 'Không kết nối được ElevenLabs, đang dùng giọng của máy',
  },

  start: 'Bắt đầu nói',
  stop: 'Dừng và dịch',
  swap: 'Đổi chiều dịch',
  changeFrom: (language) => `Bạn nói ${language}, đổi ngôn ngữ`,
  changeTo: (language) => `Dịch sang ${language}, đổi ngôn ngữ`,
  sourceText: 'Văn bản gốc',
  edit: 'Sửa văn bản gốc',
  finishEditing: 'Xong, dịch lại',
  speak: 'Đọc bản dịch',
  stopSpeaking: 'Dừng đọc',
  close: 'Đóng',
  done: 'Xong',

  languagesTitle: 'Ngôn ngữ dịch',
  youSpeak: 'Bạn nói',
  translateTo: 'Dịch sang',
  editList: 'Thêm hoặc xóa',
  editSources: 'Ngôn ngữ bạn nói',
  editTargets: 'Ngôn ngữ dịch sang',
  sourcesNote: 'Ngôn ngữ mới cần tải model nghe một lần, sau đó dùng không cần mạng. Bỏ chọn để xóa.',
  targetsNote: 'Chạm để thêm, bỏ chọn để xóa. Gói dịch offline được tải khi bạn dùng ngôn ngữ đó lần đầu.',
  search: 'Tìm ngôn ngữ',
  noMatch: 'Không tìm thấy ngôn ngữ này',
  download: 'Tải khoảng 35 MB',
  downloadFailed: 'Tải lỗi, chạm để thử lại',

  settingsTitle: 'Cài đặt',
  uiLanguage: 'Ngôn ngữ giao diện',
  autoTranslate: 'Tự động dịch',
  autoTranslateNote: 'Dịch khi bạn ngừng nói 3 giây',
  autoRead: 'Tự động đọc',
  autoReadNote: 'Đọc bản dịch thành tiếng ngay khi dịch xong',
  engine: 'Dịch',
  usingOffline: 'Offline trên máy',
  usingPhoneVoice: 'Giọng của máy',
  engineOffline:
    'Đang dịch offline, không cần mạng. Thêm API key của Claude (từ platform.claude.com) để bản dịch tự nhiên hơn khi có mạng.',
  engineClaude: 'Dùng Claude khi có mạng, tự chuyển sang offline khi mất mạng.',
  models: {
    haiku: 'Rẻ nhất, dùng mặc định',
    sonnet: 'Cân bằng giữa chất lượng và chi phí',
    opus: 'Kỹ nhất, chi phí cao nhất',
  },
  modelLabel: 'Model Claude',
  otherModel: 'Nhập ID model khác',
  keyLabel: 'API key Claude',
  keyPrivacy: 'Key được lưu mã hóa trên máy. Chỉ văn bản được gửi tới Anthropic, âm thanh thì không.',
  saveKey: 'Lưu',
  removeKey: 'Xóa key',
  notSaved: 'Không lưu được cài đặt trên máy này.',

  voiceTitle: 'Giọng đọc',
  voicePhone:
    'Đang dùng giọng có sẵn của máy, không cần mạng. Thêm API key của ElevenLabs (từ elevenlabs.io) để có giọng tự nhiên hơn khi có mạng.',
  voiceOnline: 'Dùng ElevenLabs khi có mạng, tự chuyển sang giọng của máy khi mất mạng.',
  voiceKeyLabel: 'API key ElevenLabs',
  voiceKeyPrivacy:
    'Key được lưu mã hóa trên máy. Bản dịch được gửi tới ElevenLabs khi bạn bấm đọc. Các giọng gợi ý cần gói trả phí.',
  voiceLabel: 'Giọng ElevenLabs',
  voices: {
    talia: 'Nữ, ấm và nhẹ nhàng, dùng mặc định',
    maisie: 'Nữ, thân thiện, gần gũi',
    alicia: 'Nữ, chỉn chu như phát thanh viên',
    florence: 'Nữ, giọng kể chuyện',
  },
  otherVoice: 'Nhập ID giọng khác',
  voiceModelLabel: 'Model ElevenLabs',
  voiceModels: {
    turbo: 'Tự nhiên và nhanh, dùng mặc định',
    best: 'Hay nhất, chậm hơn',
    flash: 'Rẻ nhất',
  },
  stability: 'Độ ổn định',
  stabilityNote: 'Thấp thì biểu cảm, cao thì đều giọng',
  similarity: 'Độ giống giọng gốc',
  similarityNote: 'Cao thì sát giọng gốc hơn',
  speed: 'Tốc độ đọc',
  less: (name) => `Giảm ${name.toLowerCase()}`,
  more: (name) => `Tăng ${name.toLowerCase()}`,
  tryVoice: 'Nghe thử',
  voiceSample: 'Xin chào, rất vui được trò chuyện cùng bạn hôm nay.',

  about: 'Về bản dịch offline',
  googleNote: 'Bản dịch offline do Google Translate thực hiện ngay trên máy. Google nhận số liệu về hiệu năng và mức sử dụng.',
  googleLegal: 'Thông báo pháp lý của Google (tiếng Anh)',
};

const en: Strings = {
  ready: 'Tap to speak',
  readyHint: 'The louder you speak, the higher the waves',
  listening: 'Listening',
  listeningUntilPause: 'Listening, pause for 3 seconds to translate',
  translating: 'Translating…',
  notHeard: "I didn't catch that",
  notRecorded: "Couldn't record",
  retry: 'Try again',
  byClaude: (model) => `Translated by Claude ${model}`,
  downloading: 'Downloading offline translation…',
  messages: {
    notHeard: 'Hold the phone closer, then tap to speak again.',
    microphone: "Allow the microphone for this app in your phone's settings.",
    offlinePack: "Couldn't translate. Connect to the internet to download the language.",
    error: 'Something went wrong',
    badKey: 'Claude API key is not valid. Translated offline',
    badModel: 'There is no such model. Translated offline',
    claudeStatus: 'Claude returned an error. Translated offline',
    claudeRefused: "Claude couldn't translate this. Translated offline",
    claudeUnreachable: "Couldn't reach Claude. Translated offline",
    noVoice: "This phone has no voice for this language. Add one in the phone's text-to-speech settings.",
    badVoiceKey: "ElevenLabs API key is not valid or lacks permission. Using the phone's voice",
    voicePlan: "This voice needs a paid ElevenLabs plan. Using the phone's voice",
    voiceQuota: "Your ElevenLabs credits are used up. Using the phone's voice",
    badVoice: "ElevenLabs has no such voice. Using the phone's voice",
    voiceStatus: "ElevenLabs returned an error. Using the phone's voice",
    voiceUnreachable: "Couldn't reach ElevenLabs. Using the phone's voice",
  },

  start: 'Start speaking',
  stop: 'Stop and translate',
  swap: 'Swap languages',
  changeFrom: (language) => `You speak ${language}, change language`,
  changeTo: (language) => `Translate to ${language}, change language`,
  sourceText: 'Original text',
  edit: 'Edit the original text',
  finishEditing: 'Done, translate again',
  speak: 'Read the translation aloud',
  stopSpeaking: 'Stop speaking',
  close: 'Close',
  done: 'Done',

  languagesTitle: 'Translation languages',
  youSpeak: 'You speak',
  translateTo: 'Translate to',
  editList: 'Add or remove',
  editSources: 'Languages you speak',
  editTargets: 'Target languages',
  sourcesNote: 'A new language needs one download of its speech model, then works offline. Uncheck a language to remove it.',
  targetsNote: 'Tap to add, uncheck to remove. Offline translation is downloaded the first time you use a language.',
  search: 'Search languages',
  noMatch: 'No such language',
  download: 'Download, about 35 MB',
  downloadFailed: 'Download failed, tap to retry',

  settingsTitle: 'Settings',
  uiLanguage: 'App language',
  autoTranslate: 'Translate automatically',
  autoTranslateNote: 'When you pause for 3 seconds',
  autoRead: 'Read aloud automatically',
  autoReadNote: 'As soon as a translation is ready',
  engine: 'Translation',
  usingOffline: 'Offline on this phone',
  usingPhoneVoice: "The phone's voice",
  engineOffline:
    'Translating offline, no internet needed. Add a Claude API key (from platform.claude.com) for more natural translations when online.',
  engineClaude: 'Uses Claude when online and switches to offline translation without internet.',
  models: {
    haiku: 'Lowest cost, the default',
    sonnet: 'Balances quality and cost',
    opus: 'Most thorough, highest cost',
  },
  modelLabel: 'Claude model',
  otherModel: 'Another model ID',
  keyLabel: 'Claude API key',
  keyPrivacy: 'The key is stored encrypted on this phone. Only text is sent to Anthropic, never audio.',
  saveKey: 'Save',
  removeKey: 'Remove key',
  notSaved: "Couldn't save the settings on this phone.",

  voiceTitle: 'Read aloud',
  voicePhone:
    "Using the phone's own voice, no internet needed. Add an ElevenLabs API key (from elevenlabs.io) for a more natural voice when online.",
  voiceOnline: "Uses ElevenLabs when online and switches to the phone's voice without internet.",
  voiceKeyLabel: 'ElevenLabs API key',
  voiceKeyPrivacy:
    'The key is stored encrypted on this phone. The translation is sent to ElevenLabs to be read aloud. The suggested voices need a paid plan.',
  voiceLabel: 'ElevenLabs voice',
  voices: {
    talia: 'Female, warm and soft, the default',
    maisie: 'Female, friendly and casual',
    alicia: 'Female, polished like a news anchor',
    florence: 'Female, a storyteller',
  },
  otherVoice: 'Another voice ID',
  voiceModelLabel: 'ElevenLabs model',
  voiceModels: {
    turbo: 'Natural and fast, the default',
    best: 'Best quality, slower',
    flash: 'Lowest cost',
  },
  stability: 'Stability',
  stabilityNote: 'Low is expressive, high is even',
  similarity: 'Similarity',
  similarityNote: 'High is closer to the original voice',
  speed: 'Speaking speed',
  less: (name) => `Decrease ${name.toLowerCase()}`,
  more: (name) => `Increase ${name.toLowerCase()}`,
  tryVoice: 'Try the voice',
  voiceSample: "Hello, it's lovely to talk with you today.",

  about: 'About offline translation',
  googleNote: 'Offline translation is done on this device by Google Translate. Google receives performance and usage data.',
  googleLegal: "Google's legal notice",
};

export const STRINGS: Record<UiLanguage, Strings> = { vi, en };
