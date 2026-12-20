// GTA DIYOR PRO 2026 for computers (Windows, Linux, macOS).
// The program carries the whole game inside, checks the site for new files, verifies every file by SHA-256,
// serves the game to itself on 127.0.0.1 and opens it in its own window (Edge or Chrome in app mode).
package main

import (
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

//go:embed all:game
var inside embed.FS

var (
	site     = "" // set at build time: -ldflags "-X main.site=https://..."
	appName  = "GTA DIYOR PRO 2026"
	lastPing atomic.Int64
)

type entry struct {
	Name string
	Size int64
	Sum  string
}
type meta struct {
	Ver   string  `json:"ver"`
	Build string  `json:"build"`
	Files [][]any `json:"files"`
}

func (m meta) list() (out []entry) {
	for _, f := range m.Files {
		if len(f) < 3 {
			continue
		}
		n, _ := f[0].(string)
		s, _ := f[1].(float64)
		h, _ := f[2].(string)
		if n == "" || strings.Contains(n, "..") || strings.HasPrefix(n, "/") || strings.Contains(n, "\\") {
			continue
		}
		out = append(out, entry{n, int64(s), h})
	}
	return
}

type game struct {
	mu   sync.RWMutex
	dir  string
	cur  meta
	raw  []byte
	ok   map[string]bool // files taken from the folder instead of the program itself
	note string
}

func sum(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }

func dataDir() string {
	d, err := os.UserConfigDir()
	if err != nil {
		d = os.TempDir()
	}
	d = filepath.Join(d, appName)
	_ = os.MkdirAll(filepath.Join(d, "game"), 0o755)
	return d
}

func (g *game) local(n string) string { return filepath.Join(g.dir, "game", filepath.FromSlash(n)) }

// load picks the newest complete set of files: the downloaded one if every file is intact, otherwise the one inside the program.
func (g *game) load() {
	in, _ := inside.ReadFile("game/version.json")
	var mi meta
	_ = json.Unmarshal(in, &mi)
	b, err := os.ReadFile(g.local("version.json"))
	var mo meta
	if err == nil && json.Unmarshal(b, &mo) == nil && mo.Build != "" && mo.Build != mi.Build {
		ok := map[string]bool{}
		all := true
		for _, f := range mo.list() {
			if d, e := os.ReadFile(g.local(f.Name)); e == nil && sum(d) == f.Sum {
				ok[f.Name] = true
			} else if d, e := inside.ReadFile("game/" + f.Name); e != nil || sum(d) != f.Sum {
				all = false
			}
		}
		if all && newer(mo.Ver, mi.Ver) {
			g.cur, g.raw, g.ok = mo, b, ok
			return
		}
	}
	g.cur, g.raw, g.ok = mi, in, map[string]bool{}
}

func newer(a, b string) bool { // a >= b
	var x, y [3]int
	fmt.Sscanf(a, "%d.%d.%d", &x[0], &x[1], &x[2])
	fmt.Sscanf(b, "%d.%d.%d", &y[0], &y[1], &y[2])
	for i := range x {
		if x[i] != y[i] {
			return x[i] > y[i]
		}
	}
	return true
}

func (g *game) read(n string) ([]byte, error) {
	g.mu.RLock()
	defer g.mu.RUnlock()
	if n == "version.json" {
		return g.raw, nil
	}
	if g.ok[n] {
		if b, err := os.ReadFile(g.local(n)); err == nil {
			return b, nil
		}
	}
	return inside.ReadFile("game/" + n)
}

var client = &http.Client{Timeout: 60 * time.Second}

func fetch(u string, max int64) ([]byte, error) {
	r, err := client.Get(u)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, errors.New(r.Status)
	}
	return io.ReadAll(io.LimitReader(r.Body, max))
}

