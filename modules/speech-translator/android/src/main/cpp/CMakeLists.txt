cmake_minimum_required(VERSION 3.22)
project(speechtranslator C)

add_library(tinyasr STATIC IMPORTED)
set_target_properties(tinyasr PROPERTIES
  IMPORTED_LOCATION ${CMAKE_SOURCE_DIR}/tinyasr/${ANDROID_ABI}/libtinyasr.a)

add_library(speechtranslator SHARED speech_jni.c)
target_include_directories(speechtranslator PRIVATE tinyasr)
target_link_libraries(speechtranslator tinyasr android dl m)
# Android 15+ devices can use 16 KB memory pages.
target_link_options(speechtranslator PRIVATE -Wl,-z,max-page-size=16384)
