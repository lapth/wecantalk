package expo.modules.speechtranslator

import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.TranslateRemoteModel
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import kotlinx.coroutines.tasks.await

/** Google ML Kit translation. Runs on the device once a language is downloaded (~30 MB each). */
internal object OfflineTranslator {
  suspend fun isReady(from: String, to: String): Boolean {
    val have = RemoteModelManager.getInstance()
      .getDownloadedModels(TranslateRemoteModel::class.java).await()
      .map { it.language } + "en" // English is built in
    return from in have && to in have
  }

  suspend fun prepare(from: String, to: String) = use(from, to) { it.downloadModelIfNeeded().await() }

  suspend fun translate(text: String, from: String, to: String): String = use(from, to) { client ->
    client.downloadModelIfNeeded().await()
    // The models are trained on single sentences.
    text.split(SENTENCE_END).filter { it.isNotBlank() }.map { client.translate(it).await() }.joinToString(" ")
  }

  private suspend fun <T> use(from: String, to: String, block: suspend (com.google.mlkit.nl.translate.Translator) -> T): T {
    val options = TranslatorOptions.Builder().setSourceLanguage(from).setTargetLanguage(to).build()
    val client = Translation.getClient(options)
    return try {
      block(client)
    } finally {
      client.close()
    }
  }

  private val SENTENCE_END = Regex("(?<=[.?!])\\s+|(?<=[。？！])")
}
