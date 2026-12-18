# Trusted Networks

Pinepods fetches feeds, episodes, artwork, chapters and transcripts itself, from addresses that come from users and from feeds. So that nobody can point a feed at your router, your NAS or the Pinepods server itself, it only fetches from **public internet addresses** unless an admin trusts a network or host name here.

Manage them under **Settings → Trusted networks** (in the **Server** group, admins only).

## When you need this

If you serve feeds or audio from your own network, Pinepods refuses them until you trust where they come from. For example:

- an ad-stripping proxy or Audiobookshelf on your LAN (`http://192.168.1.20:13378/…`);
- a server on your Tailscale tailnet (`100.x.y.z` addresses, or a MagicDNS name);
- a feed served from the same machine or Docker host as Pinepods, under a name that resolves to a private address.

A refused feed can't be added, and an existing one stops updating. It shows under [Feed problems](../Features/feed-updates.md#feed-problems) as being on a private network this server doesn't trust.

:::note Upgrading
Before this setting existed, Pinepods fetched from Tailscale and other carrier-grade NAT addresses (100.64.0.0/10) without asking. They're now refused like any other private address. If you subscribe to feeds on your tailnet, trust **100.64.0.0/10** (or just the hosts you use) after upgrading.
:::

## Check a feed

Paste a feed or episode URL into **Check a feed** and click **Check**. Nothing is downloaded. Pinepods looks up the host and lists every address it resolves to, each with:

- what kind of address it is (public, private network, Tailscale / carrier-grade NAT, this server, link-local…) and the range it's in;
- whether Pinepods fetches from it: **Public**, **Trusted by** the entry that allows it, **Not trusted**, or **Never allowed**.

When an address is refused, buttons offer what you could trust to allow it: the host name, only that address, or its whole range. Click one to add it; the check runs again.

## Adding an entry

Type into **Add** and click **Trust**. You can enter:

| You type | Pinepods trusts |
|---|---|
| `192.168.1.0/24` | That network (any address inside it is accepted, e.g. `192.168.1.77/24` is stored as `192.168.1.0/24`) |
| `192.168.1.20` | Only that address |
| `nas.lan` | Whatever private address `nas.lan` resolves to |
| `*.home.lan` | Every host name under `home.lan` (not `home.lan` itself) |
| `http://nas.lan:13378/feed.xml` | The URL's host, here `nas.lan` |

A label is optional and only shown in the list. **Common networks** adds a typical range in one click: home network (192.168.0.0/16), private 10.x (10.0.0.0/8), Docker (172.16.0.0/12) and Tailscale (100.64.0.0/10).

Each trusted entry shows what it covers: the kind of network, its first and last address and how many addresses that is, or for host names, what the name matches. **Remove** stops trusting it; feeds served from there stop updating.

### What can be trusted

Only private and reserved space can be trusted, because public addresses are always allowed already:

- private networks: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, and private IPv6 (fc00::/7);
- Tailscale / carrier-grade NAT: 100.64.0.0/10;
- the benchmarking range 198.18.0.0/15;
- this server (loopback: 127.0.0.0/8, ::1).

An entry must fit inside one of these. A wider range, like `0.0.0.0/0` or `10.0.0.0/7`, is refused.

**Never allowed**, whatever you trust: link-local addresses (169.254.0.0/16 and fe80::/10, where cloud providers serve instance metadata and credentials), and multicast, documentation and other reserved ranges that no real server uses. A trusted host name that resolves to one of these is still refused.

### Be careful with

- **Loopback.** Trusting 127.0.0.0/8 lets feeds reach every service on the Pinepods server or container itself. Only trust it if you serve feeds from the same machine, and prefer the single address and a host name you control.
- **Host names.** Trusting a name trusts whoever answers DNS for it. That's fine for names your own DNS server, router or hosts file controls. Don't trust names in a public domain someone else could point at your network.

## How it works

- The check happens when Pinepods connects, on the address it actually connects to, including after redirects. A host name can't pass the check and then switch to a private address when the connection is made.
- Behind an outbound `HTTP_PROXY`/`HTTPS_PROXY`, the proxy looks up the host, so only the check before the request applies.
- With several Pinepods containers sharing one database, a change made on one reaches the others within a minute.
- Notification services (ntfy, Gotify, HTTP notifications), sync servers (Nextcloud, external gpodder), OIDC providers, the AI container and the search service aren't affected by this setting: those addresses are set by you, not taken from feeds.

## API

Admin-only endpoints, documented in the [API reference](../API/api_intro.md):

- `GET /api/data/trusted_networks`: the trusted entries.
- `POST /api/data/trusted_networks` with `{"value": "...", "label": "..."}`: trust an entry. The answer carries the stored entry, or why it wasn't added (`empty`, `invalid`, `public`, `not_trustable`, `too_wide`, `exists`).
- `DELETE /api/data/trusted_networks/{id}`: stop trusting an entry.
- `POST /api/data/trusted_networks/check` with `{"url": "..."}`: what Pinepods does with a URL, address by address, and what could be trusted to allow it.
