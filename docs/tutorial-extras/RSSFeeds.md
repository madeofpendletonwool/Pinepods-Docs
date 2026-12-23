# RSS Feeds

Pinepods can publish your library as podcast RSS feeds, so you can listen in any podcast app that subscribes by URL. The feeds are generated each time an app asks for them, so they're always current.

## Turning them on

Under **Settings → Sharing → Enable/Disable RSS Feeds**, switch on **Enable RSS Feeds**. While it's off, every feed link returns an error.

The section then lists your feed links, each with a copy button:

| Group | Feeds |
|---|---|
| **General Feeds** | **All Subscriptions** (every episode from every podcast you subscribe to, except [hidden episodes](../Features/HidingEpisodes.md#hide-an-episode) and podcasts with **Show in Feed** off), **Saved Episodes**, **Queue**, **Downloads**, **History** |
| **Playlist Feeds** | one per [playlist](../Features/smart-playlists.md) |
| **Collection Feeds** | one per [collection](../Features/Collections.md) |

Every link has the form `https://your-server/rss/<user id>?api_key=<key>`, with `&source=…` added for everything except All Subscriptions. The key is an RSS key, not your API key: it can only read your feeds, not sign in to Pinepods.

## What's in a feed

- **Episodes downloaded on the server** play from Pinepods. Others play from their original address.
- **Artwork** comes from each podcast and episode, including the covers of [local podcasts](../Features/LocalPodcasts.md).
- **Transcripts**: see below.

### Transcripts

An episode with a finished [AI transcript](../AI/Transcription.md) lists it in the feed as a `<podcast:transcript>` (SRT), so apps that show transcripts, such as AntennaPod, can show it. The transcript link uses the same key as the feed. Transcripts a podcast publishes itself are already linked from its own feed.

## One podcast's feed

On a podcast's page, the RSS button shows a feed for just that podcast. It's titled with the podcast's own name, and its link has a key of its own that only reads that podcast's feed, so it's safe to share: whoever has it can't get at your other feeds. This is useful for a premium feed you added to Pinepods with a username and password: other apps can subscribe to the Pinepods copy without the credentials.

The [PinePods gpodder server](./gpodder-sync.md#local-private-and-youtube-podcasts) uses these feeds to share local, private and YouTube podcasts with your other apps.

:::caution
The links under **Settings → Sharing → Enable/Disable RSS Feeds** all share one RSS key, so anyone with one of them can read all your feeds by changing the address. Share those only with people you'd show your whole library to; to share a single podcast, use the RSS button on its page.
:::
