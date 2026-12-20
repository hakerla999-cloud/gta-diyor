package uz.diyor.gtadiyor;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.DownloadListener;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** The whole game inside one full-screen page. Files come from the app itself, so it also opens without the internet. */
public class MainActivity extends Activity {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    private WebView web;
    private Files files;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) cutout();
        files = new Files(this);
        make();
        new Thread("update") {
            @Override
            public void run() {
                try {
                    files.update();
                } catch (Exception e) {
                    android.util.Log.w("GTA", "update: " + e);
                }
            }
        }.start();
    }

    /** Draw under the camera hole too (Android 9+). */
    private void cutout() {
        try {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
            getWindow().setAttributes(p);
        } catch (Exception ignored) {
        }
    }

    private void make() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(6, 24, 28));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " GtaDiyor/" + BuildConfig.VERSION_NAME);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return u.toString().startsWith(ORIGIN) ? files.answer(u.getPath(), r) : null;
            }

            /** Links to other sites open in the browser. */
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().startsWith(ORIGIN)) return false;
                open(r.getUrl().toString());
                return true;
            }

            /** Android 8 and newer call this one. */
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // the phone ran out of memory: open the game again, progress is already saved
                web.destroy();
                make();
                return true;
            }
        });
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String cd, String mime, long len) {
                if (url.startsWith("data:image/")) photo(url);
                else open(url);
            }
        });
        setContentView(web);
        web.loadUrl(ORIGIN + "/");
        full();
    }

    private void open(String url) {
        if (!url.startsWith("http")) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception ignored) {
        }
    }

    /** "Save" in the game's photo gallery: puts the picture into the phone's gallery (Android 10+) or into the app's folder. */
    private void photo(String url) {
        String text;
        try {
            byte[] b = Base64.decode(url.substring(url.indexOf(',') + 1), Base64.DEFAULT);
            String name = "gta-diyor-" + System.currentTimeMillis() + ".jpg";
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put("_display_name", name);
                v.put("mime_type", "image/jpeg");
                v.put("relative_path", "Pictures/GTA DIYOR");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                OutputStream o = getContentResolver().openOutputStream(u);
                o.write(b);
                o.close();
                text = "Pictures/GTA DIYOR/" + name;
            } else {
                File f = new File(getExternalFilesDir(null), name);
                FileOutputStream o = new FileOutputStream(f);
                o.write(b);
                o.close();
                text = f.getPath();
            }
        } catch (Exception e) {
            text = "Не удалось сохранить: " + e.getMessage();
        }
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    @SuppressWarnings("deprecation")
    private void full() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) full();
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) {
            web.evaluateJavascript("window.G&&G.ui&&G.ui.esc()", null);
            return true;
        }
        return super.onKeyDown(code, e);
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.G&&G.save&&G.save()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
