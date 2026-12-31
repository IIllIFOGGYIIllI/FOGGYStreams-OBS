# FOGGYStreams OBS

Official FOGGYStreams OBS Overlays, Widgets And Scene Collections.

## Overlay Hub

https://iillifoggyiilli.github.io/FOGGYStreams-OBS/

## Available Packs

- GTA VI / Vice City Broadcast v1.4: 12 scenes, 17 hosted sources, 1920 × 1080, ten-minute Starting Soon timer, timer-free BRB, no webcam.

- WWE 2K26 / Ringside Broadcast v1.0: 15 scenes, 20 hosted sources, editable match cards, results and championship spotlight. Includes 10-minute start, timer-free BRB and no webcam.

DayZ, FiveM and BeamNG.drive dedicated packs are planned. FOGGYStreams Variety v0.1.0 is available as an independent foundation with manual browser-source setup.

## Setup

Import the JSON from downloads/ or copy individual Browser Source URLs from the control room. Add gameplay and audio capture in OBS. Use the existing Twitch alert browser source for automatic alerts. Manual alerts and goals use browser-local storage; test dock synchronisation first. No Python server, BAT file or extra desktop application required. The old GTA VI website remains unchanged. Do not commit Twitch credentials or private alert URLs.

## GitHub Pages

In Settings → Pages, choose GitHub Actions as the source. Run the Publish FOGGYStreams OBS workflow if necessary. The workflow validates the overlay script and scene references before deployment.

## Artwork

Hub images link to publisher Steam artwork, Rockstar's GTA VI screenshot gallery and the FiveM logo on Wikimedia Commons. The Universal card uses original branding. No publisher affiliation is implied. Remote artwork may change; fallback titles are provided.

## WWE Ringside Production 2.0

21 scenes, 26 browser sources, match format library, saved event rundown, 4/8/16 entrant brackets, Rumble/Gauntlet tracker, mystery reveals, preview of published graphics and Program Output. Manual game data; test OBS dock synchronisation first. Portraits are optional authorised HTTPS URLs.

## Ringside Production 3.0 — Broadcast Graphics

Portrait-led 1080p match graphics, theme-specific palettes, mirrored tournament layouts and compact Royal Rumble lower thirds with entry/elimination notices and manual countdowns. Eight official WWE profile images linked from WWE.com (not game renders; may depict real-world belts), plus custom roster artwork. Demo URLs never affect Program Output. Existing OBS v2.0 collection URLs remain compatible. Research: https://www.wwe.com/article/2025-king-queen-of-the-ring-tournament-bracket ; https://awfulannouncing.com/wwe/royal-rumble-new-lower-third-graphic-ticker.html ; https://www.wwe.com/shows/raw/2025-03-31/article/jimmy-uso-takes-on-gunther ; https://www.wwe.com/shows/smackdown/2025-02-21/article/cody-rhodes-damian-priest-braun-strowman-vs-solo-sikoa-jacob-fatu . Unofficial fan-created graphics; not WWE's proprietary broadcast package.

## WWE 3.1 — Customisation

Free-text match type/format with suggestions, per-match on-air heading and descriptions, custom result fields, portrait URL per entrant, editable global broadcast captions, per-scene text and colour overrides, duplication, editable tournament and Rumble entrants without reset, all-at-once elimination tracking. Changes are saved backstage until applied; browser storage and OBS dock sync are still required.

## WWE 3.2 — Automatic Portraits

Searchable roster picker for match cards, tournaments and Rumbles; automatic normalized/alias lookup, portrait previews, and manual artwork overrides. Built-in WWE profile images include The Miz, Jeff Hardy, Chad Gable and Rey Fenix. The build indexes public image links from https://www.thesmackdownhotel.com/wwe2k26/roster/ and https://www.wwe.com/superstars. Portraits are externally hosted and not all game variants are guaranteed. Source rights remain with their respective owners. The importer is best-effort and logs its actual count in Actions.

## WWE 3.3 — Roster gallery and artwork coverage

Uses the game-roster index that previously returned 512 links. Each link is checked for image content; coverage is published in `wwe-2k26/roster-coverage.json` and GitHub Actions. Editor includes a searchable visual gallery, direct portrait selection, entrant editing, ordering and mystery flags. Penta and Drew McIntyre are included alongside The Miz, Jeff Hardy, Chad Gable and Rey Fenix. External artwork remains on its original hosts; an HTTP check does not guarantee exact in-game attire. OBS URLs and saved shows remain compatible.

