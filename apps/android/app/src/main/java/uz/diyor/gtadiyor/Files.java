package uz.diyor.gtadiyor;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Game files: the ones inside the app plus newer ones from the site. Every downloaded file is checked by SHA-256. */
class Files {
    private final Context c;
    private final File dir;
    private JSONObject meta;
    private final Set<String> fresh = Collections.synchronizedSet(new HashSet<>());

    Files(Context c) {
        this.c = c;
        this.dir = new File(c.getFilesDir(), "game");
        dir.mkdirs();
        try {
            meta = new JSONObject(text(asset("version.json")));
            File f = new File(dir, "version.json");
            if (f.exists()) {
                JSONObject m = new JSONObject(text(read(new FileInputStream(f))));
                Set<String> ok = new HashSet<>();
                if (!m.getString("build").equals(meta.getString("build")) && newer(m.getString("ver"), meta.getString("ver")) && complete(m, ok)) {
                    meta = m;
                    fresh.addAll(ok);
                }
            }
        } catch (Exception e) {
            android.util.Log.w("GTA", "files: " + e);
        }
    }

    private static boolean newer(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < 3; i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0, q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return p > q;
        }
        return true;
    }

    private boolean complete(JSONObject m, Set<String> ok) throws Exception {
        JSONArray l = m.getJSONArray("files");
        for (int i = 0; i < l.length(); i++) {
            String n = l.getJSONArray(i).getString(0), h = l.getJSONArray(i).getString(2);
            File f = new File(dir, n);
            if (f.exists() && h.equals(sha(read(new FileInputStream(f))))) ok.add(n);
            else if (!h.equals(shaAsset(n))) return false;
        }
        return true;
    }

    private String shaAsset(String n) {
        try {
            return sha(asset(n));
        } catch (Exception e) {
            return "";
        }
    }

    private byte[] asset(String n) throws IOException {
        return read(c.getAssets().open("game/" + n));
    }

    private static String text(byte[] b) {
        return new String(b, StandardCharsets.UTF_8);
    }

    private static byte[] read(InputStream in) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[65536];
            for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }

    private static String sha(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }

    private static byte[] fetch(String n) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.SITE + "/" + n).openConnection();
        h.setConnectTimeout(8000);
        h.setReadTimeout(60000);
        h.setUseCaches(false);
        try {
            if (h.getResponseCode() != 200) throw new IOException("http " + h.getResponseCode());
            return read(h.getInputStream());
        } finally {
            h.disconnect();
        }
    }

    private void save(String n, byte[] b) throws IOException {
        File f = new File(dir, n), t = new File(dir, n + ".new");
        File p = f.getParentFile();
        if (p != null) p.mkdirs();
        try (FileOutputStream o = new FileOutputStream(t)) {
            o.write(b);
        }
        if (!t.renameTo(f)) throw new IOException("rename " + n);
    }

    synchronized int update() throws Exception {
        if (BuildConfig.SITE.isEmpty()) throw new IOException("no site");
        byte[] raw = fetch("version.json");
        JSONObject m = new JSONObject(text(raw));
        if (m.getString("build").equals(meta.getString("build"))) return 0;
        JSONArray l = m.getJSONArray("files");
        Set<String> ok = new HashSet<>();
        int k = 0;
        for (int i = 0; i < l.length(); i++) {
            String n = l.getJSONArray(i).getString(0), h = l.getJSONArray(i).getString(2);
            if (n.contains("..")) throw new IOException("bad name");
            File f = new File(dir, n);
            if (f.exists() && h.equals(sha(read(new FileInputStream(f))))) {
                ok.add(n);
                continue;
            }
            if (h.equals(shaAsset(n))) continue;
            byte[] b = fetch(n);
            if (!h.equals(sha(b))) throw new IOException("checksum " + n);
            save(n, b);
            ok.add(n);
            k++;
        }
        save("version.json", raw);
        synchronized (fresh) {
            fresh.clear();
            fresh.addAll(ok);
        }
        meta = m;
        return k;
    }

    private synchronized JSONObject repair() throws Exception {
        JSONArray l = meta.getJSONArray("files");
        int bad = 0, fixed = 0;
        for (int i = 0; i < l.length(); i++) {
            String n = l.getJSONArray(i).getString(0), h = l.getJSONArray(i).getString(2);
            if (h.equals(sha(get(n)))) continue;
            bad++;
            try {
                byte[] b = fetch(n);
                if (h.equals(sha(b))) {
                    save(n, b);
                    fresh.add(n);
                    fixed++;
                }
            } catch (IOException ignored) {
            }
        }
        return new JSONObject().put("n", l.length()).put("bad", bad).put("fixed", fixed).put("ver", meta.getString("ver"));
    }

    private byte[] get(String n) throws IOException {
        File f = new File(dir, n);
        if (fresh.contains(n) && f.exists()) return read(new FileInputStream(f));
        return asset(n);
    }

    WebResourceResponse answer(String path, WebResourceRequest r) {
        String n = path == null || path.equals("/") ? "index.html" : path.substring(1);
        try {
            if (n.startsWith("__")) {
                if (!"1".equals(header(r, "X-GTA"))) return out("text/plain", new byte[0], 403);
                JSONObject o = new JSONObject();
                if (n.equals("__update")) {
                    try {
                        o.put("changed", update());
                    } catch (Exception e) {
                        o.put("err", String.valueOf(e.getMessage()));
                    }
                    o.put("ver", meta.getString("ver")).put("build", meta.getString("build"));
                } else if (n.equals("__repair")) o = repair();
                return out("application/json", o.toString().getBytes(StandardCharsets.UTF_8), 200);
            }
            byte[] b = n.equals("version.json") ? meta.toString().getBytes(StandardCharsets.UTF_8) : get(n);
            if (n.equals("index.html")) {
                // built without a site: the solo version, it never looks for a server
                String ws = BuildConfig.SITE.isEmpty() ? "none" : BuildConfig.SITE.replaceFirst("^http", "ws") + "/ws";
                b = text(b).replaceFirst("<head>", "<head><meta name=\"gta-app\" content=\"android\"><meta name=\"gta-server\" content=\"" + ws + "\">").getBytes(StandardCharsets.UTF_8);
            }
            return out(mime(n), b, 200);
        } catch (Exception e) {
            return out("text/plain", "404".getBytes(StandardCharsets.UTF_8), 404);
        }
    }

    private static String header(WebResourceRequest r, String k) {
        for (Map.Entry<String, String> e : r.getRequestHeaders().entrySet()) if (e.getKey().equalsIgnoreCase(k)) return e.getValue();
        return null;
    }

    private static WebResourceResponse out(String type, byte[] b, int code) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        h.put("X-Content-Type-Options", "nosniff");
        return new WebResourceResponse(type, type.startsWith("text") || type.endsWith("json") ? "utf-8" : null, code, code == 200 ? "OK" : "Error", h, new ByteArrayInputStream(b));
    }

    private static String mime(String n) {
        if (n.endsWith(".html")) return "text/html";
        if (n.endsWith(".js")) return "text/javascript";
        if (n.endsWith(".css")) return "text/css";
        if (n.endsWith(".json")) return "application/json";
        if (n.endsWith(".webmanifest")) return "application/manifest+json";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