// update downloads only the files that changed. A new version is switched on only when all of them are complete and correct.
func (g *game) update() (changed int, err error) {
	if site == "" {
		return 0, errors.New("no site")
	}
	c := &http.Client{Timeout: 6 * time.Second}
	r, err := c.Get(site + "/version.json")
	if err != nil {
		return 0, err
	}
	defer r.Body.Close()
	b, err := io.ReadAll(io.LimitReader(r.Body, 1<<20))
	if err != nil || r.StatusCode != 200 {
		return 0, fmt.Errorf("version: %v %v", r.Status, err)
	}
	var m meta
	if err = json.Unmarshal(b, &m); err != nil || m.Build == "" || len(m.Files) < 5 {
		return 0, errors.New("bad version.json")
	}
	g.mu.RLock()
	same := m.Build == g.cur.Build
	g.mu.RUnlock()
	if same {
		return 0, nil
	}
	ok := map[string]bool{}
	for _, f := range m.list() {
		if d, e := os.ReadFile(g.local(f.Name)); e == nil && sum(d) == f.Sum {
			ok[f.Name] = true
			continue
		}
		if d, e := inside.ReadFile("game/" + f.Name); e == nil && sum(d) == f.Sum {
			continue
		}
		d, e := fetch(site+"/"+f.Name, 64<<20)
		if e != nil {
			return changed, e
		}
		if sum(d) != f.Sum {
			return changed, errors.New("wrong checksum: " + f.Name)
		}
		if e = save(g.local(f.Name), d); e != nil {
			return changed, e
		}
		ok[f.Name] = true
		changed++
	}
	if err = save(g.local("version.json"), b); err != nil {
		return changed, err
	}
	g.mu.Lock()
	g.cur, g.raw, g.ok = m, b, ok
	g.mu.Unlock()
	log.Printf("updated to %s (%s), %d files", m.Ver, m.Build, changed)
	return changed, nil
}

func save(p string, b []byte) error {
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		return err
	}
	t := p + ".new"
	if err := os.WriteFile(t, b, 0o644); err != nil {
		return err
	}
	return os.Rename(t, p)
}

// repair checks every file that is in use and downloads the damaged ones again.
func (g *game) repair() map[string]any {
	g.mu.RLock()
	fs := g.cur.list()
	g.mu.RUnlock()
	bad, fixed := 0, 0
	for _, f := range fs {
		b, err := g.read(f.Name)
		if err == nil && sum(b) == f.Sum {
			continue
		}
		bad++
		if site == "" {
			continue
		}
		if d, e := fetch(site+"/"+f.Name, 64<<20); e == nil && sum(d) == f.Sum && save(g.local(f.Name), d) == nil {
			g.mu.Lock()
			g.ok[f.Name] = true
			g.mu.Unlock()
			fixed++
		}
	}
	return map[string]any{"n": len(fs), "bad": bad, "fixed": fixed, "ver": g.cur.Ver, "build": g.cur.Build}
}

var mimes = map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".bin": "application/octet-stream"}

