# ZG Telemetry Deck

**Local-only, display-only Star Citizen Telemetry dashboard and transparent OBS Browser Source chyron.**
*an app brought to you by ZG. (and Grok)*

ZG Telemetry Deck is a single, standalone Windows app. It reads Star Citizen's official local Telemetry API (`sc.game.telemetry.v1.GameTelemetryService.TelemetryStream` on `127.0.0.1:2942`) and shows live cockpit-style displays in your browser, on a side monitor, or as a transparent overlay in OBS Studio.

Current version: **v4.2.0** · Tested against SC Alpha 5.0.0 / telemetry SDK sc-5.0.4

## What's New in v4.2.0 (Full Vehicle Wireframes)

- **159 vehicle outlines in 167 SVG poses:** expanded the Glance vehicle views to 131 ships and 28 ground vehicles (covering 238 catalog identities), using original theme-aware top-down wireframes. Unrecognized vehicles still use the generic outlines.
- **Alternate poses:** Corsair, Scorpius, Reliant Kore, Hull A, Hull C, Fury, Eclipse and Khartu-al include two poses each. These ships display their default flight pose until live pose switching is verified in-game.
- **GitHub-built releases:** starting with v4.2.0, version tags trigger GitHub Actions to test, build, attest and publish the Windows release automatically. The executable remains unsigned for Windows.

## What's New in v4.1.2 (Security Update)

