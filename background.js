const registered = new Map();

async function getAllowlist() {
  const data = await browser.storage.local.get("allowlist");
  return Array.isArray(data.allowlist) ? data.allowlist : [];
}

function patternsForHost(host) {
  const patterns = [`*://${host}/*`];
  if (host.startsWith("www.")) {
    patterns.push(`*://${host.slice(4)}/*`);
  } else if (!/^\d+\.\d+\.\d+\.\d+$/.test(host) && host !== "localhost") {
    patterns.push(`*://www.${host}/*`);
  }
  return patterns;
}

async function syncScripts() {
  const allowlist = await getAllowlist();
  const allowed = new Set(allowlist);

  for (const [host, handle] of Array.from(registered.entries())) {
    if (!allowed.has(host)) {
      try {
        handle.unregister();
      } catch (e) {}
      registered.delete(host);
    }
  }

  for (const host of allowed) {
    if (registered.has(host)) continue;
    try {
      const handle = await browser.contentScripts.register({
        matches: patternsForHost(host),
        js: [{ file: "content.js" }],
        runAt: "document_start",
        allFrames: true,
      });
      registered.set(host, handle);
    } catch (e) {
      console.error("FocusBypass register failed for", host, e);
    }
  }
}

browser.runtime.onInstalled.addListener(syncScripts);
browser.runtime.onStartup.addListener(syncScripts);
browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.allowlist) {
    syncScripts();
  }
});

syncScripts();
