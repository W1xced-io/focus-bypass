# Focus Bypass

[English](README.md) | [Русский](README.ru.md) | [Українська](README.ua.md)

A Firefox WebExtension that makes a page believe the tab is always focused and visible. Leave-window tracking (`visibilitychange`, `blur`, `document.hidden`, `hasFocus()`, cursor-out, polls) sees nothing.

**Off by default.** The content script is injected only into domains you enable in the popup - other sites are untouched.

## Install (temporary, for development)

1. Open `about:debugging#/runtime/this-firefox`
2. **Load Temporary Add-on...**
3. Pick `manifest.json` from this repo

Temporary add-ons are unloaded on Firefox restart - load again after a reboot.

## Usage

1. Open the site you need (test page, exam site, ...).
2. Click the extension icon → **Enable on this site** → **F5**.
3. The popup lists all active domains; remove one with **×** to disable it there.

Reload the tab after toggling so the content script applies (or is removed).

## What it overrides (on enabled sites only)

| API / event | Behavior |
|---|---|
| `document.hidden`, `visibilityState` | Always `false` / `"visible"` |
| `document.hasFocus()` | Always `true` |
| `visibilitychange`, `blur`, `focusout`, `pagehide`, `freeze` | Swallowed when the window really left (trusted events only) |
| `mouseout` / `pointerout` with `relatedTarget === null` | Swallowed (cursor left the window) |
| `Function.prototype.toString` | Spoofed so overridden functions report `[native code]` |

Synthetic `dispatchEvent(...)` probes from the page are **not** swallowed (`isTrusted === false`), so integrity checks that fire their own events still pass.

## Test lab

```bash
cd test-site
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/ - ten detectors in the top frame plus five inside an iframe.

- **Control:** extension disabled → switch tabs → counters go up, log shows `LEAVE` and fake `POST /api/leave`.
- **Bypass:** enable on `127.0.0.1` → F5 → switch tabs → all counters stay `0`.

Heartbeat-gap detection (background timer throttling) is a browser policy and is **not** covered by the script.

## Limits

- Timer throttling / server-side timing checks are outside page-script control.
- Sites with strict CSP may block `<script>` injection; a `wrappedJSObject` fallback runs, but behavior is not guaranteed there.
- Full proctoring (webcam, lockdown browser, screen recording) is out of scope.
- Autosave on tab-leave will not fire while the bypass is active - save manually when needed.

## Files

```
manifest.json   MV2 manifest (allowlist via background registration)
background.js   Registers content scripts per enabled hostname
content.js      Page-world override + event swallow
popup.html/js   Per-site toggle and domain list
test-site/      Detection lab (index.html + iframe.html)
```

## License

Use at your own responsibility. For coursework/tests, check your institution's rules first.
