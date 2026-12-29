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
  };

  start: string;
  stop: string;
  swap: string;
  changeFrom: (language: string) => string;
  changeTo: (language: string) => string;
  sourceText: string;
  edit: string;
  finishEditing: string;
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
  engine: string;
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
  about: string;
  googleNote: string;
  googleLegal: string;
};

const vi: Strings = {
  ready: 'Chạm để nói',
  readyHint: 'Nói càng to, sóng càng cao',
  listening: 'Đang nghe',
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
  },

  start: 'Bắt đầu nói',
  stop: 'Dừng và dịch',
  swap: 'Đổi chiều dịch',
  changeFrom: (language) => `Bạn nói ${language}, đổi ngôn ngữ`,
  changeTo: (language) => `Dịch sang ${language}, đổi ngôn ngữ`,
  sourceText: 'Văn bản gốc',
  edit: 'Sửa văn bản gốc',
  finishEditing: 'Xong, dịch lại',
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
  engine: 'Bộ dịch',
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
  about: 'Về bản dịch offline',
  googleNote: 'Bản dịch offline do Google Translate thực hiện ngay trên máy. Google nhận số liệu về hiệu năng và mức sử dụng.',
  googleLegal: 'Thông báo pháp lý của Google (tiếng Anh)',
};

const en: Strings = {
  ready: 'Tap to speak',
  readyHint: 'The louder you speak, the higher the waves',
  listening: 'Listening',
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
  },

  start: 'Start speaking',
  stop: 'Stop and translate',
  swap: 'Swap languages',
  changeFrom: (language) => `You speak ${language}, change language`,
  changeTo: (language) => `Translate to ${language}, change language`,
  sourceText: 'Original text',
  edit: 'Edit the original text',
  finishEditing: 'Done, translate again',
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
  engine: 'Translation',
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
  about: 'About offline translation',
  googleNote: 'Offline translation is done on this device by Google Translate. Google receives performance and usage data.',
  googleLegal: "Google's legal notice",
};

export const STRINGS: Record<UiLanguage, Strings> = { vi, en };
