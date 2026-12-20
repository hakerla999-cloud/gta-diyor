package android.webkit;
import java.io.InputStream; import java.util.Map;
public class WebResourceResponse { public String type; public int code; public Map<String,String> head; public InputStream in;
  public WebResourceResponse(String t,String e,int c,String r,Map<String,String> h,InputStream i){ if(c<100||c>599||(c>299&&c<400)) throw new IllegalArgumentException("code"); if(r==null||r.trim().isEmpty()) throw new IllegalArgumentException("reason"); type=t;code=c;head=h;in=i; } }
