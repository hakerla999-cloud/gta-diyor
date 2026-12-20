package android.content;
import android.content.res.AssetManager;
import java.io.File;
public class Context { public File getFilesDir(){return new File(System.getProperty("data"));} public AssetManager getAssets(){return new AssetManager();} }
