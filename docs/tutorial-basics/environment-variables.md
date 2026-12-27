---
sidebar_label: Environment Variables
keywords: [environment variables, env, docker compose, configuration, DEMO_MODE, PINEPODS_SYNC_CRON, PINEPODS_PUBLIC_URL, PINEPODS_REFRESH_MAX_INTERVAL, DB_WAIT_TIMEOUT, SEARCH_ENABLED, SPONSORBLOCK_ENABLED, SPONSORBLOCK_API_URL, PEOPLE_ENABLED, CAST_DISCOVERY, privacy]
---

# PinePods Environment Variables Guide

Complete reference for all PinePods configuration options

Below are all the environment variables supported by PinePods. These should be configured in your `docker-compose.yml` file or `.env` file.

## Core Application Settings

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `SEARCH_API_URL` | `https://search.pinepods.online/api/search` | No | URL of the search API. Change it only if you run your own search service |
| `PEOPLE_API_URL` | `https://people.pinepods.online` | No | URL of the people/person lookup API |
| `SEARCH_ENABLED` | `true` | No | Set to `false` and Pinepods never contacts the search service: no podcast search, no Discover, and no Podping unless `PINEPODS_PODPING_URL` is set. You add podcasts by their feed URL. See [Running without outside services](#running-without-outside-services) |
| `PEOPLE_ENABLED` | `true` | No | Set to `false` and Pinepods never contacts [PodPeopleDB](../tutorial-extras/podpeopledb.md). Hosts and guests from the feeds still show, and people you add stay on your server |
| `SPONSORBLOCK_ENABLED` | `true` | No | Set to `false` and Pinepods never contacts [SponsorBlock](../Features/YouTube.md#skipping-sponsors-sponsorblock), whatever users have turned on. While it's `true`, it's only contacted once a user turns SponsorBlock on |
| `SPONSORBLOCK_API_URL` | `https://sponsor.ajay.app` | No | The SponsorBlock server to use, for example a mirror you run. The address without `/api` |
| `CAST_DISCOVERY` | `true` | No | Set to `false` and Pinepods doesn't search the network for [speakers and TVs](../Features/RemoteDevices.md#speakers-and-tvs). You can still add them by address |
| `HOSTNAME` | - | No | The URL where you will access the app (e.g., `https://pods.example.com`), used in RSS feed links and to [share local, private and YouTube podcasts with gpodder apps](../tutorial-extras/gpodder-sync.md#local-private-and-youtube-podcasts). Without it, links use the address each request came in on; set it behind a reverse proxy that doesn't pass `X-Forwarded-Host` |
| `SERVER_URL` | (falls back to `HOSTNAME`) | No | Explicit public URL for building absolute RSS feed links. Checked before `HOSTNAME`; set it if your container platform overrides `HOSTNAME` (see note below) |
| `DEFAULT_LANGUAGE` | `en` | No | Language the web app uses until a user picks their own. A language code such as `en`, `de`, `fr`, `pt-BR` or `zh-Hans` |

:::tip RSS links showing your container name instead of your domain?
PinePods builds absolute RSS feed URLs (`<link>`, `<guid>`, `<enclosure>`) from `HOSTNAME`. Some container runtimes — rootless Podman under a systemd unit is a known case — set their own `HOSTNAME` (the container/pod name), which can override the value you passed in. If your feed's episode links look like `pinepods-pod/api/data/stream/...` instead of your real domain, set `SERVER_URL` to your public URL (the same value you'd give `HOSTNAME`). PinePods checks `SERVER_URL` first, and unlike `HOSTNAME`, nothing in the container platform can silently overwrite it.
:::

## Database Configuration

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `DB_TYPE` | `sqlite` without `DB_HOST` | **Yes** (with `DB_HOST`) | Database type: `postgresql`, `mariadb` (`mysql` also works) or `sqlite` |
| `DB_PATH` | `/opt/pinepods/data/pinepods.db` | No | SQLite only: the database file. Keep its directory on a mounted volume |
| `DB_HOST` | - | **Yes** | Database host address. A path starting with `/` connects through a Unix socket: for PostgreSQL the socket's directory (e.g., `/var/run/postgresql`), for MariaDB/MySQL the socket file or its directory (e.g., `/var/run/mysqld`, which uses `mysqld.sock` in it). Mount that directory into the container |
| `DB_PORT` | - | **Yes** | Database port: usually `5432` for PostgreSQL, `3306` for MariaDB/MySQL |
| `DB_USER` | - | **Yes** | Database username |
| `DB_PASSWORD` | - | **Yes** | Database password |
| `DB_NAME` | - | **Yes** | Database name, usually `pinepods_database` |
| `DB_CREATE_DATABASE` | `true` | No | PostgreSQL only. `false` when `DB_NAME` already exists and the account can't connect to the `postgres` database, as on many hosted or shared servers: startup checks only `DB_NAME` and doesn't try to create it. Must be `true` or `false` |
| `DB_WAIT_TIMEOUT` | `300` | No | Seconds to wait at startup for the database to accept connections before giving up. `0` waits forever. Raise it if your database starts slowly (first boot, slow hosts) |

With `DB_TYPE: sqlite`, only `DB_PATH` applies; the other database variables aren't used.

### PostgreSQL over TLS or with client certificates

PinePods connects to PostgreSQL with the standard PostgreSQL client settings, so a server that requires TLS or a client certificate (mTLS) needs no PinePods-specific options. Mount the certificate files into the container and set:

| Variable | Description |
|----------|-------------|
| `PGSSLMODE` | `disable`, `allow`, `prefer` (default), `require`, `verify-ca` or `verify-full`. Use `verify-full` to check both the server's certificate and its hostname |
| `PGSSLROOTCERT` | Path to the CA certificate that signed the server's certificate |
| `PGSSLCERT` | Path to the client certificate, for servers that require one |
| `PGSSLKEY` | Path to the client certificate's private key |

```yaml
services:
  pinepods:
    environment:
      PGSSLMODE: verify-full
      PGSSLROOTCERT: /certs/postgres/ca.crt
      PGSSLCERT: /certs/postgres/client.crt
      PGSSLKEY: /certs/postgres/client.key
    volumes:
      - /home/user/pinepods/postgres-certs:/certs/postgres:ro
```

These apply to every connection PinePods makes: the startup database setup, the app itself, and backups and restores.

:::caution Private key permissions
PostgreSQL clients refuse a private key that other users can read. Make the key file `chmod 600` and owned by the user PinePods runs as: the `PUID`/`PGID` you set, or root if you didn't set them. With `verify-full`, `DB_HOST` must match a name in the server's certificate.
:::

## Redis/Valkey Configuration

PinePods keeps caches, task progress and now-playing state in Valkey (or Redis). On SQLite it doesn't need one: with no Valkey settings, that state is kept in memory, and it's lost on restart (nothing that matters: running imports and logins in progress, cached images). PostgreSQL and MariaDB installs look for a Valkey host named `valkey` unless told otherwise.

Set either a connection URL or a host and port. Every `VALKEY_*` variable can also be spelled `REDIS_*`; when both are set, `VALKEY_*` wins.

Running several Pinepods replicas behind a load balancer? They need a shared Valkey server; don't use `memory`.

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `VALKEY_MODE` | - | No | `memory` to run without Valkey on any database, `valkey` to require it. Unset, a configured URL or host means Valkey; otherwise SQLite uses memory. See [Choosing a Database and Cache](../choosing-a-setup.md) |
| `VALKEY_URL` | - | No | Complete connection URL, e.g. `redis://user:password@valkey:6379/0`. When set, it's used instead of the variables below |
| `VALKEY_HOST` | `valkey` (not on SQLite) | **Yes** (with Valkey, without `VALKEY_URL`) | Valkey/Redis host |
| `VALKEY_PORT` | `6379` | No | Valkey/Redis port |
| `VALKEY_PASSWORD` | - | No | Password, if your Valkey/Redis server requires one |
| `VALKEY_USERNAME` | - | No | Username, if your server uses named users (ACLs) |
| `VALKEY_DATABASE` | `0` | No | Database number to use |

## OIDC (OpenID Connect) Configuration

OIDC is turned on when `OIDC_PROVIDER_NAME`, `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET` are set, along with either `OIDC_DISCOVERY_URL` or all three of the authorization, token and user info URLs. See the [OIDC setup guide](../tutorial-extras/OIDC-setup.md).

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `OIDC_PROVIDER_NAME` | - | OIDC Setup | Display name for the OIDC provider |
| `OIDC_CLIENT_ID` | - | OIDC Setup | OIDC client ID from your provider |
| `OIDC_CLIENT_SECRET` | - | OIDC Setup | OIDC client secret from your provider |
| `OIDC_DISCOVERY_URL` | - | OIDC Setup | Your provider's discovery URL (`.../.well-known/openid-configuration`). Can replace the three endpoint URLs below |
| `OIDC_AUTHORIZATION_URL` | - | OIDC Setup | OIDC authorization endpoint URL |
| `OIDC_TOKEN_URL` | - | OIDC Setup | OIDC token endpoint URL |
| `OIDC_USER_INFO_URL` | - | OIDC Setup | OIDC user info endpoint URL |
| `OIDC_BUTTON_TEXT` | `Login with OIDC` | No | Text displayed on the OIDC login button |
| `OIDC_SCOPE` | `openid email profile` | No | Space-separated list of OIDC scopes |
| `OIDC_BUTTON_COLOR` | `#000000` | No | Background color of the OIDC login button |
| `OIDC_BUTTON_TEXT_COLOR` | `#FFFFFF` | No | Text color of the OIDC login button |
| `OIDC_ICON_SVG` | - | No | SVG icon code for the OIDC button |
| `OIDC_NAME_CLAIM` | - | No | OIDC claim field for user's display name |
| `OIDC_EMAIL_CLAIM` | - | No | OIDC claim field for user's email |
| `OIDC_USERNAME_CLAIM` | - | No | OIDC claim field for username |
| `OIDC_ROLES_CLAIM` | - | No | OIDC claim field for user roles: a list (like `groups`) or a single value (like `sub`), which must equal the role exactly |
| `OIDC_USER_ROLE` | - | No | Role value that grants regular user access |
| `OIDC_ADMIN_ROLE` | - | No | Role value that grants administrator access |
| `OIDC_DISABLE_STANDARD_LOGIN` | `false` | No | Set to `true` to disable username/password login entirely. Needs an OIDC provider, set with these variables or added in the admin settings; without one the server doesn't start and says why in the container log |

## Initial Admin Account Setup

These are only used the first time PinePods sets up a new database, and only when all four are set. Otherwise the web app asks you to create the first admin account when you first open it. If only some are set, the server logs a warning naming the missing ones and creates no admin.

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `USERNAME` | - | No | Initial admin username |
| `PASSWORD` | - | No | Initial admin password |
| `FULLNAME` | - | No | Initial admin full name |
| `EMAIL` | - | No | Initial admin email address |

## Running without outside services

By default Pinepods uses two services the project hosts: the search service (`SEARCH_API_URL`) for finding podcasts, Discover and Podping, and [PodPeopleDB](../tutorial-extras/podpeopledb.md) (`PEOPLE_API_URL`) for community host and guest credits. Pinepods works without either:

- `SEARCH_ENABLED=false`: the search box and **Discover** are hidden. Add podcasts with **Custom Feed** on the Podcasts page (or OPML import). Matching podcasts to the Podcast Index under **Settings** works only by entering an id.
- `PEOPLE_ENABLED=false`: hosts and guests from the feeds themselves still show, and people you add with **Add people** are kept on your server instead of being shared.

Skipping sponsors in YouTube videos uses [SponsorBlock](../Features/YouTube.md#skipping-sponsors-sponsorblock), which isn't run by the project. It's only contacted once a user turns it on; `SPONSORBLOCK_ENABLED=false` rules it out for everyone.

Either way, Pinepods never sends the address of a private feed anywhere. A feed counts as private when it has a username and password, or its address carries something that looks like a key (a query string such as `?auth=…`, a long token in the path, or a paid-feed host such as Patreon or Supercast). Those podcasts are looked up in PodPeopleDB only by their Podcast Index id or `podcast:guid`, if they have one.

## Feed Refreshing, Podping and Podcast People

How these work is explained in [Feed updates, feed problems and Podping](../Features/feed-updates.md).

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `PINEPODS_REFRESH_MAX_INTERVAL` | `24h` | No | The longest any podcast waits between refreshes. Minutes (`90`) or a number with `s`, `m`, `h` or `d` (`6h`). See [when feeds are refreshed](../Features/feed-updates.md#when-feeds-are-refreshed) |
| `PINEPODS_REFRESH_CRON` | - | No | Deprecated. Only read when `PINEPODS_REFRESH_MAX_INTERVAL` isn't set; the gap between its runs becomes the maximum interval |
| `PINEPODS_PODPING_URL` | the search service (`SEARCH_API_URL` without `/api/search`) | No | Where Podping announcements are read from. See [Podping](../Features/feed-updates.md#podping) |
| `PINEPODS_PODPING_INTERVAL` | `60` | No | Seconds between Podping reads |
| `PEOPLE_SYNC_ENABLED` | `true` | No | Set to `false` to stop only the background sync of host and guest credits from [PodPeopleDB](../tutorial-extras/podpeopledb.md). Credits from the feeds themselves still work. `PEOPLE_ENABLED=false` turns off every PodPeopleDB call |

## Podcast Sync (gpodder)

How these work is explained in the [Podcast Sync Guide](../tutorial-extras/gpodder-sync.md).

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `PINEPODS_PUBLIC_URL` | (worked out from the request) | No | The server URL shown for gpodder apps. Set it if your apps reach PinePods at a different address than your browser does. See [the server URL](../tutorial-extras/gpodder-sync.md#the-server-url) |
| `PINEPODS_SYNC_CRON` | `0 */5 * * * *` | No | Schedule for syncing with external servers. Six fields, starting with seconds |
| `PINEPODS_SYNC_PUSH_DELAY` | `30` | No | Seconds to wait after the last local change before pushing it |
| `PINEPODS_SYNC_PUSH_MAX_DELAY` | `120` | No | Push no later than this many seconds after the first unsent change |
| `PINEPODS_SYNC_LOG_RETENTION_DAYS` | `90` | No | How long changes that a newer one replaced are kept in the sync history. `0` keeps everything |

## AI Features

Transcripts and ad detection run in the optional `pinepods-ai` container or on external services. See [Setting Up the AI Container](../AI/Setup.md), which also lists the AI container's own variables.

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `PINEPODS_AI_URL` | - | No | Address of the AI container, e.g. `http://pinepods-ai:8100`. Unset, only external services set up in **Settings → AI** can be used. See [Without the AI container](../AI/Setup.md#without-the-ai-container) |
| `PINEPODS_AI_TOKEN` | - | No | Shared secret sent to the AI container. Must match the AI container's `PINEPODS_AI_TOKEN` if you set one there |
| `ASK_LIMIT_PER_HOUR` | `40` | No | Questions and episode summaries each user can ask for in an hour. `0` means no limit. See [Ask Your Library](../AI/AskYourLibrary.md#how-long-it-takes) |

## Public demo mode

For running a public demo server, like try.pinepods.online. Leave these unset on a normal install.

With `DEMO_MODE` on, the login page gets a **Try the demo** button that creates a throwaway account and signs the visitor in. A banner shows how long the demo has left, and the account and everything in it are deleted when time runs out. Anything that would write files on the server, send mail, reach servers the visitor names, or change the server is turned off: server downloads, uploads, OPML import, backups, email, single sign-on, sync and the gpodder server, YouTube, AI, adding an episode from a link, and every admin setting.

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `DEMO_MODE` | `false` | No | `true` makes the server a public demo |
| `DEMO_SESSION_MINUTES` | `120` | No | How long a demo account lives |
| `DEMO_MAX_SESSIONS` | `50` | No | How many demo accounts may exist at once. Past it, new visitors are asked to try again later |
| `DEMO_SESSIONS_PER_IP_HOUR` | `6` | No | New demo accounts per visitor address per hour |
| `DEMO_SEED_FEEDS` | - | No | Feeds each new demo account starts subscribed to, comma separated. Feeds with a few hundred episodes load in a second or two |

A ready-made compose file is in the repository at `deployment/docker/compose-files/docker-compose-demo/docker-compose.yml`. It uses SQLite and keeps the downloads and backups folders in memory. To start over from nothing, for example nightly from cron, run `docker compose down -v && docker compose up -d`.

## Logging & Debugging

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `DEBUG_MODE` | `false` | No | Set to `true` to send the app's logs to the container output (`docker logs`). Otherwise they go to `/var/log/pinepods/service.log` inside the container |
| `RUST_LOG` | `info` | No | Log level for the app, e.g. `debug`, or per module (`info,pinepods_api::services::sync=debug`) |

## Container & System Settings

| Variable | Default Value | Required | Description |
|----------|---------------|----------|-------------|
| `PUID` | - | No | User ID to run PinePods as, so downloaded and backup files get the right owner. Set it together with `PGID`; without both, PinePods runs as root |
| `PGID` | - | No | Group ID to run PinePods as. Set it together with `PUID` |
| `TZ` | `UTC` | No | Container timezone, e.g. `America/New_York` |
| `YTDLP_PATH` | `/opt/pinepods/downloads/.bin/yt-dlp` | No | Where PinePods keeps the yt-dlp copy it uses for YouTube. It lives on the downloads volume so updates to it survive container recreation. You shouldn't need to change this |

## Quick Setup Guides

### Essential Variables for Any Setup

```yaml
# Database (required)
DB_TYPE: postgresql  # or mariadb
DB_HOST: db
DB_PORT: 5432  # or 3306 for MariaDB
DB_USER: postgres  # or root for MariaDB
DB_PASSWORD: "your_secure_password"
DB_NAME: pinepods_database
# Or, with no database server, leave all of the above out: SQLite is the default
# (mount /opt/pinepods/data, where the database file lives).

# Valkey/Redis (not needed on SQLite)
VALKEY_HOST: valkey
VALKEY_PORT: 6379

# Optional: the URL you reach Pinepods at, for RSS feed links
HOSTNAME: "https://yourdomain.com:8040"
```


### Complete OIDC Setup Example

```yaml
# Basic OIDC Configuration
OIDC_PROVIDER_NAME: "My Company SSO"
OIDC_CLIENT_ID: "your-client-id"
OIDC_CLIENT_SECRET: "your-client-secret"
OIDC_AUTHORIZATION_URL: "https://auth.company.com/oauth2/authorize"
OIDC_TOKEN_URL: "https://auth.company.com/oauth2/token"
OIDC_USER_INFO_URL: "https://auth.company.com/oauth2/userinfo"

# Optional OIDC Customization
OIDC_BUTTON_TEXT: "Login with Company SSO"
OIDC_SCOPE: "openid email profile groups"
OIDC_BUTTON_COLOR: "#1a365d"
OIDC_BUTTON_TEXT_COLOR: "#ffffff"

# Role Mapping
OIDC_ROLES_CLAIM: "groups"
OIDC_USER_ROLE: "pinepods-users"
OIDC_ADMIN_ROLE: "pinepods-admins"

# Disable standard login (optional)
OIDC_DISABLE_STANDARD_LOGIN: true
```

---

## Legend

- **Yes**: Required for basic functionality
- **OIDC Setup**: Required if using OIDC authentication
- **No**: Optional enhancement