- Built with Go 1.27.5 and updated `golang.org/x/net` to v0.65.0, fixing CVE-2026-97044, CVE-2026-97047, CVE-2026-97048, CVE-2026-97049, CVE-2026-97050 and CVE-2026-97053.
- Added GitHub Actions CI for tests and Windows builds. Releases remain manual.
- Thanks to @Heavybob for the contribution ([PR #1](https://github.com/zyllagaming/SC-Telemetry/pull/1)). No feature changes.

## What's New in v4.1.1 (Glance Polish)

- **Exact-class SVG matching fixed:** removed stray backspace bytes that broke the Ursa and MOLE word-boundary patterns, and silhouettes now match the normalized class ID first (`RSI_Ursa`, `RSI_Ursa_Medivac`, `TMBL_Cyclone_MT`, ...). Display names and seat identities are only used when no class ID is reported, so a Carrack renamed "Liberator" keeps the generic outline.
- **Glance / On-Foot accuracy:** Glance quantum transit now follows CIG's `TRAVELING` state; atmosphere reads `BREATHABLE` / `UNBREATHABLE`, radiation shows no invented `R/s` unit, Blood Drug Level is shown as an ordinal `BDL n` (not a percentage), outside armistice reads `OUTSIDE ARMISTICE`, unknown jurisdiction reads `NONE REPORTED`, and stick shaker is labeled `STICK SHAKER`.
- **Shield layout honesty:** `BUBBLE SHIELD` is reserved for exactly one reported shield face. When only aggregate shield health is reported, the ring is neutral and labeled `LAYOUT NOT REPORTED`.
- **Multi-alert inspection:** when more than one alert is active, the `+N more` pill is a clickable, keyboard-accessible toggle that opens a compact alert list inside Glance, tagging each item as `GAME REPORTED` or `APP THRESHOLD`. Overall health at or below 5% is labeled `LOW HEALTH` (app threshold), never inferred as incapacitated.
- **Tests:** new `node tools/test_frontend.mjs` frontend regression suite alongside the Go tests.

## What's New in v4.1.0 (Glance View, Exact-Class SVGs & On-Foot mobiGlas)

- **Default Glance View (+ Preserved Expanded Mode):** Calm, zero-scroll 3-zone cockpit layout (Flight, Vehicle Condition, Range & Status) with an exception-first alert bar and 2-line objective strip on both 1280×720 landscape and 1080×1920 portrait monitors. Switch anytime between **Glance** and **Expanded** (all customizable panels, full annunciator grid, 9-cell power bus, IFCS chips) in Settings or via `?view=glance|expanded`.
- **Exact-Class Original SVG Silhouettes (First 6 Classes):** Crisp, original top-down vector schematics for **Anvil Liberator**, **Tumbril Cyclone**, **RSI Ursa**, **Argo MOLE**, **Drake Vulture**, and **Aegis Gladius** paired with real 1/2/4-face shield arcs (plus an honest generic fallback for other hulls).
- **On-Foot mobiGlas Redesign:** Smoked-glass rounded cards with an overall biometric silhouette (no faked limb injuries), 5 circular arc gauges (Health, Temp, Heart Rate, O₂, BDL), Nutrition/Hydration bars, a 5-gauge Environment strip, Contracts, Notifications, and Law/Location.
- **Accuracy Polish:** Masked CIG's `>= 1,000,000 m` unavailable-altitude sentinel at the Go normalization boundary, serialized non-finite shield faces as `null` (never red `0%`), preserved `NOT REPORTED` for silent armed hoverbikes (Mirai Pulse/Nox), included steady minor warnings in Master Caution, labeled ship passengers as Crew Vitals / Environment, fixed PFD speed tape tick math, and added immediate disconnect/stale handling on both the dashboard and OBS chyron.

## Key Features

- **Portrait (1080×1920) and Landscape dashboards** — auto-picks the layout for your screen, or force it with `/portrait` or `?layout=portrait|landscape`.
- **Auto-switching Atmospheric Glass-Cockpit PFD** — switches to an aircraft-style primary flight display in atmosphere, with IAS, ASL, AGL, VSI tapes and an aviation HSI compass.
- **Dedicated Turret Gunner MFD** — activates automatically in gunner/turret seats.
- **Manufacturer-themed MFDs** — displays styled after each ship manufacturer's in-game HUD palette, including a bespoke **Tumbril Cyclone** ground-vehicle MFD, plus dedicated on-foot, mining and salvage views.
- **Ground vehicles, buggies & hoverbikes** — when Star Citizen 5.0 reports only your seat (e.g. `TMBL_Cyclone_SCItem_Seat_Driver_…` with no vehicle data), the deck identifies the vehicle and manufacturer from the seat name (Cyclone, Dragonfly, Nox, Pulse, STV, ROC, Ursa, and more), applies its manufacturer theme, and shows live environment conditions (atmosphere, external temp, radiation, gravity, pressure) plus driver vitals. The OBS chyron shows the vehicle name too.
- **Visual-only master caution / warning popups** — no audio alerts.
- **Session aUEC delta and deaths/incapacitations tracker** — with independent Web (dashboard) and OBS (chyron) toggles in Settings.
- **Rotating screenshot Standby screen** — shows Zylla Gaming Star Citizen captures while waiting for telemetry.
- **Clean system tray app and QUIT shutdown** — tray menu, in-app Quit button, and `/api/shutdown`; no lingering processes.
- **Transparent `/chyron` OBS Browser Source** — top- or bottom-center banner, with **strictly zero shard name / shard ID** shown on stream.

## Quick Start (Windows)

1. **Download** `ZG_SC_Telemetry.exe` from the [Releases](https://github.com/zyllagaming/SC-Telemetry/releases/latest) page and put it in its own folder, e.g. `C:\ZG_SC_Telemetry\`.
2. **Enable Star Citizen's local Telemetry API:** in Star Citizen, open *Options → Comms, FOIP, VR & Head Tracking* and enable **Game Telemetry** (generate a passphrase if prompted). ZG Telemetry Deck auto-detects the passphrase from `StarCitizen\<CHANNEL>\USER\Client\*\Profiles\default\attributes.xml` across LIVE / PTU / EPTU / TECH-PREVIEW / HOTFIX installs on any drive (C: through Z:). You can also enter the passphrase manually in Settings, or list extra install folders under `gameRoots` in `config.json`.
3. **Run** `ZG_SC_Telemetry.exe`. It sits in the Windows system tray and opens a clean chromeless dashboard window.
   - *Windows SmartScreen note:* This free, open-source `.exe` is not code-signed, so Windows may show "Windows protected your PC" on first launch. Verify the download against the SHA-256 published on the release page, or build it from source (below), before choosing **More info → Run anyway**. Only run copies downloaded from the official Zylla Gaming GitHub releases.
4. **Open the dashboard:** [http://127.0.0.1:8765](http://127.0.0.1:8765)
5. **Add the OBS overlay:** in OBS Studio add a **Browser Source** pointing to [http://127.0.0.1:8765/chyron](http://127.0.0.1:8765/chyron), size **1920×1080**.
   - Top-center (recommended): `http://127.0.0.1:8765/chyron?pos=top`
   - Bottom-center: `http://127.0.0.1:8765/chyron?pos=bottom`
   - Always-visible for positioning: `http://127.0.0.1:8765/chyron?pos=top&autohide=0`
   - Optional: `&delta=1|0`, `&deaths=1|0`

**Testing without the game:** open `http://127.0.0.1:8765/?demo=1`, or start the app with `ZG_SC_Telemetry.exe -demo`.

**Tablet / sim-pit viewing on your LAN (opt-in):** start with `ZG_SC_Telemetry.exe -lan` to bind `0.0.0.0` instead of local-only `127.0.0.1`, then open `http://<this-PC-LAN-IP>:8765` from the other device. Use this only on a trusted LAN: LAN clients can view the dashboard, chyron, live state and event stream (the snapshot includes shard fields even though the chyron never displays them), but raw diagnostics (`/api/raw`), settings, demo controls, passphrase entry, session reset and shutdown are refused for non-local requests. There is no application login, so anyone on that network can view the read-only pages. If `-game` points at a telemetry endpoint on another machine, the passphrase is sent to that host.

Other flags: `-port`, `-open=false`, `-fullscreen`, `-game <host:port>`, `-demo-scene <scene>`.

Quit cleanly with the top-bar **Quit** button, **Settings → Quit ZG Telemetry**, or the system tray menu.

## Building from Source

Requires [Go](https://go.dev/dl/) 1.27.5 or newer. All web assets (UI, fonts, logos, standby images) are embedded in the binary.

```bash
git clone https://github.com/zyllagaming/SC-Telemetry.git
cd SC-Telemetry
go build .
```

Cross-compile the Windows release build from any OS:

```bash
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H=windowsgui" -o dist_win/ZG_SC_Telemetry.exe .
```

### App icon & Windows version info

The Windows `.exe` carries the Zylla Gaming emblem as its app icon (Explorer, taskbar, Alt+Tab) and Windows version details (right-click → **Properties → Details**: File/Product Version, Product Name `ZG Telemetry Deck`, Company `Zylla Gaming`). Both come from the committed resource file `resource_windows_amd64.syso`, which Go links automatically into Windows amd64 builds only (Linux/macOS builds ignore it).

To make a release build with a versioned file name:

```bash
./tools/build_windows.sh
```

This writes `dist_win/ZG_SC_Telemetry_v<version>.exe` plus an identical `dist_win/ZG_SC_Telemetry.exe`. The version comes from one place, `const version = "..."` in `main.go`: bump it, then run the script. If [`goversioninfo`](https://github.com/josephspurrier/goversioninfo) is installed (`go install github.com/josephspurrier/goversioninfo/cmd/goversioninfo@latest`), the script updates `versioninfo.json` and regenerates `resource_windows_amd64.syso` with the new version before building.

- `assets/zg_telemetry.ico`: multi-size icon (16, 24, 32, 48, 64, 128, 256 px) made from `assets/zg_emblem_512.png` by `tools/make_icon.py` (only needed if the emblem changes).
- `tools/inspect_pe_resources.py <exe>`: lists the icon sizes and version strings embedded in a built `.exe`.

## Continuous integration

GitHub Actions runs on every push to `main`, on pull requests, and when started manually:

- Go tests on Linux and Windows
- frontend regression tests (`node tools/test_frontend.mjs`)
- `govulncheck` against the Go vulnerability database
- a Windows amd64 release build via `tools/build_windows.sh`

Download the `ZG_SC_Telemetry-windows-amd64` artifact from the workflow run to get `ZG_SC_Telemetry.exe` and the versioned `ZG_SC_Telemetry_v<version>.exe`.

## Releases

Releases are automatically built and published by the [Release workflow](.github/workflows/release.yml) on GitHub Actions when the maintainer pushes a version tag (`v*`, such as `v4.1.3`). The tag must match `const version` in `main.go`, and the tagged commit must be on `main`. The workflow runs the tests, builds the Windows executables, and publishes the release with `SHA256SUMS.txt` and GitHub build provenance attestations.

Starting with the first release after v4.1.2, you can verify a downloaded release file with the [GitHub CLI](https://cli.github.com/):

```bash
gh attestation verify ZG_SC_Telemetry.exe --repo zyllagaming/SC-Telemetry
```

The Windows executable is still not code-signed, so Windows SmartScreen may still show a warning.

## Zylla Gaming

- Twitch: [twitch.tv/zyllagaming](https://www.twitch.tv/zyllagaming)
- YouTube: [@ZyllaGaming](https://www.youtube.com/@ZyllaGaming)
- X: [@ZyllaGaming](https://x.com/ZyllaGaming)
- Rumble: [rumble.com/c/c-7723497](https://rumble.com/c/c-7723497)

**Star Citizen referral code:** `STAR-3GDR-6JJ9` — [https://robertsspaceindustries.com/enlist?referral=STAR-3GDR-6JJ9](https://robertsspaceindustries.com/enlist?referral=STAR-3GDR-6JJ9)

## CIG Compliance & Made By The Community

- **Strictly Display-Only (CIG Developer Terms Sec. 4):** a read-only TelemetryStream consumer. It never sends game actions and never calls `TriggerGameAction` or `ListTriggerableActions`.
- **Local-Only (CIG Developer Terms Sec. 5):** binds to `127.0.0.1` by default, with zero cloud, telemetry, or analytics uploads. The passphrase is auto-detected locally and never leaves your PC.
- **Made By The Community.**
- This is an independent, unofficial fan tool, neither endorsed nor supported by Roberts Space Industries or Cloud Imperium Games.

> Star Citizen®, Roberts Space Industries® and Cloud Imperium® are registered trademarks of Cloud Imperium Rights LLC.

## Star Citizen telemetry settings

- **Game Telemetry** (required): enables the local Telemetry API and passphrase.
- **Game Telemetry Debug Info** (optional): required for FPS, frame time, network ping and shard fields. Without it those readouts show `—`.
- **Game Telemetry Actions** is not needed. ZG Telemetry Deck is read-only and never triggers game actions.

## Accuracy & live testing

v4.0.5 is an accuracy pass based on a source audit against CIG SDK `sc-5.0.4`. Missing or unreported telemetry is shown as `—`, `NOT REPORTED` or `Unknown` instead of `0`, `OFF` or `SAFE`. Seated crew and passengers are shown as `SEATED` rather than on foot, and mining/salvage views follow the operator mode the game reports. Automated tests and demo fixtures do not replace live comparison: if a readout disagrees with your in-game HUD, please report it with a sanitized `/api/raw` capture.

Session aUEC change is the net observed wallet change since the app started (or since Session reset), not profit. Death and incapacitation counters are app-observed session totals.

## License

Source code: [MIT License](LICENSE), Copyright (c) 2026 Zylla Gaming. The MIT license applies to Zylla Gaming's own additions only; it does not relicense CIG's telemetry schemas or generated protocol code, which remain under the Star Citizen developer terms. Bundled fonts are under the SIL Open Font License (see `web/fonts/FONTS_LICENSE.txt`). Star Citizen developer terms are included in `licenses/`.