## WWE 3.4 — True Preview / Program Separation

The right monitor previews the selected draft through tab-local session storage. The left monitor shows only published overlay state, not an OBS video feed. Take Cue To Air publishes the complete prepared snapshot. Empty/invalid cues remain clear, and demo data is excluded from both monitors. Clear Program does not affect the draft or preview. OBS URLs remain unchanged.

## GTA VI 2.0 — Vice City Broadcast Studio

All seven full-screen scenes have independent text settings, with editable shared branding and labels, a dedicated draft preview, published overlay monitor, theme palettes, custom HTTPS background, global and per-scene title settings, visibility toggles, starting countdown and clock settings, live widgets, and settings backup. Existing OBS URLs, local storage key and scene collection remain compatible. OBS dock/source synchronisation still needs a real OBS test. WWE source files are unchanged.

## GTA VI 2.1 — OBS Direct Synchronisation

Use OBS Studio's built-in WebSocket server (Tools → WebSocket Server Settings) with authentication enabled. In Opera GX, open the studio's OBS Setup & Backup tab and connect using the local port and password. No external relay, additional software or paid hosting is used. Saved settings are sent via the obs-browser emit_event vendor request; draft settings remain local. The controller reconnects while the page is open and re-sends published state every two seconds so newly activated sources receive it. The password is memory-only. Existing browser source URLs remain compatible; refresh stale v2.0 sources once after deploying. Confirm the cyan test message in OBS; a vendor acknowledgement alone cannot confirm visual output.


## Tournament Production Workflow

Ringside Live tournament brackets support **4 or 8 entrants**. Entrant order determines the first-round pairings. Build the bracket in the Tournament tab, then prepare the individual matches in Event Setup and operate them from the Live Director. After each match, record the same winner in the Tournament tab; the winner advances backstage. Select **Take Bracket To Air** to publish the updated bracket. The Live Director's match result does not currently advance the tournament bracket automatically. The final bracket graphic highlights the champion after the final winner is recorded.

For a clean broadcast, use Preview before taking graphics to Program, publish the event rundown and tournament bracket between matches, take each match card to air before gameplay, and use **Return To Gameplay** to clear the graphic. Keep the Program Output and OBS preview monitors visible while producing.


## Self-Hosted WWE 2K26 Artwork — Ringside Live 4.3.0

Built-in Superstar portraits are now downloaded during deployment and stored in the site's own `wwe-2k26/assets/roster/` folder. The published roster manifest contains local asset paths rather than external image URLs, so the control room and broadcast graphics do not depend on WWE or third-party image servers during use. The build reuses a private GitHub Actions image cache and reports the exact number of locally hosted portraits and their total size. Custom artwork URLs remain supported as manual overrides. WWE and game artwork remains the property of its respective owners.


## Tournament Bracket Presentation — Ringside Live 4.4.0

The on-air bracket now uses a conventional mirrored tournament layout. Eight-entrant brackets place quarter-finals at the outer edges, semi-finals in the inner columns and the championship final in the centre. Four-entrant brackets show the two semi-finals feeding into the centre final. SVG advancement paths connect each round, winners are highlighted, and the completed final adds a King of the Ring champion panel. Both the control-room preview and Program output use the same broadcast renderer.

## GTA VI 3.1.2 — Standard Vice City

The standard animated Vice City presentation is restored across all sources. Existing scene settings, custom text, overlays and Twitch, YouTube and Kick branding remain compatible. Apply off-air or use Force Update Existing OBS Sources to refresh to v3.1.2. Platform branding does not configure automatic alerts or streaming destinations.

## GTA VI 3.2.0 — Cinematic Vice City environments

All five modern background presets have been rebuilt as original, detailed 1920 × 1080 vector illustrations: Art Deco Ocean Drive, sunset boulevard, downtown bay skyline, rain-soaked neon district and luxury marina. Each has distinct architectural silhouettes, foreground composition, lighting and atmospheric perspective. Existing preset IDs, scene overrides, custom artwork, reduced-motion settings and transparent gameplay layouts remain compatible. Classic Synthwave remains available as the original retro option. The WWE package is unchanged.

## Ringside Live 4.15.1 — Championship belt artwork

