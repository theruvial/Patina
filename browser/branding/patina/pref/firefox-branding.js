/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// This file contains branding-specific prefs.

pref("startup.homepage_override_url", "");
pref("startup.homepage_welcome_url", "");
pref("startup.homepage_welcome_url.additional", "");
// The time interval between checks for a new version (in seconds)
pref("app.update.interval", 86400); // 24 hours
// Give the user x seconds to react before showing the big UI. default=24 hours
pref("app.update.promptWaitTime", 86400);
// URL user can browse to manually if for some reason all update installation
// attempts fail.
pref("app.update.url.manual", "");  // Patina builds have no updater (--disable-updater)
// A default value for the "More information about this update" link
// supplied in the "An update is available" page of the update wizard.
pref("app.update.url.details", "");

// The number of days a binary is permitted to be old
// without checking for an update.  This assumes that
// app.update.checkInstallTime is true.
pref("app.update.checkInstallTime.days", 2);

// Give the user x seconds to reboot before showing a badge on the hamburger
// button. default=immediately
pref("app.update.badgeWaitTime", 0);

// Number of usages of the web console.
// If this is less than 5, then pasting code into the web console is disabled
pref("devtools.selfxss.count", 5);

// ---------------------------------------------------------------------------
// Patina defaults (2026-12-12). Kept in the branding dir, not firefox.js, so
// rebasing onto new Firefox versions doesn't conflict. Measured with
// C:\mozilla-source\bench (Phase A, Nightly 164 dev build, 20 startup + 10
// full runs per set). Security features (Fission, sandboxing, Safe Browsing,
// Remote Settings/blocklists/CRLite, add-on signing) are left at defaults.
// ActivityStream only fills in its own defaults when none exists
// (ActivityStreamPrefs.sys.mjs DefaultPrefs.init), so setting them here sticks.

// --- quiet: no phoning home, ads or sponsored feeds ------------------------
// No measurable startup/memory change on its own; kept for privacy and to
// avoid background network work. (Non-official builds already skip some
// telemetry uploads.)
pref("datareporting.healthreport.uploadEnabled", false);   // health report upload
pref("datareporting.usage.uploadEnabled", false);          // daily usage ping
pref("toolkit.telemetry.archive.enabled", false);          // local ping archive (disk writes)
pref("toolkit.telemetry.bhrPing.enabled", false);          // hang reports
pref("toolkit.telemetry.newProfilePing.enabled", false);
pref("toolkit.telemetry.shutdownPingSender.enabled", false);  // spawns pingsender at exit
pref("toolkit.telemetry.firstShutdownPing.enabled", false);
pref("app.shield.optoutstudies.enabled", false);           // no Shield/Nimbus studies
pref("nimbus.rollouts.enabled", false);                    // no remote feature rollouts
pref("browser.newtabpage.activity-stream.showSponsored", false);         // sponsored stories
pref("browser.newtabpage.activity-stream.system.showSponsored", false);
pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false); // sponsored shortcuts
pref("browser.newtabpage.activity-stream.feeds.section.topstories", false); // story feed fetch
pref("browser.newtabpage.activity-stream.feeds.system.topstories", false);
pref("browser.newtabpage.activity-stream.telemetry", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);   // add-on recommendations
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features", false); // feature recommendations
pref("extensions.htmlaboutaddons.recommendations.enabled", false); // about:addons recommendations
pref("extensions.getAddons.showPane", false);              // "Recommendations" pane
pref("browser.discovery.enabled", false);                  // personalised extension suggestions

// --- lean: less work at startup ---------------------------------------------
// Measured: idle memory -21.6 MB (95% CI -22.1..-20.0) with no startup-time
// regression. Cost: Ctrl+T paints about:newtab on demand instead of from a
// hidden preloaded page, and only 1 spare content process is kept warm for
// new sites instead of 3. Prelaunch 0 saved a further ~9 MB but makes every
// new-site process pay the full launch cost, so it was not adopted.
pref("browser.newtab.preload", false);
pref("dom.ipc.processPrelaunch.fission.number", 1);

// --- Safe Browsing: lists our own API key can download ----------------------
// Firefox's default google5 list set also names goog-badbinurl-proto (mwb-4b)
// and goog-downloadwhite-proto (csdda-32b). Google answers 404 for those two
// to any key that is not Mozilla's, and one 404 fails the whole batch update,
// so with the default set NO list downloads and Safe Browsing sits in back-off
// (seen 2026-12-13: test phishing/malware pages loaded with no warning).
// This keeps every list a non-Mozilla key can get. It does not weaken Safe
// Browsing: without it nothing is protected at all. Download reputation for
// binaries (the two dropped lists) needs Mozilla's key either way.
pref("browser.safebrowsing.provider.google5.lists", "goog-phish-proto,googpub-phish-proto,goog-malware-proto,goog-unwanted-proto,goog-harmful-proto,goog-globalcache-proto");
