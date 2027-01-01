// What the app gets from a YouTube address: the video, and if given the start time and playlist.
// Nothing else of the address is passed on. The app checks it again. SPDX-License-Identifier: MIT
"use strict";

// "teslatube://watch?v=..." or null when this isn't a video's page.
function appLink(address) {
  let u;
  try { u = new URL(address); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  let video = null;
  if (u.host === "youtu.be") video = u.pathname.slice(1);
  else if (["www.youtube.com", "youtube.com", "m.youtube.com"].includes(u.host)) {
    if (u.pathname === "/watch") video = u.searchParams.get("v");
    else video = (/^\/(?:shorts|live)\/([^/]+)\/?$/.exec(u.pathname) || [])[1];
  }
  if (!video || !/^[\w-]{11}$/.test(video)) return null;
  let link = "teslatube://watch?v=" + video;
  const list = u.searchParams.get("list");
  // Watch Later and the liked list can't be read by their name alone.
  if (list && /^[\w-]{2,64}$/.test(list) && list !== "WL" && list !== "LL") link += "&list=" + list;
  const t = /^(?:(\d{1,3})h)?(?:(\d{1,4})m)?(?:(\d{1,6})s?)?$/.exec(u.searchParams.get("t") || u.searchParams.get("start") || "");
  const start = t ? (t[1] || 0) * 3600 + (t[2] || 0) * 60 + +(t[3] || 0) : 0;
  return start ? link + "&t=" + start : link;
}

if (typeof module !== "undefined") module.exports = { appLink };
