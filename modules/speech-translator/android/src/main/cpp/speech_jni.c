// JNI bridge between TinyAsr.kt and the TinyASR C API.
#include <android/asset_manager_jni.h>
#include <jni.h>
#include <stdio.h>
#include <string.h>

#include "tinyasr.h"

#define FN(name) Java_expo_modules_speechtranslator_TinyAsr_##name

static void fail(JNIEnv *env, const char *message) {
  (*env)->ThrowNew(env, (*env)->FindClass(env, "java/lang/IllegalStateException"), message);
}

// UTF-8 bytes rather than a jstring: NewStringUTF only takes "modified" UTF-8.
static jbyteArray bytes(JNIEnv *env, const char *text) {
  if (text == NULL) return NULL;
  jsize n = (jsize) strlen(text);
  jbyteArray out = (*env)->NewByteArray(env, n);
  if (out != NULL) (*env)->SetByteArrayRegion(env, out, 0, n, (const jbyte *) text);
  return out;
}

static AAsset *open_asset(JNIEnv *env, AAssetManager *assets, jstring path) {
  const char *p = (*env)->GetStringUTFChars(env, path, NULL);
  AAsset *a = AAssetManager_open(assets, p, AASSET_MODE_BUFFER);
  (*env)->ReleaseStringUTFChars(env, path, p);
  return a;
}

JNIEXPORT jlong JNICALL FN(load)(JNIEnv *env, jobject self, jobject manager, jstring model, jstring vad,
                                 jint threads) {
  AAssetManager *assets = AAssetManager_fromJava(env, manager);
  AAsset *m = open_asset(env, assets, model);
  AAsset *v = open_asset(env, assets, vad);
  const void *mb = m ? AAsset_getBuffer(m) : NULL;
  const void *vb = v ? AAsset_getBuffer(v) : NULL;
  tinyasr_models *models = NULL;
  char err[512] = "the model is missing from the app";
  if (mb != NULL && vb != NULL) {
    models = tinyasr_load(mb, (size_t) AAsset_getLength64(m), vb, (size_t) AAsset_getLength64(v), err, sizeof err);
  }
  if (m) AAsset_close(m);
  if (v) AAsset_close(v);
  if (models == NULL) {
    fail(env, err);
    return 0;
  }
  tinyasr_set_threads(models, (uint32_t) threads);
  return (jlong) models;
}

JNIEXPORT jlong JNICALL FN(loadFile)(JNIEnv *env, jobject self, jstring model, jstring vad, jint threads) {
  char err[512] = "";
  const char *m = (*env)->GetStringUTFChars(env, model, NULL);
  const char *v = (*env)->GetStringUTFChars(env, vad, NULL);
  tinyasr_models *models = tinyasr_load_file(m, v, err, sizeof err);
  (*env)->ReleaseStringUTFChars(env, model, m);
  (*env)->ReleaseStringUTFChars(env, vad, v);
  if (models == NULL) {
    fail(env, err);
    return 0;
  }
  tinyasr_set_threads(models, (uint32_t) threads);
  return (jlong) models;
}

JNIEXPORT void JNICALL FN(free)(JNIEnv *env, jobject self, jlong models) {
  tinyasr_free((tinyasr_models *) models);
}

JNIEXPORT jlong JNICALL FN(sessionNew)(JNIEnv *env, jobject self, jlong models, jstring lang) {
  char err[512] = "";
  const char *l = (*env)->GetStringUTFChars(env, lang, NULL);
  tinyasr_session *s = tinyasr_session_new((tinyasr_models *) models, l, NULL, 0, 0, err, sizeof err);
  (*env)->ReleaseStringUTFChars(env, lang, l);
  if (s == NULL) fail(env, err);
  return (jlong) s;
}

JNIEXPORT jbyteArray JNICALL FN(sessionPush)(JNIEnv *env, jobject self, jlong session, jfloatArray pcm, jint n) {
  jfloat *samples = (*env)->GetFloatArrayElements(env, pcm, NULL);
  const char *events = tinyasr_session_push((tinyasr_session *) session, samples, (size_t) n);
  (*env)->ReleaseFloatArrayElements(env, pcm, samples, JNI_ABORT);
  return bytes(env, events);
}

JNIEXPORT jbyteArray JNICALL FN(sessionFinish)(JNIEnv *env, jobject self, jlong session) {
  return bytes(env, tinyasr_session_finish((tinyasr_session *) session));
}

JNIEXPORT void JNICALL FN(sessionFree)(JNIEnv *env, jobject self, jlong session) {
  tinyasr_session_free((tinyasr_session *) session);
}
