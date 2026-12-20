//go:build windows

package main

import (
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

func box(text string, flags uintptr) int {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(appName)
	r, _, _ := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags)
	return int(r)
}

func target() string {
	return filepath.Join(os.Getenv("LocalAppData"), "Programs", appName, "GTA-DIYOR.exe")
}

// wantInstall asks once. "No" means: just play from this file.
func wantInstall(dir string) bool {
	me, _ := os.Executable()
	if strings.EqualFold(me, target()) {
		return false
	}
	flag := filepath.Join(dir, "asked")
	if _, err := os.Stat(flag); err == nil {
		return false
	}
	_ = os.WriteFile(flag, []byte("1"), 0o644)
	return box("Установить игру на этот компьютер и сделать значок на рабочем столе?\n\nO‘yinni kompyuterga o‘rnatib, ish stoliga belgi qo‘yaymi?\n\n«Нет» — просто играть без установки.", 0x24) == 6
}

func shortcut(lnk, exe string) error {
	q := func(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }
	ps := "$s=(New-Object -ComObject WScript.Shell).CreateShortcut(" + q(lnk) + ");$s.TargetPath=" + q(exe) + ";$s.WorkingDirectory=" + q(filepath.Dir(exe)) + ";$s.Description=" + q(appName) + ";$s.Save()"
	c := exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", ps)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	return c.Run()
}

func links() []string {
	h, _ := os.UserHomeDir()
	out := []string{filepath.Join(os.Getenv("AppData"), "Microsoft", "Windows", "Start Menu", "Programs", appName+".lnk")}
	for _, d := range []string{filepath.Join(h, "OneDrive", "Desktop"), filepath.Join(h, "Desktop")} {
		if st, err := os.Stat(d); err == nil && st.IsDir() {
			out = append(out, filepath.Join(d, appName+".lnk"))
			break
		}
	}
	return out
}

func install(dir string) (string, error) {
	me, err := os.Executable()
	if err != nil {
		return "", err
	}
	t := target()
	if err = os.MkdirAll(filepath.Dir(t), 0o755); err != nil {
		return "", err
	}
	in, err := os.Open(me)
	if err != nil {
		return "", err
	}
	defer in.Close()
	out, err := os.Create(t)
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
	for _, l := range links() {
		if e := shortcut(l, t); e != nil {
			err = e
		}
	}
	return t, err
}

func uninstall(dir string) string {
	for _, l := range links() {
		_ = os.Remove(l)
	}
	_ = os.Remove(target())
	_ = os.RemoveAll(filepath.Join(dir, "game"))
	return "done"
}