func (g *game) handler(host string) http.Handler {
	ws := ""
	if u, err := url.Parse(site); err == nil && site != "" {
		ws = strings.Replace(u.Scheme, "http", "ws", 1) + "://" + u.Host
	}
	js := func(w http.ResponseWriter, v any) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(v)
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Cache-Control", "no-store")
		if r.Host != host || r.Method != http.MethodGet { // other sites cannot reach the program
			w.WriteHeader(http.StatusForbidden)
			return
		}
		n := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if strings.HasPrefix(n, "__") {
			if n != "__id" && r.Header.Get("X-GTA") != "1" {
				w.WriteHeader(http.StatusForbidden)
				return
			}
			switch n {
			case "__id":
				fmt.Fprint(w, "gta-diyor")
			case "__alive":
				lastPing.Store(time.Now().Unix())
				js(w, 1)
			case "__update":
				c, err := g.update()
				o := map[string]any{"changed": c, "ver": g.cur.Ver, "build": g.cur.Build}
				if err != nil {
					o["err"] = err.Error()
				}
				js(w, o)
			case "__repair":
				js(w, g.repair())
			}
			return
		}
		if n == "" || n == "." {
			n = "index.html"
		}
		if n == "downloads.json" && site != "" {
			if b, err := fetch(site+"/downloads.json", 1<<20); err == nil {
				h.Set("Content-Type", "application/json")
				_, _ = w.Write(b)
				return
			}
		}
		b, err := g.read(n)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		if t := mimes[path.Ext(n)]; t != "" {
			h.Set("Content-Type", t)
		}
		if n == "index.html" {
			h.Set("Content-Security-Policy", "default-src 'self';script-src 'self';style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;media-src 'self' blob:;connect-src 'self' "+ws+";worker-src 'self' blob:;font-src 'self';base-uri 'none';form-action 'self';object-src 'none'")
			m := `<meta name="gta-app" content="` + runtime.GOOS + `">`
			if ws != "" {
				m += `<meta name="gta-server" content="` + ws + `/ws">`
			} else { // built without a site: the solo version, it never looks for a server
				m += `<meta name="gta-server" content="none">`
			}
			b = []byte(strings.Replace(string(b), "<head>", "<head>"+m, 1))
		}
		_, _ = w.Write(b)
	})
}

func listen() (net.Listener, bool) {
	for p := 47826; p < 47836; p++ {
		a := fmt.Sprintf("127.0.0.1:%d", p)
		l, err := net.Listen("tcp", a)
		if err == nil {
			return l, false
		}
		c := &http.Client{Timeout: 700 * time.Millisecond}
		if r, e := c.Get("http://" + a + "/__id"); e == nil {
			b, _ := io.ReadAll(io.LimitReader(r.Body, 32))
			r.Body.Close()
			if string(b) == "gta-diyor" { // the game is already running: just open its window
				openWindow("http://"+a+"/", dataDir())
				return nil, true
			}
		}
	}
	return nil, false
}

func browsers() []string {
	var c []string
	add := func(base string, rel ...string) {
		if base != "" {
			for _, r := range rel {
				c = append(c, filepath.Join(base, filepath.FromSlash(r)))
			}
		}
	}
	switch runtime.GOOS {
	case "windows":
		for _, e := range []string{"ProgramFiles(x86)", "ProgramFiles", "LocalAppData"} {
			add(os.Getenv(e), "Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe", "BraveSoftware/Brave-Browser/Application/brave.exe", "Yandex/YandexBrowser/Application/browser.exe")
		}
	case "darwin":
		h, _ := os.UserHomeDir()
		for _, b := range []string{"/Applications", filepath.Join(h, "Applications")} {
			add(b, "Google Chrome.app/Contents/MacOS/Google Chrome", "Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "Brave Browser.app/Contents/MacOS/Brave Browser", "Chromium.app/Contents/MacOS/Chromium")
		}
	default:
		for _, n := range []string{"google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable", "brave-browser"} {
			if p, err := exec.LookPath(n); err == nil {
				c = append(c, p)
			}
		}
	}
	return c
}

func find() string {
	for _, p := range browsers() {
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			return p
		}
	}
	return ""
}

// openWindow returns the window process, or nil when the default browser was used.
func openWindow(u, dir string) *exec.Cmd {
	if b := find(); b != "" {
		a := []string{"--app=" + u, "--user-data-dir=" + filepath.Join(dir, "window"), "--start-maximized", "--no-first-run", "--no-default-browser-check", "--disable-background-mode", "--autoplay-policy=no-user-gesture-required"}
		if x := os.Getenv("GTA_BROWSER_ARGS"); x != "" {
			a = append(a, strings.Fields(x)...)
		}
		c := exec.Command(b, a...)
		if err := c.Start(); err == nil {
			return c
		}
	}
	var c *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		c = exec.Command("rundll32", "url.dll,FileProtocolHandler", u)
	case "darwin":
		c = exec.Command("open", u)
	default:
		c = exec.Command("xdg-open", u)
	}
	_ = c.Start()
	return nil
}