The eleven standard championships use their corresponding WWE 2K26 belt renders, sourced from [The SmackDown Hotel championship guide](https://www.thesmackdownhotel.com/news/wwe2k26/wwe-2k26-championship-titles-full-list-of-all-championships). Deployment caches the artwork locally with original URL fallback. Match cards, animated rundowns, Up Next, vacant and held title spotlights, results and named championship tournaments share the mapping. Unknown custom or historical titles are not assigned incorrect modern belts. Show data is unchanged. Artwork belongs to its respective rights holders.

## Ringside Live 4.15.2 — Vacant championship previews

All eleven standard belt images were successfully cached in the previous deployment. The championship register now shows belt thumbnails, and blank, missing or lower-case vacant holders render as Vacant without suppressing artwork. Editing a championship cues its spotlight; previewing a blank holder retains the selected title. No match or title history is reset.


## Ringside Live 4.16.0 — A New Era: Part II
Use **Live Director → Prepare A New Era — Part II** off-air. The one-time preset archives the previous show and tournament without resetting championship history, restores only vacant reported Part I champion records, and rejects conflicting holders. It loads the agreed 13-match card, 50 distinct wrestlers and the linked eight-person Undisputed WWE Championship tournament. Three four-team elimination matches treat each team as one entrant, retaining both members for cards and champion results. Configure matches separately in WWE 2K26; the preset does not publish graphics automatically.


## Ringside Live 4.16.1 — Tag team portrait correction
Explicitly positioned, individually resolved member portraits for all team graphics, with independent silhouette fallbacks. Previously saved Part II cards can recover missing member metadata by championship and team name; no event reset required.


## Ringside Live 4.16.2 — Pre-show readiness and live safeguards
Live Director shows saved-card readiness, expected tournament qualifiers, configured portrait candidates, title confirmation reminders and a local show backup shortcut. Completed results are protected against repeat live winner/elimination actions; deliberate corrections remain available through existing Event Setup. Championship confirmation may select the next ready match without publishing another graphic. Branding retains the event name. Team elimination trackers explicitly identify teams. Existing show data is not reset.


## Ringside Live 4.16.3 — Live remaining rundown
The existing Event Rundown cue now derives its remaining matches from the latest saved results, preserving original running-order numbers and linked qualifier placeholders. Full Event Card is a separate cue for recaps. Only the first outstanding match is labelled Coming Up Next; later matches say Still To Come or Main Event. Completed cards in the full recap say Match Complete. No automatic interruption of gameplay; take the rundown to air when desired. Recalling a rundown rebuilds it from current results.


## Ringside Live 4.16.4 — Upcoming matches only
All on-air event rundowns exclude completed matches, even legacy full-event cues. Removed the full recap option. Before the first result, the remaining rundown naturally contains the whole card. Completed matches remain in the backstage queue and records. If all matches are complete the rundown cannot be taken to air.


## Ringside Live 4.17.0 — Promos & Storylines (foundation)
Open Promos & Storylines in Live Director. Suggest Rivalries From Results derives proposed storylines from saved championship-deciding matches and last recorded eliminations, including completed archived events. Edit or create storylines; status is producer-controlled. Draft Challenge Promo creates editable fictional dialogue. Save & Cue Promo, use Previous/Next Page to preview, then Take Page To Air explicitly. A blank line separates pages (up to 8 pages, 320 characters each). Only the selected page is published; later scripts and backstage story notes remain private. Promo history is included in local show backups. No external AI service, automatic booking, voice generation or match-result changes. Existing OBS Program source handles the new graphic after refresh.


## Ringside Live 4.17.1 — Automatic creative preparation
Creative automation is enabled by default and runs on loading the director, saving results and confirming champions. Evidence-linked rivalries and editable fictional promos are prepared locally, without modifying match outcomes. New head-to-head results produce new rivalry-update promos; reloading does not duplicate them. Paused/resolved rivalries are excluded. Play Next Promo in Live Director or Play Entire Promo in the creative workspace starts manual-authorized, reading-time-based playback; subsequent pages advance automatically and the graphic clears after the last page. Taking a different graphic to air cancels playback. No unattended broadcast start, voice generation, or autonomous booking. Automatic playback requires the PC Live Director to stay running; reloading interrupts its playback controller. Existing manual opening promos and completed match records remain intact.


## FOGGYStreams Variety v0.1.0 — Foundation

Open `variety/` from the Overlay Hub. The independent package includes eight 1920 × 1080 browser scenes (Starting Soon, Gameplay, Be Right Back, Intermission, Game Switching, Just Chatting, Stream Ending and Technical Difficulties), seven theme palettes, an optional locally selected profile picture, a ten-minute default countdown, a transparent gameplay overlay, optional objective/progress display, and a published scene preview. Apply Settings publishes values; Start Countdown resets the timer explicitly. Add browser sources manually using the copied URLs. Existing chat and alert sources are separate. The dedicated `foggystreamsVarietyStateV1` OBS WebSocket event and local storage key are independent of GTA VI and Ringside Live. OBS connection requires a real source test; acknowledgement alone does not establish visual output. No new OBS scene collection, automated scene switching, remote phone control, game API integration or automatic clip export is included in this foundation. Highlight markers store manually marked elapsed timestamps in one local session; start the session at actual stream start and export CSV before resetting. The profile picture is chosen locally by the user and is not committed to GitHub. GTA VI and WWE files are unchanged.


## FOGGYStreams Variety v0.2.0 — Scene Design

Scene Design provides per-scene title/message, composition, theme override, HTTPS background image with shading, gameplay badge/objective placement, social footer selection and optional chat areas. Seven original vector environments share the renderer but use different scenery. The Starting Soon countdown supports start, pause, resume and reset. The new Transition browser source plays a one-shot animated wipe on load; refresh or activate it with OBS's browser-source refresh option to replay it. It does not switch OBS scenes or create an OBS native stinger. The chat reservation requires a separate existing chat browser source; no actual chat feed is embedded. Apply Settings publishes changes; previously saved state and marker history are retained. Existing URLs and the dedicated Variety storage/event namespace remain compatible. GTA VI and Ringside Live files are unchanged. Real OBS and visual testing remain necessary.


## FOGGYStreams Variety v0.4.0 — OBS Integration

Alert changes are deferred: keep using Alert Studio and existing StreamElements inputs. In Variety → OBS Setup, connect to local OBS WebSocket v5. Choose either Download OBS Scene Collection (import as a separate collection with nine Variety scenes and browser sources) or Set Up Variety Scenes in OBS (adds missing namespaced scenes to the currently active collection, so existing inputs can be reused). Automatic setup requires a 1920 × 1080 base canvas. It does not change resolution, scene collections, or unrelated source settings. Setup, refresh and input reuse are disabled during streaming/recording. Existing nonempty conflicting scenes and mismatched source names are skipped. Reuse existing input adds a scene item only; position/size it in OBS. Refresh updates the version parameter and reloads only exact Variety browser URLs, preserving other settings. Select a preview scene and Take Selected Scene To Air to switch to a verified, enabled Variety scene; the one-shot Transition source is excluded from direct program switching. The collection is a template without game capture, audio, chat or alert secrets; do not import and auto-create redundantly. Existing GTA VI and WWE package files remain untouched. Mocked protocol tests and structural collection checks do not substitute for actual OBS import, live connection and rendering tests.


## FOGGYStreams Variety v0.5.0 — Stream Preparation

Stream Plan provides an editable local rundown, current/next game and theme loading, and a six-item manual readiness checklist. Loading a segment publishes settings and selects the preview; it never switches the OBS program automatically. The optional New Year countdown is shown on Intermission only and targets midnight Sydney AEDT on 1 January 2027 (31 December 2026 13:00 UTC), then displays Happy New Year. It is disabled by default and does not replace the Starting Soon timer. Settings export/restore includes the applied design and rundown, not the OBS password or highlight history; restore resets the Starting Soon countdown. The existing v0.4.0 OBS scene collection remains compatible: refresh its Variety sources using OBS Setup. Keep the control room connected during broadcasting and verify actual video and audio with a test recording. No alert, GTA VI or Ringside Live changes in this update.


## FOGGYStreams Variety v0.5.1 — Dedicated New Year Scene

Supersedes the v0.5.0 Intermission countdown. New Year Countdown is a standalone full-screen browser source (`variety/index.html?scene=newyear&v=0.5.1`), preview and OBS program scene. It automatically computes the remaining time from the device clock to local midnight on 1 January 2027, displays the local timezone and time, and stays in the Happy New Year state after midnight, including after source reload. No manual start or OBS WebSocket connection is required for the clock. Use Windows automatic time/timezone settings for accurate synchronization. Normal Intermission and Starting Soon are unaffected. Existing OBS collections: run Set Up Variety Scenes in OBS off-air to add the missing scene only, then refresh existing Variety sources if required. New installations may import the new ten-scene v0.5.1 collection. Existing v0.4.0 downloads are retained. The clock depends on the accuracy of the local computer clock; actual OBS rendering remains to be tested.


## FOGGYStreams New Year 2027 v1.0.0 — Independent Event Pack

New Year is a separate Overlay Hub pack at `new-year/`, not a Variety scene or a shared settings dependency. It has its own control room, full-screen countdown, compact transparent gameplay timer, ten-second rehearsal preview and standalone OBS collection. Real source URLs contain no demo parameter. Both sources calculate the countdown directly from the local device clock to 1 January 2027 at midnight; after midnight they remain in celebration mode. Existing Variety v0.5.1 New Year source URLs redirect to the independent full-screen countdown for backward compatibility. Variety v0.5.2 has nine regular scenes again, with no seasonal controls. To keep the current OBS collection, add the independent source manually to a new scene rather than importing a separate collection midstream. Clock accuracy depends on Windows time and timezone; stream latency and actual OBS rendering must be tested.


## New Year v1.1.0 — Midnight Fireworks Spectacular

The independent New Year pack now uses the supplied neon kangaroo profile artwork and displays New Year's Eve branding before midnight. A four-minute, six-chapter visual fireworks presentation automatically begins at local midnight, reveals 2027, and finishes with a persistent Happy New Year screen. The renderer uses deterministic scheduled canvas particles at a capped 30 FPS update rate, with ten shell/effect types, a waterfront skyline, and a grand finale. Reloading or switching back to the scene during the show resumes the appropriate point in the timeline instead of restarting it. The compact source remains a transparent, simple countdown without full-screen effects. Chapter preview and ten-second countdown rehearsal use demo-only URLs; OBS collection links use real local time. The presentation is visual-only, without an embedded soundtrack or real-world event feed. Actual OBS rendering and performance should be checked before broadcasting. Other overlay packages are unchanged.


## New Year v1.2.0 — Fireworks Audio

The full-screen show includes original synthesized stereo launch sounds, whistles, layered booms, crackling tails and controlled dynamics, synchronized with the visual schedule. It uses 45% volume by default. Copy the URL after changing sound or volume in the control room. The compact timer is silent. A public-domain 2009 fireworks recording by ezwa (https://commons.wikimedia.org/wiki/File:Fireworks_in_distance_5.ogg) is fetched and checksum-verified during deployment when available; no external recording is required for the synchronized sound engine. The OBS collection routes the full-screen source to the audio mixer. Browser autoplay may require an Interact click; test audio and recording before broadcast. Existing URLs remain functional. No music is included.


## New Year v1.2.1 — Real recorded fireworks audio

Replaces every synthesized whistle, boom and crackle with a four-minute edited excerpt of [WWS Fireworks](https://commons.wikimedia.org/wiki/File:WWS_Fireworks.ogg), recorded by Work With Sounds / Torsten Nilsson in Norrköping on 31 December 2014, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The excerpt is level-adjusted and faded; attribution appears in the control room and on the broadcast during playback. The original recording is fetched, transcoded and duration-checked during deployment. Playback begins at local midnight and resumes at the correct position after refresh. The recording follows the same four-minute clock as the visuals, but individual recorded bursts are not matched to individual rendered shells. No synthetic sounds or fallback tones remain. Sound test previews a real twelve-second excerpt. Compact source stays silent. Actual listening and OBS audio testing are still required.


## New Year v1.3.0 — Individual recorded fireworks

Uses isolated CC0 Freesound recordings (Rudmer_Rotteveel, LukaCafuka and j1987) instead of synthetic effects or a continuous event recording. The staging script retrieves public preview audio, verifies short durations, derives transient offsets, normalizes peaks and packages the samples. The browser aligns recorded bursts with the deterministic visual timeline, varies recordings by shell type, pans them, and adds recorded crackle tails. No old crowd/music recording or synthetic sound plays as fallback: an incomplete required sample bank stays silent. Source preview quality has not been auditioned; test the individual effects and full rehearsal in OBS before use.


## New Year v1.4.0 — Final audio variety and readiness

Expands the sample bank with three more CC0 isolated bursts by Rudmer_Rotteveel (336005, 336004, 336010), a single explosion by vialgames (736641), and pop/crackle by el_boss (588198). Each available recording can be auditioned individually; the selector reports deployed sample count. Deterministic no-repeat selection within compatible pools, subtle playback-rate and gain variation, rate-aware transient timing, and density-aware mixing reduce repetition without synthetic effects. The required core sample bank must be available or deployment fails, preserving the previous live version. The four-minute visual sequence, local midnight target, silent compact timer and 45% default volume remain unchanged. Use the existing OBS collection, copy the new full-screen source URL, enable mixer routing, and test before midnight. Audio quality remains subject to listening in OBS.
