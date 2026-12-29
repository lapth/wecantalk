package expo.modules.speechtranslator

import android.content.res.AssetManager

/** The TinyASR C API (speech_jni.c). Handles are native pointers; not thread-safe. */
internal object TinyAsr {
  init {
    System.loadLibrary("speechtranslator")
  }

  external fun load(assets: AssetManager, model: String, vad: String, threads: Int): Long
  external fun loadFile(model: String, vad: String, threads: Int): Long
  external fun free(models: Long)
  external fun sessionNew(models: Long, lang: String): Long

  /** Feeds 16 kHz mono audio; returns the events it caused, as UTF-8 JSON. */
  external fun sessionPush(session: Long, pcm: FloatArray, n: Int): ByteArray?
  external fun sessionFinish(session: Long): ByteArray?
  external fun sessionFree(session: Long)
}
