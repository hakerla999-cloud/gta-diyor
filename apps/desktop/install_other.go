//go:build !windows

package main

import (
	"io"
	"os"
	"path/filepath"
	"runtime"
)

func wantInstall(string) bool { return false }

// install puts the program into ~/.local/bin and adds a menu entry (Linux). On macOS it is used as a plain program.
func install(dir string) (string, error) {
	if runtime.GOOS != "linux" {
		return "", nil
	}
	h, _ := os.UserHomeDir()
	me, err := os.Executable()
	if err != nil {
		return "", err
	}
	t := filepath.Join(h, ".local", "bin", "gta-diyor")
	_ = os.MkdirAll(filepath.Dir(t), 0o755)
	in, err := os.Open(me)
	if err != nil {
		return "", err
	}
	defer in.Close()
	out, err := os.OpenFile(t, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o755)
	if err != nil {
		return "", err
	}
	if _, err = io.Copy(out, in); err != nil {
		out.Close()
		return "", err
	}
	if err = out.Close(); err != nil {
		return "", err
	}
	ic, _ := inside.ReadFile("game/icon-512.png")
	ip := filepath.Join(h, ".local", "share", "icons", "gta-diyor.png")
	if err = save(ip, ic); err != nil {
		return t, err
	}
	d := "[Desktop Entry]\nType=Application\nName=" + appName + "\nExec=" + t + "\nIcon=" + ip + "\nCategories=Game;\n"
	return t, save(filepath.Join(h, ".local", "share", "applications", "gta-diyor.desktop"), []byte(d))
}

func uninstall(dir string) string {
	h, _ := os.UserHomeDir()
	for _, p := range []string{".local/bin/gta-diyor", ".local/share/applications/gta-diyor.desktop", ".local/share/icons/gta-diyor.png"} {
		_ = os.Remove(filepath.Join(h, filepath.FromSlash(p)))
	}
	_ = os.RemoveAll(filepath.Join(dir, "game"))
	return "done"
}
