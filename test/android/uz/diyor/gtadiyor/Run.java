package uz.diyor.gtadiyor;
import com.sun.net.httpserver.*; import android.webkit.*; import java.net.*; import java.util.*;
/** Runs the app's own file code on a PC: every request of the game page goes through Files.answer, like inside the phone. */
public class Run { public static void main(String[] a) throws Exception {
  final Files f = new Files(new android.content.Context()); HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", Integer.parseInt(a[0])), 0);
  s.createContext("/", h -> { final Map<String,String> m = new HashMap<>(); for (Map.Entry<String,List<String>> e : h.getRequestHeaders().entrySet()) m.put(e.getKey(), e.getValue().get(0));
    WebResourceResponse r; if (h.getRequestURI().getPath().equals("/!bg")) { String o; try { o = "changed " + f.update(); } catch (Exception e) { o = "err " + e.getMessage(); } byte[] b=o.getBytes(); h.sendResponseHeaders(200,b.length); h.getResponseBody().write(b); h.close(); return; }
    r = f.answer(h.getRequestURI().getPath(), () -> m); byte[] b = r.in.readAllBytes(); h.getResponseHeaders().set("Content-Type", r.type); for (Map.Entry<String,String> e : r.head.entrySet()) h.getResponseHeaders().set(e.getKey(), e.getValue()); h.sendResponseHeaders(r.code, b.length == 0 ? -1 : b.length); if (b.length > 0) h.getResponseBody().write(b); h.close(); });
  s.setExecutor(java.util.concurrent.Executors.newFixedThreadPool(4)); s.start(); System.out.println("ready"); } }
