// YouTube changes pages without loading them, so a click on a video is caught here, before YouTube
// sees it. "click" also covers the Enter key. SPDX-License-Identifier: MIT
"use strict";

let on = true;
browser.storage.local.get({ on: true }).then(s => { on = s.on; });
browser.storage.onChanged.addListener(c => { if (c.on) on = c.on.newValue; });

addEventListener("click", e => {
  // Only real, plain clicks. Others open a new tab, which the background script catches.
  if (!on || !e.isTrusted || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const a = e.composedPath().find(n => n.localName === "a" && n.href);
  if (!a || !appLink(a.href)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  browser.runtime.sendMessage(a.href);
}, true);
