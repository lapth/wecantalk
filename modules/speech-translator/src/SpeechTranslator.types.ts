export type TranscriptEvent = {
  /** Words that no longer change. */
  committed: string;
  /** Words that may still be corrected as more audio arrives. */
  partial: string;
};

export type SpeechTranslatorModuleEvents = {
  onTranscript: (event: TranscriptEvent) => void;
  /** A speech model on its way; progress goes from 0 to 1. */
  onDownload: (event: { pack: string; progress: number }) => void;
  onLevel: (event: { level: number }) => void;
};