func main() {
	self := flag.Bool("selftest", false, "check the program and exit")
	inst := flag.Bool("install", false, "copy the game to this computer and make icons")
	un := flag.Bool("uninstall", false, "remove the installed game")
	quiet := flag.Bool("quiet", false, "no questions")
	flag.Parse()
	dir := dataDir()
	if f, err := os.OpenFile(filepath.Join(dir, "log.txt"), os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o644); err == nil {
		log.SetOutput(io.MultiWriter(f, os.Stderr))
	}
	if *un {
		log.Println("uninstall:", uninstall(dir))
		return
	}
	if *inst || (!*self && !*quiet && wantInstall(dir)) {
		p, err := install(dir)
		log.Println("install:", p, err)
		if *inst {
			if err != nil {
				os.Exit(1)
			}
			return
		}
	}
	g := &game{dir: dir}
	g.load()
	log.Printf("%s %s (%s), %s/%s, site %q", appName, g.cur.Ver, g.cur.Build, runtime.GOOS, runtime.GOARCH, site)
	if n, err := g.update(); err != nil {
		log.Println("update:", err)
	} else if n > 0 {
		log.Println("new files:", n)
	}
	if *self {
		os.Exit(selftest(g))
	}
	l, running := listen()
	if running {
		return
	}
	if l == nil {
		log.Fatal("no free port")
	}
	host := l.Addr().String()
	lastPing.Store(time.Now().Unix())
	go func() { _ = (&http.Server{Handler: g.handler(host), ReadHeaderTimeout: 10 * time.Second}).Serve(l) }()
	w := openWindow("http://"+host+"/", dir)
	start := time.Now()
	if w != nil {
		_ = w.Wait()
		if time.Since(start) > 15*time.Second {
			return
		}
	}
	// the window belongs to an already open browser: stay while the game sends signs of life
	lastPing.Store(time.Now().Unix())
	for time.Now().Unix()-lastPing.Load() < 75 {
		time.Sleep(5 * time.Second)
	}
}

func selftest(g *game) int {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		fmt.Println("FAIL listen", err)
		return 1
	}
	host := l.Addr().String()
	go func() { _ = http.Serve(l, g.handler(host)) }()
	bad := 0
	ck := func(n string, ok bool) {
		s := "ok  "
		if !ok {
			s = "FAIL"
			bad++
		}
		fmt.Println(s, n)
	}
	get := func(p string, hdr ...string) (int, string) {
		q, _ := http.NewRequest("GET", "http://"+host+p, nil)
		for i := 0; i+1 < len(hdr); i += 2 {
			if hdr[i] == "Host" {
				q.Host = hdr[i+1]
			} else {
				q.Header.Set(hdr[i], hdr[i+1])
			}
		}
		r, e := client.Do(q)
		if e != nil {
			return 0, ""
		}
		defer r.Body.Close()
		b, _ := io.ReadAll(r.Body)
		return r.StatusCode, string(b)
	}
	c, b := get("/")
	ck("start page", c == 200 && strings.Contains(b, "gta-app") && strings.Contains(b, "game.js"))
	for _, f := range g.cur.list() {
		c, b := get("/" + f.Name)
		ck("file "+f.Name, c == 200 && (f.Name == "index.html" || sum([]byte(b)) == f.Sum))
	}
	c, _ = get("/", "Host", "evil.example")
	ck("other hosts are refused", c == 403)
	c, _ = get("/__repair")
	ck("commands need the game", c == 403)
	c, b = get("/__repair", "X-GTA", "1")
	ck("all files are intact "+strings.TrimSpace(b), c == 200 && strings.Contains(b, `"bad":0`))
	c, _ = get("/../main.go")
	ck("nothing outside the game", c == 404)
	fmt.Println("window program:", find())
	if bad > 0 {
		return 1
	}
	return 0
}
