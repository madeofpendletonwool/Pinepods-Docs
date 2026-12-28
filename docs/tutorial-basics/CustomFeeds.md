# Adding a Feed by URL

When a podcast isn't in the search indexes (a premium or private feed, a small independent show), add it by its feed address. You can do this under **Settings → Podcasts & feeds → Add Custom Feed**, or with the **Custom Feed** button on the **Podcasts** page, which opens the same form.

1. With **Podcast feed** picked, enter the **Feed address**, for example `https://bestpodcast.com/feed.xml`.
2. If the feed needs a login, open **The feed needs a username and password** and fill them in. Pinepods sends them as HTTP Basic authentication every time it fetches the feed, and when it fetches episode audio or chapters from the same site (for a feed on `feeds.example.com`, also `media.example.com`). Files the feed points to on other sites are fetched without the login. Leave both empty for public feeds: no login is sent then, which matters for hosts that turn away a request carrying an empty one.
3. Click **Add**.

The podcast then works like any other: it refreshes on its own schedule (see [Feed updates](../Features/feed-updates.md)) and shows up in your Podcasts list.

Feeds served from your own network (a LAN server, Tailscale, the Pinepods host itself) are refused until an admin trusts that network or host name. See [Trusted Networks](../tutorial-extras/TrustedNetworks.md).

Feeds that carry their credentials in the URL itself (`https://example.com/feed?token=…`) don't need the username and password fields; paste the whole URL.

## YouTube channels

Pick **YouTube channel** in the same section and enter the channel's URL, for example `https://www.youtube.com/@channelname` or `https://www.youtube.com/channel/UC…`. Click **Add** to subscribe to it directly, without searching. See [YouTube channels](../Features/YouTube.md).
