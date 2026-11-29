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

![Connect Different Server Button](/img/diff-serv.png)

Always build with `--features server_build`, as the container does; without it Trunk builds the desktop (Tauri) variant. A plain `cargo check` also misses code behind that feature, so check with `cargo check --target wasm32-unknown-unknown --features server_build`.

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
- **Listening**: Home, Feed, Search (your library, or Podcast Index, iTunes and YouTube to subscribe), podcast and episode pages, Playlists, Collections, Queue (drag to reorder), Saved, History and Downloads. A full Now Playing view slides up from the player bar (⌘⇧P) with chapters, show notes and the transcript; the current transcript line follows playback and clicking a line jumps there.
- **Episode lists**: on a podcast's page you can search its episodes, show only unplayed or in-progress ones, sort by date or length, and mark them all played. The Feed has the same filter, and History shows when you played each episode.
- **Collections** group episodes your own way: use Add to collection… from an episode's ⋯ menu or page. Your saved episodes are the built-in Saved collection.
- **Podcast settings** (Settings on a podcast's page) set its own speed, intro and outro skips, silence trimming, server auto-download and notifications. Speed, the outro skip and silence trimming apply straight away to an episode of that podcast that's playing; the intro skip applies from the next episode. Skip lengths in Settings also apply at once, including to the media keys and Control Center.
- **Downloads to this computer**: choose Download to this computer from an episode's ⋯ menu or page. Downloaded episodes play from the file. If the server can't be reached at startup, the app opens on your downloads.
- **Offline changes**: listening progress, and marking played, saving and queueing, are kept on this computer while the server can't be reached (the offline banner counts them) and sent once it's back, also after a restart. Progress carries when it was listened to, so the server keeps the newest position from any device rather than whichever arrived last.
- **Keyboard**: Tab and Shift-Tab move between controls, Enter and Space press them, the up and down arrows move between episodes in a list, Space plays and pauses when you aren't typing, and Esc closes Now Playing, dialogs and menus. Screen readers get names for every button. The sidebar can't take keyboard focus yet; ⌘1–⌘9 open its pages.
- **Desktop integration**: a full menu bar with shortcuts (⌘P play/pause, ⌘←/⌘→ skip, ⇧⌘. and ⇧⌘, speed, ⌘↑/⌘↓ volume, ⌘1–⌘9 pages; Ctrl on Linux and Windows), a tray icon with playback controls, and playback that continues when the window is closed (Settings → Playback). Only one copy runs at a time, and the window reopens where you left it. Media keys work through Now Playing on macOS, MPRIS on Linux and the system media controls on Windows. On Linux the tray needs StatusNotifier support (on GNOME, the AppIndicator extension).
- **Settings** has a list of sections like the web app's: Account, Appearance (theme, Reduce motion, language, which page the app opens on, and which pages the sidebar shows), Playback (skip lengths and media keys on this computer; default speed, mark-as-played threshold, where Add to queue puts episodes and queueing new podcasts, saved to your account), Downloads, Notifications (ntfy, Gotify or an HTTP request, with a test button), Sync (the server's gpodder endpoint and app passwords, or syncing with another gpodder or Nextcloud server), Import and export (OPML) and About. Admins also get Users (add, make or remove admins, delete), Server settings (sign-up, server downloads, Podping, search service status, refresh every feed), Email (SMTP settings and a test email) and Tasks and backups (scheduled backup status, a database backup saved to this computer, recent jobs).
- **OPML**: Settings → Import and export saves your subscriptions to a file, or reads an OPML file from another app and lists its podcasts (ones you already follow are left out) before following the ones you pick, with progress as the server adds them.
- **Stats** (in the sidebar) shows your listening for all time, this year or this month: time listened, episodes, active days, longest streak, time saved, listening by hour and day, top podcasts, episodes, people and categories, and library counts.
- **Look**: cover art tints the Now Playing view and page headers, pages show placeholders while loading, and Settings → Appearance has a Reduce motion switch. In narrow windows the sidebar folds to icons and Now Playing stacks.

