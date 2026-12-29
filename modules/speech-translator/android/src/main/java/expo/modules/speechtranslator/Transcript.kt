package expo.modules.speechtranslator

import org.json.JSONArray

/** Builds the text on screen from TinyASR's events. */
internal class Transcript {
  /** Words that no longer change. */
  var committed = ""
    private set

  /** Words that may still be corrected as more audio arrives. */
  var partial = ""
    private set

  /** Returns true if the text changed. */
  fun apply(events: ByteArray?): Boolean {
    if (events == null) return false
    val before = committed to partial
    val list = JSONArray(String(events, Charsets.UTF_8))
    for (i in 0 until list.length()) {
      val event = list.getJSONObject(i)
      when (event.getString("type")) {
        "commit" -> {
          committed = append(committed, event.getJSONArray("words"))
          partial = ""
        }
        "partial" -> partial = append(append("", event.getJSONArray("open")), event.getJSONArray("tail"))
      }
    }
    return before != committed to partial
  }

  private fun append(text: String, words: JSONArray): String {
    val out = StringBuilder(text)
    for (i in 0 until words.length()) {
      val word = words.getJSONObject(i)
      val t = word.getString("text")
      // Noise can come back as a lone "."; don't start a text with it.
      if (out.isEmpty() && t.none { it.isLetterOrDigit() }) continue
      if (out.isNotEmpty() && !word.optBoolean("join")) out.append(' ')
      out.append(t)
    }
    return out.toString()
  }
}
