package expo.modules.speechtranslator

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Process
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors
import kotlin.math.sqrt
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.async
import kotlinx.coroutines.withContext

private const val SAMPLE_RATE = 16_000
private const val CHUNK = SAMPLE_RATE / 10 // 100 ms
private const val THREADS = 2 // more doesn't help on phones, which have few big cores

class SpeechTranslatorModule : Module() {
  // Everything that touches TinyASR runs on this one thread.
  private val engine = Executors.newSingleThreadExecutor().asCoroutineDispatcher()
  private val scope = CoroutineScope(SupervisorJob() + engine)
  private var models = 0L
  private var loadedPack = ""

  @Volatile private var listening = false
  private var recording: Deferred<String>? = null

  private val packs by lazy { SpeechPacks(appContext.reactContext ?: throw Exceptions.ReactContextLost()) }

  override fun definition() = ModuleDefinition {
    Name("SpeechTranslator")

    Events("onTranscript", "onLevel", "onDownload")

    AsyncFunction("installedSpeechModels") Coroutine { -> withContext(Dispatchers.IO) { packs.installed() } }

    AsyncFunction("downloadSpeechModel") Coroutine { pack: String, url: String ->
      withContext(Dispatchers.IO) {
        packs.download(pack, url) { sendEvent("onDownload", mapOf("pack" to pack, "progress" to it)) }
      }
    }

    AsyncFunction("removeSpeechModel") Coroutine { pack: String ->
      withContext(engine) { packs.remove(pack) }
    }

    /** Loads a speech model ahead of time, so recording starts at once. */
    AsyncFunction("loadSpeechModel") Coroutine { pack: String ->
      withContext(engine) { load(pack) }
    }

    AsyncFunction("startListening") Coroutine { pack: String, language: String ->
      check(!listening) { "Already listening" }
      listening = true
      try {
        val (session, recorder) = withContext(engine) {
          load(pack)
          val session = TinyAsr.sessionNew(models, language)
          try {
            session to openMicrophone()
          } catch (e: Throwable) {
            TinyAsr.sessionFree(session)
            throw e
          }
        }
        recording = scope.async { listen(session, recorder) }
      } catch (e: Throwable) {
        listening = false
        throw e
      }
    }

    /** Stops and returns the final text. */
    AsyncFunction("stopListening") Coroutine { ->
      listening = false
      val text = recording?.await() ?: ""
      recording = null
      text
    }

    AsyncFunction("isOfflineTranslationReady") Coroutine { from: String, to: String ->
      OfflineTranslator.isReady(from, to)
    }

    AsyncFunction("prepareOfflineTranslation") Coroutine { from: String, to: String ->
      OfflineTranslator.prepare(from, to)
      Unit
    }

    AsyncFunction("translateOffline") Coroutine { text: String, from: String, to: String ->
      OfflineTranslator.translate(text, from, to)
    }

    OnDestroy {
      listening = false
      engine.executor.execute { unload() } // after a running recording has ended
      engine.close()
    }
  }

  private fun load(pack: String) {
    if (loadedPack == pack) return
    unload()
    models = packs.load(pack, THREADS)
    loadedPack = pack
  }

  private fun unload() {
    if (models != 0L) TinyAsr.free(models)
    models = 0L
    loadedPack = ""
  }

  @SuppressLint("MissingPermission") // JS asks for it first; without it this throws
  private fun openMicrophone(): AudioRecord {
    val format = AudioFormat.Builder()
      .setSampleRate(SAMPLE_RATE)
      .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
      .setEncoding(AudioFormat.ENCODING_PCM_FLOAT)
      .build()
    val recorder = AudioRecord.Builder()
      .setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
      .setAudioFormat(format)
      .setBufferSizeInBytes(SAMPLE_RATE * 4 * 5) // 5 s, so a slow moment loses no audio
      .build()
    try {
      recorder.startRecording()
      check(recorder.recordingState == AudioRecord.RECORDSTATE_RECORDING) { "The microphone is in use" }
    } catch (e: Throwable) {
      recorder.release()
      throw e
    }
    return recorder
  }

  /** Runs until [listening] turns false; returns the final text. */
  private fun listen(session: Long, recorder: AudioRecord): String {
    Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_DISPLAY)
    val transcript = Transcript()
    val chunk = FloatArray(CHUNK)
    try {
      while (listening) {
        val n = recorder.read(chunk, 0, CHUNK, AudioRecord.READ_BLOCKING)
        check(n >= 0) { "The microphone stopped working ($n)" }
        sendEvent("onLevel", mapOf("level" to level(chunk, n)))
        update(transcript, TinyAsr.sessionPush(session, chunk, n))
      }
      // Audio recorded but not read yet, when recognition was running behind.
      recorder.stop()
      while (true) {
        val n = recorder.read(chunk, 0, CHUNK, AudioRecord.READ_NON_BLOCKING)
        if (n <= 0) break
        TinyAsr.sessionPush(session, chunk, n).also { transcript.apply(it) }
      }
      transcript.apply(TinyAsr.sessionFinish(session))
      return transcript.committed
    } finally {
      listening = false
      recorder.release()
      TinyAsr.sessionFree(session)
    }
  }

  private fun update(transcript: Transcript, events: ByteArray?) {
    if (transcript.apply(events)) {
      sendEvent("onTranscript", mapOf("committed" to transcript.committed, "partial" to transcript.partial))
    }
  }

  /** Loudness for the button animation, 0..1. */
  private fun level(chunk: FloatArray, n: Int): Double {
    if (n == 0) return 0.0
    var sum = 0.0
    for (i in 0 until n) sum += chunk[i] * chunk[i]
    return (sqrt(sum / n) * 8).coerceAtMost(1.0)
  }
}
