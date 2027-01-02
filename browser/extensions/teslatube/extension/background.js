// Hands videos to the app: clicks on YouTube (from click.js), pages about to load, and page changes
// YouTube makes by itself. Embedded players on other sites are left alone. SPDX-License-Identifier: MIT
"use strict";

const SITES = ["*://youtube.com/*", "*://www.youtube.com/*", "*://m.youtube.com/*", "*://youtu.be/*"];
let on = true;
const fresh = new Map(); // tabs that have shown nothing yet, and the tab they came from (none: from another program, or a new window)
const stopped = new Map(); // requests we cancelled, and what to open instead
const returning = new Map(); // tabs on their way back from a video's page
const at = new Map();    // the last YouTube page of a tab

const open = (tab, link) => browser.tabs.update(tab, { url: link }).catch(() => {});

browser.runtime.onMessage.addListener((address, sender) => {
  const link = on && sender.tab && typeof address === "string" && appLink(address);
  if (link) open(sender.tab.id, link);
});

browser.webRequest.onBeforeRequest.addListener(r => {
  const link = on && r.method === "GET" && r.tabId >= 0 && appLink(r.url);
  if (!link) return {};
  stopped.set(r.requestId, link);
  return { cancel: true };
}, { urls: SITES, types: ["main_frame"] }, ["blocking"]);

// Only now: opened any earlier, in the same tab, the app's link is stopped together with the page.
browser.webRequest.onErrorOccurred.addListener(r => {
  const link = stopped.get(r.requestId);
  if (stopped.delete(r.requestId)) hand(r.tabId, link);
}, { urls: SITES, types: ["main_frame"] });

// A tab made only for this link would stay behind empty: open the link from another tab and close it.
async function hand(tab, link) {
  if (!fresh.has(tab)) return open(tab, link);
  let from = fresh.get(tab);
  try {
    const mine = await browser.tabs.get(tab);
    if (from === undefined) {
      const others = (await browser.tabs.query({})).filter(t => t.id !== tab && t.incognito === mine.incognito);
      others.sort((a, b) => (b.windowId === mine.windowId) - (a.windowId === mine.windowId) || b.lastAccessed - a.lastAccessed);
      from = others.length ? others[0].id : undefined;
    }
    if (from === undefined) return open(tab, link); // the browser was started by this link
    await browser.tabs.update(from, { url: link });
    await browser.tabs.remove(tab);
  } catch { open(tab, link); } // the other tab is gone
}

// A new tab page that someone typed the address into isn't empty: it stays.
const PAGES = ["about:newtab", "about:home", "about:privatebrowsing"];
browser.tabs.onCreated.addListener(t => {
  if (t.openerTabId !== undefined || !PAGES.includes(t.url)) fresh.set(t.id, t.openerTabId);
});
browser.tabs.onRemoved.addListener(id => { fresh.delete(id); at.delete(id); returning.delete(id); });
browser.webNavigation.onCommitted.addListener(n => {
  if (n.frameId) return;
  if (n.url !== "about:blank") fresh.delete(n.tabId);
  if (/^https?:\/\/([a-z0-9-]+\.)*youtube\.com\//i.test(n.url)) at.set(n.tabId, n.url); else at.delete(n.tabId);
  returned(n);
});

// Back from a video's page: now the app's link isn't stopped by the way back.
function returned(n) {
  const link = returning.get(n.tabId);
  if (!link || appLink(n.url)) return;
  returning.delete(n.tabId);
  open(n.tabId, link);
}

// Not from a click we saw, such as the next video by autoplay. Go back, so it doesn't play here too.
browser.webNavigation.onHistoryStateUpdated.addListener(n => {
  if (n.frameId) return;
  returned(n);
  const before = at.get(n.tabId), link = appLink(n.url);
  at.set(n.tabId, n.url);
  // From one video to another: someone watches in the browser on purpose, or only the address changed.
  if (!on || !link || !before || appLink(before)) return;
  returning.set(n.tabId, link);
  browser.tabs.goBack(n.tabId).catch(() => returning.delete(n.tabId));
}, { url: [{ hostSuffix: "youtube.com" }] });

function show() {
  browser.browserAction.setBadgeText({ text: on ? "" : "off" });
  browser.browserAction.setTitle({ title: on ? "YouTube opens in TeslaTube" : "YouTube opens in the browser" });
}
browser.browserAction.onClicked.addListener(() => { on = !on; browser.storage.local.set({ on }); show(); });
browser.storage.local.get({ on: true }).then(s => { on = s.on; show(); });
