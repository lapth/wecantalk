# ML Kit creates these by reflection, but R8 removes their constructors, and
# then every ML Kit call fails with a NullPointerException in release builds.
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }
