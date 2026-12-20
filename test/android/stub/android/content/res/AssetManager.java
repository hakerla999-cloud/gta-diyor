package android.content.res;
import java.io.*;
public class AssetManager { public InputStream open(String n) throws IOException { return new FileInputStream(new File(System.getProperty("assets"), n)); } }
