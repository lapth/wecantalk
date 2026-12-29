package expo.modules.speechtranslator

import android.content.Context
import java.io.File
import java.io.FilterInputStream
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.GZIPInputStream

private const val ASSETS = "tinyasr"
private const val VAD = "silero_vad.onnx"
private const val EXTENSION = ".tzf"

/** The speech models on this phone: some come with the app, the others are downloaded. */
internal class SpeechPacks(private val context: Context) {
  // Not in backups: the models are too big for them and can be downloaded again.
  private val folder = File(context.noBackupFilesDir, "tinyasr")

  fun installed(): List<String> =
    (context.assets.list(ASSETS).orEmpty().toList() + folder.list().orEmpty())
      .filter { it.endsWith(EXTENSION) }
      .map { it.removeSuffix(EXTENSION) }

  fun load(pack: String, threads: Int): Long {
    val file = file(pack)
    return if (file.exists()) {
      TinyAsr.loadFile(file.path, vad().path, threads)
    } else {
      TinyAsr.load(context.assets, "$ASSETS/$pack$EXTENSION", "$ASSETS/$VAD", threads)
    }
  }

  /** Fetches a gzipped model. An unfinished download leaves nothing that [installed] would list. */
  fun download(pack: String, url: String, onProgress: (Double) -> Unit) {
    folder.mkdirs()
    val part = File(folder, "$pack.part")
    val connection = URL(url).openConnection() as HttpURLConnection
    try {
      connection.connectTimeout = 20_000
      connection.readTimeout = 20_000
      connection.setRequestProperty("Accept-Encoding", "identity")
      if (connection.responseCode != 200) throw IOException("HTTP ${connection.responseCode}")
      val counted = CountingStream(connection.inputStream, connection.contentLengthLong, onProgress)
      // Reading to the end also checks the gzip checksum.
      GZIPInputStream(counted, 1 shl 16).use { input -> part.outputStream().use { input.copyTo(it, 1 shl 16) } }
      if (!part.renameTo(file(pack))) throw IOException("The model could not be saved")
    } finally {
      connection.disconnect()
      part.delete()
    }
  }

  /** Frees the space of a downloaded model. One that comes with the app stays. */
  fun remove(pack: String) {
    file(pack).delete()
  }

  private fun file(pack: String) = File(folder, pack + EXTENSION)

  /** TinyASR reads a model from a file only together with the voice detector from a file. */
  private fun vad(): File {
    val file = File(folder, VAD)
    if (!file.exists()) {
      val part = File(folder, "$VAD.part")
      context.assets.open("$ASSETS/$VAD").use { input -> part.outputStream().use { input.copyTo(it) } }
      part.renameTo(file)
    }
    return file
  }
}

private class CountingStream(input: InputStream, private val total: Long, private val onProgress: (Double) -> Unit) :
  FilterInputStream(input) {
  private var count = 0L
  private var reported = 0L

  override fun read(): Int = super.read().also { if (it >= 0) add(1) }

  override fun read(buffer: ByteArray, offset: Int, length: Int): Int =
    super.read(buffer, offset, length).also { if (it > 0) add(it) }

  private fun add(n: Int) {
    count += n
    if (total > 0 && count - reported >= total / 50) {
      reported = count
      onProgress(count.toDouble() / total)
    }
  }
}
