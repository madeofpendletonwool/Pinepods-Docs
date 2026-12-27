
# Getting Started

Pinepods is a self-hosted podcast server, written in Rust. You run one server, everyone in your household gets an account on it, and subscriptions, progress, queue, downloads and settings follow each person between the web, desktop, phone, car and terminal. Everything is kept in your own database.

![The Pinepods home page: continue listening, this week's listening and recent episodes](/img/screenshots/homepage.webp)

## Features

- **Play anywhere:** apps for the [web, Linux, Windows, macOS, Android and iOS](./tutorial-basics/clients.md), with [CarPlay](./Mobile/CarPlay.md) and [Android Auto](./Mobile/AndroidAuto.md), and [Firewood](./Firewood%20CLI/UsingPinepodsFirewood.md) for the terminal. You can send playback from one [device](./Features/RemoteDevices.md) to another, including speakers and TVs.
- **Audio, [video](./Features/Video.md) and [YouTube channels](./Features/YouTube.md)**, with [chapters](./Features/Chapters.md), [transcripts](./Features/Transcript.md), silence trimming and per-podcast speed and skips.
- **Keep on top of new episodes:** a [feed](./tutorial-basics/browsing-podcasts.md) of everything, an [Inbox with labels](./Features/Inbox.md), a [queue](./Features/Queue.md) shared by all your devices, [smart playlists](./Features/smart-playlists.md) and [collections](./Features/Collections.md).
- **Find things:** search the Podcast Index, iTunes and YouTube, browse **Discover**, search [your own library and inside transcripts](./Features/Search.md), and follow [hosts and guests](./Features/Person.md) across shows. You can also [listen without subscribing](./Features/ListenWithoutSubscribing.md).
- **Notes and clips:** mark moments, highlight the transcript, and share an audio or video [clip](./Features/Clips.md) of the best part. See [Listening Notes](./Features/ListeningNotes.md).
- **See your listening:** detailed [statistics](./Features/Statistics.md) and **Rewind**, a story of your month or year.
- **Keep your files:** [server downloads](./Features/Downloads.md), [auto-download](./Features/AutoDownload.md) and [local podcasts](./Features/LocalPodcasts.md) from a folder of audio.
- **Work with other apps:** a built-in [gpodder sync server](./tutorial-extras/gpodder-sync.md) for AntennaPod and others, sync with Nextcloud or another gpodder server, [OPML](./tutorial-basics/Importing-Exporting.md), [RSS feeds](./tutorial-extras/RSSFeeds.md) of your library and an [API](./API/api_intro.md).
- **Optional [AI](./AI/Overview.md)**, run on your own hardware or a service you choose: transcripts, ad skipping, chapters, summaries and questions about what was said. It's off until you set it up.
- **Run it your way:** one container with SQLite, or PostgreSQL / MySQL / MariaDB with Valkey. [Several users](./tutorial-basics/user-management.md), [OIDC/SSO](./tutorial-extras/OIDC-setup.md), [MFA](./tutorial-basics/SettingUpMFA.md), scheduled [backups](./tutorial-basics/Backup-Restore.md), 25 [themes](./tutorial-basics/Theming.md) plus your own, and 39 languages.

Podcast search uses a hosted search service by default. You can [run your own](./API/search_api.md) or turn it off.

## Try it out! :zap:

There's a public demo at [try.pinepods.online](https://try.pinepods.online). Press **Try the demo** to get your own temporary account, already subscribed to a few podcasts. It's deleted after two hours, and downloads, admin settings and some other features are turned off.


## Installing 🏃

Install the server first. It includes the web app, so you can start listening in a browser right away. Then add the desktop and mobile apps you want and sign in to them with your server's address.

### Server Installation :floppy_disk:

First, the server. There are two ways to run it:

  - [Quick start: one container :zap:](#quick-start-one-container) — a single `docker run`, with SQLite inside the container. The easiest way to get going.
  - **Production** — Pinepods with a PostgreSQL database (MySQL/MariaDB also works) and a Valkey cache, using [Docker Compose :whale:](#production-docker-compose-with-postgresql) or [Helm for Kubernetes :anchor:](#helm-deployment). This is the recommended setup for a server you rely on: it handles many users and busy libraries, lets several Pinepods instances share one database, and works with the standard PostgreSQL tooling for backups and upgrades.

Not sure which? See [Choosing a Database and Cache](./choosing-a-setup.md).

### Quick Start: One Container

The easiest way to get off the ground. With no database settings, Pinepods keeps its whole database in one SQLite file and its caches in memory, so one container is the whole install, with nothing else to run.

```bash
docker run -d --name pinepods -p 8040:8040 \
  -v /home/user/pinepods/data:/opt/pinepods/data \
  -v /home/user/pinepods/downloads:/opt/pinepods/downloads \
  -v /home/user/pinepods/backups:/opt/pinepods/backups \
  madeofpendletonwool/pinepods:latest
```

Open `http://localhost:8040` and create your admin account. Or with compose:

```yaml
services:
  pinepods:
    image: madeofpendletonwool/pinepods:latest
    ports:
      - "8040:8040"
    environment:
      # The URL you reach Pinepods at, used in RSS feed links. Optional: without it, links use
      # the address each request came in on.
      HOSTNAME: "http://localhost:8040"
      # The database is one file in the data volume below. Without DB_HOST, SQLite is the
      # default, so these two lines are optional.
      DB_TYPE: sqlite
      DB_PATH: /opt/pinepods/data/pinepods.db
      # Caches, task progress and now-playing are kept in memory. To use a Valkey server
      # instead, set VALKEY_HOST (and VALKEY_PORT) or VALKEY_URL.
      DEBUG_MODE: false
      PUID: ${UID:-911}
      PGID: ${GID:-911}
      TZ: "America/New_York"
      DEFAULT_LANGUAGE: "en"
    volumes:
      # The database. Without this mount it's lost when the container is recreated.
      - /home/user/pinepods/data:/opt/pinepods/data
      # Mount the download and backup locations on the server
      - /home/user/pinepods/downloads:/opt/pinepods/downloads
      - /home/user/pinepods/backups:/opt/pinepods/backups
      # Mount local media files to use the Add Local Podcast feature (optional)
      - /home/user/pinepods/local-media:/opt/pinepods/local-media
    restart: always
```

Mount the data directory. Without it, the database is lost when the container is recreated.

Search, PodPeople credits and RSS links work without any settings. Every other option in this guide (admin bootstrap, timezone, PUID/PGID, OIDC) works the same here.

This suits trying Pinepods out and a single household. When you outgrow it, [move it](./tutorial-basics/Backup-Restore.md#moving-from-sqlite-to-postgresql-or-mariadb) to the [Production](#production-docker-compose-with-postgresql) setup below; your data comes along. An existing PostgreSQL or MariaDB server can also [move to SQLite](./tutorial-basics/Backup-Restore.md#moving-to-sqlite).

### Production: Docker Compose with PostgreSQL

:::note PostgreSQL 18 data path
The `postgres:18` image moved its data directory and declared `VOLUME` to
`/var/lib/postgresql`. Bind-mounting to the old `/var/lib/postgresql/data` can fail on
some Linux/overlay2 hosts with `change mount propagation through procfd ... no such file
or directory`. The compose below avoids this by mounting at `/var/lib/pgdata` (outside
the image's `VOLUME`) — use that pattern and you won't hit the error. See
[docker-library/postgres#1363](https://github.com/docker-library/postgres/issues/1363).
Already running Postgres 17? See [Upgrading PostgreSQL](/docs/Troubleshooting/PostgresMajorUpgrade).
:::

#### User Permissions
Pinepods can run as a non-root user so downloaded files are accessible on the host system. This is controlled through two environment variables:
- `PUID`: Process User ID — the host user the stack runs as
- `PGID`: Process Group ID — the host group the stack runs as

When `PUID`/`PGID` are set, `startup.sh` remaps the container's `pinepods` user to those IDs and drops privileges with `su-exec`, so the entire stack runs as your host user. The compose examples below pass `${UID:-911}`/`${GID:-911}`, so they fall back to `911` if `UID`/`GID` aren't exported in your shell. If `PUID`/`PGID` are left unset entirely, the container runs as root (legacy mode).

To find your user's UID and GID, run:
```bash
id -u   # Your UID
id -g   # Your GID
```

#### Compose File - PostgreSQL (Recommended)
```yaml
services:
  db:
    container_name: db
    image: postgres:18
    environment:
      POSTGRES_DB: pinepods_database
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: myS3curepass
      PGDATA: /var/lib/pgdata/pgdata
    volumes:
      - /home/user/pinepods/pgdata:/var/lib/pgdata
    restart: always

  valkey:
    image: valkey/valkey:8-alpine
    restart: always

  pinepods:
    image: madeofpendletonwool/pinepods:latest
    ports:
      - "8040:8040"
    environment:
      # Basic Server Info
      SEARCH_API_URL: 'https://search.pinepods.online/api/search'
      PEOPLE_API_URL: 'https://people.pinepods.online'
      HOSTNAME: 'http://localhost:8040'
      # Database Vars
      DB_TYPE: postgresql
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: postgres
      DB_PASSWORD: myS3curepass
      DB_NAME: pinepods_database
      # Valkey Settings
      VALKEY_HOST: valkey
      VALKEY_PORT: 6379
      # Enable or Disable Debug Mode for additional Printing
      DEBUG_MODE: false
      PUID: ${UID:-911}
      PGID: ${GID:-911}
      # Add timezone configuration
      TZ: "America/New_York"
      # Language Configuration
      DEFAULT_LANGUAGE: "en"
    volumes:
      # Mount the download and backup locations on the server
      - /home/user/pinepods/downloads:/opt/pinepods/downloads
      - /home/user/pinepods/backups:/opt/pinepods/backups
      # Mount local media files to use the Add Local Podcast feature (optional)
      - /home/user/pinepods/local-media:/opt/pinepods/local-media
      # Timezone volumes, HIGHLY optional. Read the timezone notes below
      - /etc/localtime:/etc/localtime:ro
      - /etc/timezone:/etc/timezone:ro
    restart: always
    depends_on:
      - db
      - valkey
```

:::info Upgrading an existing Postgres 17 install to 18?
New installs default to `postgres:18` and need no special steps. **Existing** installs
can't just bump the tag — a major Postgres version uses an incompatible on-disk format,
so `postgres:18` will refuse to start against a directory created by 17. Your data is
safe; it just needs a one-time upgrade. Run the helper script
`deployment/docker/upgrade-postgres.sh` (takes a backup, then upgrades in place) or
follow the [Upgrading PostgreSQL](/docs/Troubleshooting/PostgresMajorUpgrade) guide.
Always back up first — the upgrade is one-way.
:::

#### Compose File - MariaDB (Alternative)
```yaml
services:
  db:
    container_name: db
    image: mariadb:12
    command: --wait_timeout=1800
    environment:
      MYSQL_TCP_PORT: 3306
      MYSQL_ROOT_PASSWORD: myS3curepass
      MYSQL_DATABASE: pinepods_database
      MYSQL_COLLATION_SERVER: utf8mb4_unicode_ci
      MYSQL_CHARACTER_SET_SERVER: utf8mb4
      MYSQL_INIT_CONNECT: 'SET @@GLOBAL.max_allowed_packet=64*1024*1024;'
    volumes:
      - /home/user/pinepods/sql:/var/lib/mysql
    restart: always

  valkey:
    image: valkey/valkey:8-alpine

  pinepods:
    image: madeofpendletonwool/pinepods:latest
    ports:
      - "8040:8040"
    environment:
      # Basic Server Info
      SEARCH_API_URL: 'https://search.pinepods.online/api/search'
      PEOPLE_API_URL: 'https://people.pinepods.online'
      HOSTNAME: 'http://localhost:8040'
      # Database Vars
      DB_TYPE: mariadb
      DB_HOST: db
      DB_PORT: 3306
      DB_USER: root
      DB_PASSWORD: myS3curepass
      DB_NAME: pinepods_database
      # Valkey Settings
      VALKEY_HOST: valkey
      VALKEY_PORT: 6379
      # Enable or Disable Debug Mode for additional Printing
      DEBUG_MODE: false
      PUID: ${UID:-911}
      PGID: ${GID:-911}
      # Add timezone configuration
      TZ: "America/New_York"

    volumes:
      # Mount the download and backup locations on the server
      - /home/user/pinepods/downloads:/opt/pinepods/downloads
      - /home/user/pinepods/backups:/opt/pinepods/backups
      # Mount local media files to use the Add Local Podcast feature (optional)
      - /home/user/pinepods/local-media:/opt/pinepods/local-media
      # Timezone volumes, HIGHLY optional. Read the timezone notes below
      - /etc/localtime:/etc/localtime:ro
      - /etc/timezone:/etc/timezone:ro
    depends_on:
      - db
      - valkey
```

For the production compose files, change at least these to your own values.

```
      # The url you reach the site at, used in RSS feed and shared links. Optional: without
      # it, links use the address each request came in on.
      HOSTNAME: 'http://localhost:8040'
      # These next 4 are optional. They allow you to set an admin without setting on the first boot
      USERNAME: pinepods
      PASSWORD: password
      FULLNAME: John Pinepods
      EMAIL: john@pinepods.com
      # DB vars should match your values for the db you set up above
      DB_TYPE: postgresql
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: postgres
      DB_PASSWORD: myS3curepass
      DB_NAME: pinepods_database
```

Every variable Pinepods reads, including optional ones such as `PINEPODS_SYNC_CRON`, `PINEPODS_PUBLIC_URL` and `DB_WAIT_TIMEOUT`, is listed with its default on the [Environment Variables](./tutorial-basics/environment-variables.md) page.

#### Admin User Info

First of all, the USERNAME, PASSWORD, FULLNAME, and EMAIL vars are your details for your default admin account. This account will have admin credentials and will be able to log in right when you start up the app. Once started you'll be able to create more users and even more admins, but you need one account to kick things off. If you don't specify these credentials in the compose file, PinePods will prompt you to create your first admin account when you open the web UI for the first time — so setting them is optional.


#### Note on the Search API

Let's talk quickly about the searching API. This allows you to search for new podcasts and it queries iTunes, the Podcast Index, or YouTube for new content. Only the Podcast Index needs an API key; iTunes needs none, and YouTube searches run through `yt-dlp` inside the search service. The search service also relays [Podping](./Features/feed-updates.md#podping) announcements to your server. If you'd rather not mess with the API at all, leave `SEARCH_API_URL` unset: it defaults to the one below.

```
SEARCH_API_URL: 'https://search.pinepods.online/api/search'
```

Above is an api that I maintain. I do not guarantee 100% uptime on this api though, it should be up most of the time besides a random internet or power outage here or there. A better idea though, and what I would honestly recommend is to maintain your own api. It's super easy. Check out the API docs for more information on doing this. Link Below -

[Search API docs](./API/search_api.md)

#### Timezone Configuration

PinePods supports displaying timestamps in your local timezone instead of UTC. This helps improve readability and prevents confusion when viewing timestamps such as "last sync" times in the gpodder API. Note that this configuration is specifically for logs. Each user sets their own timezone settings on first login. That is separate from this server timezone config.

##### Setting the Timezone

You have two main options for configuring the timezone in PinePods:

##### Option 1: Using the TZ Environment Variable (Recommended)

Add the `TZ` environment variable to your docker-compose.yml file:

```yaml
services:
  pinepods:
    image: madeofpendletonwool/pinepods:latest
    environment:
      # Other environment variables...
      TZ: "America/Chicago"  # Set your preferred timezone
```

This method works consistently across all operating systems (Linux, macOS, Windows) and is the recommended approach.

##### Option 2: Mounting Host Timezone Files (Linux Only)

On Linux systems, you can mount the host's timezone files:

```yaml
services:
  pinepods:
    image: madeofpendletonwool/pinepods:latest
    volumes:
      # Other volumes...
      - /etc/localtime:/etc/localtime:ro
      - /etc/timezone:/etc/timezone:ro
```

**Note**: This method only works reliably on Linux hosts. For macOS and Windows users, please use the TZ environment variable (Option 1).

##### Priority

If both methods are used:
1. The TZ environment variable takes precedence
2. Mounted timezone files are used as a fallback

##### Common Timezone Values

Here are some common timezone identifiers:
- `America/New_York` - Eastern Time
- `America/Chicago` - Central Time
- `America/Denver` - Mountain Time
- `America/Los_Angeles` - Pacific Time
- `Europe/London` - United Kingdom
- `Europe/Berlin` - Central Europe
- `Asia/Tokyo` - Japan
- `Australia/Sydney` - Australia Eastern

For a complete list of valid timezone identifiers, see the [IANA Time Zone Database](https://www.iana.org/time-zones).

##### Troubleshooting Timezones

**I'm on macOS and timezone settings aren't working**

macOS uses a different timezone file format than Linux. You must use the TZ environment variable method on macOS.

#### Start it up!

Once your compose file is ready, start everything:

```bash
sudo docker compose up -d
```

Docker pulls the images and starts them in the background. Then open Pinepods at the port you configured (`http://localhost:8040` above), create the admin account if you didn't set one, and [connect your apps](./tutorial-basics/clients.md). `sudo docker compose logs -f pinepods` shows the log if something doesn't come up.


### Helm Deployment

Alternatively, you can deploy Pinepods using Helm on a Kubernetes cluster. Helm is a package manager for Kubernetes that simplifies deployment.

#### Adding the Helm Repository

First, add the Pinepods Helm repository:

```bash
helm repo add pinepods http://helm.pinepods.online
helm repo update
```
#### Installing the Chart

To install the Pinepods Helm chart with default values:

```bash
helm install pinepods pinepods/pinepods --namespace pinepods-namespace --create-namespace
```

Or with custom values:

```bash
helm install pinepods pinepods/pinepods -f my-values.yaml --namespace pinepods-namespace --create-namespace
```
#### Configuration Options

The Helm chart supports extensive configuration. Key areas include:

**Main Application:**
- Image repository and tag configuration. The image tag defaults to the chart's own version, so upgrading the chart upgrades Pinepods; set `image.tag` only to pin a different one
- Service type and port settings
- Ingress configuration with TLS support
- Persistent storage for downloads and backups
- Resource limits and requests
- Security contexts and pod placement

**Dependencies:**
- PostgreSQL database (can be disabled for external database)
- Valkey/Redis for caching (can be disabled)
- Optional backend API deployment for self-hosted search
- Optional PodPeople database for podcast host information

**Example values.yaml:**

```yaml
# Main application configuration
image:
  repository: madeofpendletonwool/pinepods
  # Leave empty to run the Pinepods version the chart was released with.
  tag: ""
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 8040

ingress:
  enabled: true
  className: ""
  annotations:
    traefik.ingress.kubernetes.io/router.entrypoints: web
  hosts:
    - host: pinepods.example.com
      paths:
        - path: /
          pathType: Prefix
  tls: []

# Persistent storage
persistence:
  enabled: true
  downloads:
    storageClass: ""  # Use default storage class
    size: 5Gi
  backups:
    storageClass: ""
    size: 2Gi
  # Optional: a volume of audio files for Add Local Podcast
  localMedia:
    enabled: false
    existingClaim: ""

# Database configuration
postgresql:
  enabled: true
  auth:
    username: postgres
    password: "changeme"
    database: pinepods_database
  persistence:
    enabled: true
    size: 3Gi

# Valkey/Redis configuration
valkey:
  enabled: true
  architecture: standalone
  auth:
    enabled: false

# Optional backend API (self-hosted search)
backend:
  enabled: false
  secrets:
    apiKey: "YOUR_PODCAST_INDEX_KEY"
    apiSecret: "YOUR_PODCAST_INDEX_SECRET"

# Optional PodPeople database
podpeople:
  enabled: false

# Application environment
env:
  USERNAME: "admin"
  PASSWORD: "password"
  FULLNAME: "Admin User"
  EMAIL: "admin@example.com"
  DEBUG_MODE: "false"
  HOSTNAME: 'http://localhost:8040'
```

#### External Database Configuration

To use an external database instead of the included PostgreSQL:

```yaml
postgresql:
  enabled: false

externalDatabase:
  host: "your-postgres-host"
  port: 5432
  user: postgres
  password: "your-password"
  database: pinepods_database
```

#### Create a Namespace for Pinepods

Create a namespace to hold the deployment:

```bash
kubectl create namespace pinepods-namespace
```

#### Starting Helm

Once you have everything set up, install the Helm chart:

```bash
helm install pinepods pinepods/pinepods -f my-values.yaml --namespace pinepods-namespace --create-namespace
```
This deploys Pinepods on your Kubernetes cluster with a bundled PostgreSQL database. To use MariaDB or MySQL instead, run it yourself and point `externalDatabase` at it with `type: mariadb` (or `mysql`). Pinepods is reached through the ingress you configured; the service itself is `ClusterIP` by default.

Next: [Signing In and the Home Page](./tutorial-basics/sign-in-homescreen.md).

## Client Installs

Besides the web app your server serves, there are apps for Linux, Windows, macOS, Android and iOS, and Firewood for the terminal. See [Using Clients in Pinepods](./tutorial-basics/clients.md) for downloads and install steps. In every app you sign in with your server's address (the URL you open Pinepods at in a browser), your username and your password.

## PodPeopleDB

[PodPeopleDB](https://podpeopledb.com) is a community database of podcast hosts and guests, for the many podcasts whose feeds don't list them. Pinepods uses it so you can follow a person to every show they appear on. It's open source ([repository](https://github.com/madeofpendletonwool/podpeople-db)) and you can [host it yourself](https://podpeopledb.com/docs/self-host); if you do, please still add your favorite hosts at podpeopledb.com so everyone benefits.

See [PodPeopleDB](./tutorial-extras/podpeopledb.md) for how it fits in, [its own docs](https://podpeopledb.com/docs/what-is-this-for), and the [blog post](https://www.pinepods.online/blog) on why it exists.

## Supported Hardware

The server image is built for 64-bit x86 and 64-bit ARM, and Docker picks the right one by itself. It runs well on a Raspberry Pi, which needs a 64-bit OS.

ARM images are made possible by [Runs-On](https://runs-on.com).
