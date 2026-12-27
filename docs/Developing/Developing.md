# Developing

Thanks for considering contributing to Pinepods! This page covers how the code is laid out and how to run it while you work on it. For how the pieces fit together at runtime, see [Container Fundamentals](./Container-Fundamentals.md).

- [The code](#the-code)
- [Setting up the dev environment](#setting-up-the-dev-environment)
- [Native desktop app (preview)](#native-desktop-app-preview)
- [Tests and checks](#tests-and-checks)
- [Git strategy](#git-strategy)
- [Resources for beginners](#resources-for-beginners)

## The code

Everything is in the [PinePods repository](https://github.com/madeofpendletonwool/PinePods):

| Directory | What it is |
|---|---|
| `web/` | The web app: Rust and [Yew](https://yew.rs), compiled to WebAssembly with [Trunk](https://trunkrs.dev). The same code builds the desktop app with Tauri. User-visible strings live in `web/src/translations/`. |
| `rust-api/` | The server: a Rust ([Axum](https://docs.rs/axum)) API. It includes the gpodder sync server, feed refreshes and the background scheduler. Routes are in `src/lib.rs`, handlers in `src/handlers/`, background services in `src/services/`. |
| `database_functions/`, `startup/` | Database migrations (Python, compiled into the image as `pinepods-db-setup`) and the container's startup scripts, nginx config and Horust services. |
| `mobile/` | The Android and iOS apps, in Flutter. User-visible strings live in `mobile/lib/l10n/app_en.arb`. |
| `desktop/` | The native desktop app (preview): Rust on [GPUI](https://gpui.rs) through [gpui-kit](https://gpui-kit.com). `desktop/core` is the shared engine (API client, sign-in, audio, media keys, now-playing socket); `desktop/app` is the UI. Strings live in `desktop/app/translations/`. See [Native desktop app](#native-desktop-app-preview). |
| `pinepods-ai/` | The optional AI container for transcripts and ad detection. See [AI Setup](../AI/Setup.md). |
| `deployment/` | Docker Compose files and the Helm chart. |

## Setting up the Dev Environment

### Prerequisites

- **[Rust](https://www.rust-lang.org/tools/install)** with the WebAssembly target: `rustup target add wasm32-unknown-unknown`
- **[Trunk](https://trunkrs.dev/)** to build and serve the web app
- **[Docker](https://docs.docker.com/get-docker/)** for the server and its database
- **[Git](https://git-scm.com/downloads)**
- **[Flutter](https://docs.flutter.dev/get-started/install)**, only if you work on the mobile apps

### Running the server

Build the image from the repository root and run it with one of the [compose files](https://github.com/madeofpendletonwool/PinePods/tree/main/deployment/docker/compose-files):

```bash
git clone https://github.com/madeofpendletonwool/PinePods.git
cd PinePods
docker build -f dockerfile -t madeofpendletonwool/pinepods:latest .
```

The server is then at `http://localhost:8040` with the compose files' defaults.

### Running the web app

```bash
cd web
RUSTFLAGS="--cfg=web_sys_unstable_apis --cfg getrandom_backend=\"wasm_js\"" trunk serve --features server_build --release
```

It's served at [localhost:8080](http://localhost:8080/) and rebuilds when you save a file. Click **Connect to Different Server** on the sign-in page and enter your server's address (`http://localhost:8040`):

![The Connect to Different Server button](/img/screenshots/different-server.webp)

The browser and the desktop app run the same build. Desktop-only features check `crate::desktop::is_desktop()` at runtime, so `cargo check --target wasm32-unknown-unknown` covers them. The `server_build` feature no longer changes anything and is kept so existing build commands keep working.

### The desktop app

```bash
cd web/src-tauri
cargo tauri dev
```

This runs `trunk serve` and opens the app against it. The native side (downloads, the local media server, saved login) is in `web/src-tauri/src`; `cargo test` there runs its tests, including downloads against a local test server and the app's commands called the way the page calls them. Set `PINEPODS_DATA_DIR` to a scratch folder to keep test runs away from your real downloads.

### The mobile apps

```bash
cd mobile
flutter pub get
flutter run
```

Sign in to your development server from the app, using your computer's LAN address rather than `localhost`.

## Native desktop app (preview)

`desktop/` holds a native desktop client written in Rust with GPUI, the GPU-rendered UI framework behind the Zed editor. Like GPUI, it's pre-1.0, and it will take over from the Tauri app once it covers what that app does.

```sh
cd desktop
cargo run -p pinepods-desktop
```

The first build compiles GPUI and takes several minutes. On Linux, install the packages GPUI needs (Vulkan, Wayland or X11, xkbcommon, fontconfig) and ALSA for audio.

To skip the login screen while you work, give it a server and an API key. Nothing is saved:

```sh
PINEPODS_SERVER=http://localhost:8040 PINEPODS_API_KEY=your-key cargo run -p pinepods-desktop
```

### What it does

- **Signing in**: with a username and password, a code from your authenticator app if your account has two-factor sign-in, or any OIDC provider your server offers. OIDC sign-ins finish in your browser, which then hands the app back a `pinepods://auth/callback` link. The sign-in screen says why a sign-in failed: wrong password, a server it can't reach, an address that isn't a Pinepods server, or a server older than 0.9.0. The key it gets is kept in the system keychain.
- **Account** (Settings): change your full name, username and email, change your password, turn two-factor sign-in on (scan the QR code, then confirm a code) or off, list, make and delete API keys (the key the app is using can't be deleted), sign out, or switch to another server.
- **Links**: `pinepods://podcast/<id>` and `pinepods://episode/<id>` open a podcast or episode in your library. A link given to a second copy of the app is passed to the one already running.
- **Listening**: Home, Feed, Search (your library, or Podcast Index, iTunes and YouTube to subscribe; transcripts and people too), Inbox, podcast and episode pages, Playlists, Collections, Queue (drag to reorder), Saved, History, Notes and Downloads. A full Now Playing view slides up from the player bar (⌘⇧P) with chapters, show notes and the transcript; the current transcript line follows playback and clicking a line jumps there.
- **Video**: episodes that are MP4 files play with their picture in Now Playing, also full screen. H.264 works everywhere and HEVC on macOS; for other formats you hear the sound.
- **Audio formats**: MP3, AAC (`.m4a`, `.mp4` and most `.aac` files), Opus and Vorbis in Ogg files, FLAC and WAV. HE-AAC plays without its highest notes. For anything else, such as WMA or WebM, the player says it can't play that format.
- **Streams**: HLS episodes and live streams play. A live stream shows **Live** in place of the seek bar. Streams can't be downloaded.
- **Other devices**: the devices button in the player lists where else you're signed in, and can move playback there or control it. Speakers and TVs show up too. Setting their volume, speed or sleep timer needs the web or mobile app.
- **Notes**: mark a moment, highlight a stretch of the transcript, or write a note. They're all on the Notes page, where you can search and export them.
- **Transcripts**: upload your own (`.srt`, `.vtt` or `.txt`), and save the server's as a file.
- **Picking several**: the checkbox button on a list, or on Podcasts, picks several at once to queue, save, label, hide, download, transcribe, change settings or unsubscribe.
- **Add from a link** on Podcasts takes a feed address, or a link to a podcast or a single episode.
- **Episode lists**: on a podcast's page you can search its episodes, show only unplayed or in-progress ones, sort by date or length, and mark them all played. The Feed has the same filter, and History shows when you played each episode.
- **Collections** group episodes your own way: use Add to collection… from an episode's ⋯ menu or page. Your saved episodes are the built-in Saved collection.
- **Podcast settings** (Settings on a podcast's page) set its own speed, intro and outro skips, silence trimming, server auto-download notifications, what shows in the Feed and Inbox, priority in the queue, and how many downloads to keep, on the server and on this computer. Speed, the outro skip and silence trimming apply straight away to an episode of that podcast that's playing; the intro skip applies from the next episode. Skip lengths in Settings also apply at once, including to the media keys and Control Center.
- **Downloads to this computer**: choose Download to this computer from an episode's ⋯ menu or page, or have a podcast keep its newest episodes here. You can move the folder in Settings → Downloads. Downloaded episodes play from the file. If the server can't be reached at startup, the app opens on your downloads. If it goes away later, a banner says so until it's back, and when an episode ends the next one in your queue that's on this computer plays.
- **Offline changes**: listening progress, and marking played, saving and queueing, are kept on this computer while the server can't be reached (the offline banner counts them) and sent once it's back, also after a restart. Progress carries when it was listened to, so the server keeps the newest position from any device rather than whichever arrived last.
- **Keyboard**: Tab and Shift-Tab move between controls, Enter and Space press them, the up and down arrows move between episodes in a list, Space plays and pauses when you aren't typing, and Esc closes Now Playing, dialogs and menus. Screen readers get names for every button. ⌘1–⌘9 open the sidebar's pages.
- **Desktop integration**: a full menu bar with shortcuts (⌘P play/pause, ⌘←/⌘→ skip, ⇧⌘. and ⇧⌘, speed, ⌘↑/⌘↓ volume, ⌘1–⌘9 pages; Ctrl on Linux and Windows), a tray icon with playback controls, and playback that continues when the window is closed (Settings → On this computer). That section also has starting with your computer, the mini player, notifications and the log to attach to bug reports. Only one copy runs at a time, and the window reopens where you left it. Media keys work through Now Playing on macOS, MPRIS on Linux and the system media controls on Windows. On Linux the tray needs StatusNotifier support (on GNOME, the AppIndicator extension).
- **Settings** has a list of sections like the web app's: Account, Appearance (theme, matching the system's light or dark look, Reduce motion, language, and which pages the sidebar shows), Playback (skip lengths on this computer; default speed, auto-play, SponsorBlock and more, saved to your account), Library (what new podcasts start with, download clean-up, labels, local podcasts), Downloads, Notifications (ntfy, Gotify or an HTTP request), On this computer, Sharing (shared links and your feeds), Connection (a second server address and custom headers), Sync, Import and export and About. Admins also get Users, Server settings, Sign-in providers, AI, Email and Tasks and backups, which can make, schedule and restore backups.
- **Second address and custom headers** follow the same rules as [in the mobile apps](../Mobile/ServerConnection.md): they're kept in the system keychain and sent only to your own server.
- **Still only in the web app**: reviewing the ads the AI found, matching podcasts to Podcast Index by hand, suggesting hosts and guests, and making custom themes (the app can use them).
- **OPML**: Settings → Import and export saves your subscriptions to a file, or reads an OPML file from another app and lists its podcasts (ones you already follow are left out) before following the ones you pick, with progress as the server adds them.
- **Stats** (in the sidebar) shows your listening for all time, this year or this month: time listened, episodes, active days, longest streak, time saved, listening by hour and day, top podcasts, episodes, people and categories, and library counts.
- **Look**: cover art tints the Now Playing view and page headers, pages show placeholders while loading, and Settings → Appearance has a Reduce motion switch. In narrow windows the sidebar folds to icons and Now Playing stacks.

Some variables help when checking a screen, such as for a screenshot (`desktop/README.md` lists the rest):

| Variable | What it does |
| --- | --- |
| `PINEPODS_PAGE` | Opens on a page instead of Home: `search`, `feed`, `inbox`, `notes`, `podcasts`, `playlists`, `queue`, `saved`, `history`, `downloads`, `stats` or `settings`; `PINEPODS_DEV_SETTINGS` picks a Settings section (`users`, `sync`, ...). `episode`, `podcast` and `playlist` open the first one there is, over their sidebar page. It always wins over the page remembered from last time. `now-playing` starts your first unfinished episode muted, pauses it and opens Now Playing. |
| `PINEPODS_THEME`, `PINEPODS_WINDOW` | Hold the app in a built-in theme (`PINEPODS_THEME=Nordic`) or open the window at a size (`PINEPODS_WINDOW=900x600`). |
| `PINEPODS_SEARCH` | Searches on opening the Search page, as `scope:words`. Scopes: `library`, `transcripts`, `people`, `podcastindex`, `itunes`, `youtube`. |
| `PINEPODS_DEV_OFFLINE` | `1` starts as if the server were unreachable: the offline banner shows, the app opens on Downloads and changes wait to be sent. |
| `PINEPODS_DEV_LOGIN` | Opens the sign-in screen for a server (`PINEPODS_DEV_LOGIN=http://localhost:8040`), whatever is saved. Add `PINEPODS_DEV_LOGIN_AS=user:password` to sign in straight away. |

Links only reach a packaged macOS app, whose `Info.plist` declares the `pinepods` scheme (`desktop/app/packaging/macos/Info.plist`). While developing, pass the link on the command line instead: `cargo run -p pinepods-desktop -- pinepods://podcast/3`.

`desktop/core/tests/server.rs` checks the app's calls against a real server. It changes, backs up and restores data, so give it a throwaway one: `PINEPODS_SERVER=... PINEPODS_API_KEY=... cargo test -p pinepods-core --test server -- --ignored --test-threads=1`.

The build compiles libopus, which needs CMake and a C compiler. Outside macOS it also compiles OpenH264 for video, which needs a C++ compiler.

Icons are [Phosphor](https://phosphoricons.com), bundled as SVG files. To add one, list it in `desktop/app/src/icons.rs` and run `desktop/scripts/fetch_icons.sh`, which downloads the regular and filled versions. The script also fetches the icons the web app offers for playlists.

It uses the same themes as the web app and saves theme changes to your account. It follows the system language unless you pick one in Settings. To add a string, put it in `desktop/app/translations/en.json`, then run `python3 desktop/scripts/seed_translations.py` to reuse any matching web translations.

### Installers and updates

To build installers for the platform you're on:

```sh
cargo install cargo-packager --locked
cd desktop
scripts/package.sh                 # add --version 0.9.3 to stamp a version
```

The packages land in `desktop/target/dist`:

| Platform | Packages |
| --- | --- |
| macOS | `PinePods-Desktop_<version>_<arch>.dmg`, plus `.app.tar.gz` for the updater. The app itself is in `desktop/target/packages`. |
| Windows | `PinePods-Desktop_<version>_x64-setup.exe` (NSIS) and `_x64_en-US.msi` |
| Linux | `PinePods-Desktop_<version>_amd64.deb` (package name `pinepods-desktop`, so it installs beside the Tauri app's `pinepods`) and `_x86_64.AppImage` |

Without signing keys the macOS app is signed ad hoc, so it runs on the Mac that built it but Gatekeeper blocks it on other Macs. The header of `scripts/package.sh` lists the variables for Developer ID signing, notarization, Windows signing and updater signatures.

The app checks for updates when it starts, every 12 hours while it runs, and when you choose **Check for Updates…** from the app menu. A new version shows as a strip above the page with **Install and restart** and **Later**. The download is checked against the updater's public key before anything runs (the same key the Tauri app uses). Then:

- **macOS**: the new app replaces the old one and PinePods starts again.
- **Windows**: PinePods quits and the installer runs.
- **AppImage**: the file replaces itself and PinePods starts again.
- **.deb**: the package opens in your system's software installer.
- **Any other Linux install** (a distribution's own package, a copied binary, or an AppImage in a folder you can't write to): the strip only says there's a new version. Get it the way you installed this one.

Turn the automatic check off under **Settings → About → Check for updates**. Development builds don't check. To try an update before publishing it, point `PINEPODS_UPDATE_MANIFEST` at a manifest; `PINEPODS_DEV_UPDATE_INSTALL=1` installs it without a click.

In CI, `.github/workflows/desktop-ci.yml` runs `cargo fmt --check`, clippy with warnings as errors and the tests on Linux, macOS and Windows for changes under `desktop/`. `.github/workflows/desktop-release.yml` builds the packages for macOS (Apple silicon and Intel), Windows x64 and Linux x86_64 and arm64. You can start it by hand with a version, and optionally a release tag to upload to. Published releases only trigger it once the repository variable `DESKTOP_RELEASES` is `true`. When it uploads to a release it also writes `pinepods-desktop.json`, the manifest the updater reads from the latest release. Each signing step runs only when its secrets exist:

| Secrets | Used for |
| --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Update signatures (`.sig` files and the manifest) |
| `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY` | Developer ID signing of the app and `.dmg` |
| `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` | Notarization |
| `WINDOWS_CERTIFICATE`, `WINDOWS_CERTIFICATE_PASSWORD` | Authenticode signing of the app, setup and `.msi` |

## Tests and checks

These run in CI on every pull request:

- **Server integration tests** boot the real API against a fresh Postgres, MariaDB or SQLite database for each test: `bash rust-api/scripts/integration-tests.sh` (add `--db postgres`, `--db mariadb` or `--db sqlite` for one database, and `-- <name>` to filter). They need Docker. See `rust-api/tests/README.md`.
- **Database changes:** write queries with `dialect_match!` in `rust-api/src/database/`. The `pg` arm also runs on SQLite, translated at runtime, so check it with `--db sqlite`. A new migration needs a SQLite branch and `sqlite=True`. Then regenerate `database_functions/sqlite_baseline.sql` with `python -m database_functions.sqlite_baseline <freshly migrated Postgres DSN>`; the tests fail until you do.
- **API spec:** `rust-api/openapi.json` is generated from the code. After changing an endpoint, regenerate it with `cd rust-api && cargo run -- --dump-openapi openapi.json`; CI fails if it's out of date. The [API reference](/docs/API/reference/) on this site is built from it.
- **Translations:** web UI text goes through `i18n.t("…")` with the English string in `web/src/translations/en.json`. Mobile UI text goes through `L.of(context)!.some_key` (or `L.current.some_key` where there's no `BuildContext`, such as after an `await`) with the English string in `mobile/lib/l10n/app_en.arb`. Only edit the English files; the other languages are translated on [Weblate](https://hosted.weblate.org). CI flags new hard-coded strings in both apps, and untranslated text falls back to English. In the web app only English is built in; other languages are fetched from `/static/translations/<lang>.json` when chosen. Mark a string that isn't UI text with `// i18n-ignore`.
- **Mobile:** `cd mobile && flutter test`.

---

## Git Strategy

### Git Flow

Like most Git repos, we are following the [Github Flow](https://guides.github.com/introduction/flow) standard.

1. Create a fork
2. Make any changes you want 🧑‍💻
3. Add, commit and push your changes to your branch/ fork
4. Head over to GitHub and create a Pull Request
5. Hit submit
6. Follow up with any reviews on your code
7. Merge 🎉

Please limit PRs to one feature/bug fix per PR. This will make it less complicated to merge your code if there's a problem with one thing but not the other.

### Git Branch Naming

The format of your branch name should be something similar to: `[TYPE]/[PR] [TITLE]`
For example, `FEATURE/Awesome feature` or `FIX/login server error`

### PR Guidelines

Once you've made your changes, and pushed them to your fork or branch, you're ready to open a pull request!

For a pull request to be merged, it must:

- Must be backwards compatible
- The build and tests (run by GH actions) must pass
- There must not be any merge conflicts

When you submit your PR, include some required info. Including:

- A brief description of your changes
- The issue or discussion number (if applicable)
- For UI related updates include a screenshot
- If any dependencies were added, explain why it was needed, state the cost associated, and confirm it does not introduce any security issues
- Finally hit submit!

---

## Resources for Beginners

New to Rust web development? Glad you're here! The following articles should point you in the right direction for getting up to speed with the technologies used in this project:

- [Open Source for Beginners](https://opensource.guide/how-to-contribute/)
- [Tutorial for Yew](https://yew.rs/docs/tutorial)
- [The Rust Book](https://doc.rust-lang.org/book/)
- [Axum (backend web framework)](https://docs.rs/axum/latest/axum/)
- [Complete beginners guide to Docker](https://docker-curriculum.com/)
- [Docker Classroom - Interactive Tutorials](https://training.play-with-docker.com/)
- [Git cheat sheet](http://git-cheatsheet.com/)

As well as Rust, Yew, Git and Docker- you'll also need an IDE (e.g. [VS Code](https://code.visualstudio.com/) or [Vim](https://www.vim.org/)) and a terminal (Windows users may find [WSL](https://docs.microsoft.com/en-us/windows/wsl/) more convenient).

---
