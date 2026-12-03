package dz.masjid.algeriatv

import android.annotation.SuppressLint
import android.app.Activity
import android.app.UiModeManager
import android.content.pm.ActivityInfo
import android.content.res.Configuration
import android.os.Bundle
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private var isTvDevice: Boolean = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // اكتشاف تلقائي: على التلفاز يُقفل أفقياً، وعلى الهاتف/التابلت يعمل عمودياً وأفقياً بسلاسة
        val uiModeManager = getSystemService(UI_MODE_SERVICE) as UiModeManager
        isTvDevice = uiModeManager.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION
        if (isTvDevice) {
            requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            hideSystemUI()
        } else {
            requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_FULL_USER
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }

        webView = WebView(this)
        setContentView(webView)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }
        }
        webView.webChromeClient = WebChromeClient()

        // تحميل آمن عبر HTTPS المحلي (متوافق 100% مع سياسات Google Play)
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
    }

    override fun onResume() {
        super.onResume()
        if (isTvDevice) hideSystemUI()
    }

    // خريطة أزرار ريموت Android TV الذكي (متوافقة مع معايير Google Play TV)
    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        val mappedKey = when (keyCode) {
            KeyEvent.KEYCODE_MENU, KeyEvent.KEYCODE_SETTINGS -> "s"
            KeyEvent.KEYCODE_INFO, KeyEvent.KEYCODE_GUIDE -> "q"
            KeyEvent.KEYCODE_CHANNEL_UP -> "c"
            KeyEvent.KEYCODE_CHANNEL_DOWN -> "b"
            KeyEvent.KEYCODE_BOOKMARK, KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> "t"
            KeyEvent.KEYCODE_BACK -> "Escape"
            else -> null
        }
        if (mappedKey != null) {
            webView.evaluateJavascript(
                "document.dispatchEvent(new KeyboardEvent('keydown',{key:'$mappedKey'}))",
                null
            )
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    @Suppress("DEPRECATION")
    private fun hideSystemUI() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_FULLSCREEN
        )
    }
}
