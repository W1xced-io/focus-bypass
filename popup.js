let currentHost = null;

async function getAllowlist() {
  const data = await browser.storage.local.get("allowlist");
  return Array.isArray(data.allowlist) ? data.allowlist : [];
}

async function setAllowlist(list) {
  await browser.storage.local.set({ allowlist: list });
}

async function activeTab() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  return tabs[0] || null;
}

function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return null;
  }
}

function render(host, allowlist) {
  const enabled = host && allowlist.includes(host);
  const toggle = document.getElementById("toggle");
  const status = document.getElementById("status");
  const hostEl = document.getElementById("host");

  hostEl.textContent = host || "нет доступа к вкладке";

  if (!host) {
    toggle.disabled = true;
    toggle.textContent = "недоступно";
    status.textContent = "";
    status.className = "status";
  } else if (enabled) {
    toggle.disabled = false;
    toggle.textContent = "Выключить на этом сайте";
    toggle.className = "off";
    status.textContent = "Байпас включён - нужен F5";
    status.className = "status on";
  } else {
    toggle.disabled = false;
    toggle.textContent = "Включить на этом сайте";
    toggle.className = "";
    status.textContent = "Байпас выключен";
    status.className = "status off";
  }

  const list = document.getElementById("list");
  const empty = document.getElementById("empty");
  list.innerHTML = "";
  empty.hidden = allowlist.length > 0;
  for (const h of allowlist) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = h;
    span.title = h;
    const rm = document.createElement("button");
    rm.textContent = "×";
    rm.title = "Убрать";
    rm.addEventListener("click", async () => {
      const next = (await getAllowlist()).filter((x) => x !== h);
      await setAllowlist(next);
      refresh();
    });
    li.appendChild(span);
    li.appendChild(rm);
    list.appendChild(li);
  }
}

async function refresh() {
  const tab = await activeTab();
  currentHost = tab ? hostOf(tab.url) : null;
  const allowlist = await getAllowlist();
  render(currentHost, allowlist);
}

document.getElementById("toggle").addEventListener("click", async () => {
  if (!currentHost) return;
  const list = await getAllowlist();
  const next = list.includes(currentHost)
    ? list.filter((x) => x !== currentHost)
    : list.concat(currentHost);
  await setAllowlist(next);
  await refresh();
});

document.getElementById("reload").addEventListener("click", async () => {
  const tab = await activeTab();
  if (tab && tab.id != null) {
    await browser.tabs.reload(tab.id);
    window.close();
  }
});

browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.allowlist) refresh();
});

refresh();