Some variables help when checking a screen, such as for a screenshot (`desktop/README.md` lists the rest):

| Variable | What it does |
| --- | --- |
| `PINEPODS_PAGE` | Opens on a page instead of Home: `search`, `feed`, `podcasts`, `playlists`, `queue`, `saved`, `history`, `downloads`, `stats` or `settings`; `PINEPODS_DEV_SETTINGS` picks a Settings section (`users`, `sync`, ...). `episode`, `podcast` and `playlist` open the first one there is, over their sidebar page. It always wins over the page remembered from last time. `now-playing` starts your first unfinished episode muted, pauses it and opens Now Playing. |
| `PINEPODS_THEME`, `PINEPODS_WINDOW` | Hold the app in a built-in theme (`PINEPODS_THEME=Nordic`) or open the window at a size (`PINEPODS_WINDOW=900x600`). |
| `PINEPODS_SEARCH` | Searches on opening the Search page, as `scope:words`. Scopes: `library`, `podcastindex`, `itunes`, `youtube`. |
| `PINEPODS_DEV_OFFLINE` | `1` starts as if the server were unreachable: the offline banner shows, the app opens on Downloads and changes wait to be sent. |
| `PINEPODS_DEV_LOGIN` | Opens the sign-in screen for a server (`PINEPODS_DEV_LOGIN=http://localhost:8040`), whatever is saved. Add `PINEPODS_DEV_LOGIN_AS=user:password` to sign in straight away. |

Links only reach a packaged macOS app, whose `Info.plist` declares the `pinepods` scheme (`desktop/app/packaging/macos/Info.plist`). While developing, pass the link on the command line instead: `cargo run -p pinepods-desktop -- pinepods://podcast/3`.

Icons are [Phosphor](https://phosphoricons.com), bundled as SVG files. To add one, list it in `desktop/app/src/icons.rs` and run `desktop/scripts/fetch_icons.sh`, which downloads the regular and filled versions. The script also fetches the icons the web app offers for playlists.

It uses the same themes as the web app and saves theme changes to your account. It follows the system language unless you pick one in Settings. To add a string, put it in `desktop/app/translations/en.json`, then run `python3 desktop/scripts/seed_translations.py` to reuse any matching web translations.

## Tests and checks

These run in CI on every pull request:

- **Server integration tests** boot the real API against a fresh Postgres, MariaDB or SQLite database for each test: `bash rust-api/scripts/integration-tests.sh` (add `--db postgres`, `--db mariadb` or `--db sqlite` for one database, and `-- <name>` to filter). They need Docker. See `rust-api/tests/README.md`.
- **Database changes:** write queries with `dialect_match!` in `rust-api/src/database/`. The `pg` arm also runs on SQLite, translated at runtime, so check it with `--db sqlite`. A new migration needs a SQLite branch and `sqlite=True`. Then regenerate `database_functions/sqlite_baseline.sql` with `python -m database_functions.sqlite_baseline <freshly migrated Postgres DSN>`; the tests fail until you do.
- **API spec:** `rust-api/openapi.json` is generated from the code. After changing an endpoint, regenerate it with `cd rust-api && cargo run -- --dump-openapi openapi.json`; CI fails if it's out of date. The [API reference](/docs/API/reference/) on this site is built from it.
- **Translations:** web UI text goes through `i18n.t("…")` with the English string in `web/src/translations/en.json`. Mobile UI text goes through `L.of(context)!.some_key` (or `L.current.some_key` where there's no `BuildContext`, such as after an `await`) with the English string in `mobile/lib/l10n/app_en.arb`. Only edit the English files; the other languages are translated on [Weblate](https://hosted.weblate.org). CI flags new hard-coded strings in both apps, and untranslated text falls back to English. Mark a string that isn't UI text with `// i18n-ignore`.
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
