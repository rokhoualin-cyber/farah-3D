# Keep WebView classes intact
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
