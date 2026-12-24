# Streams (HLS)

Some feeds, mostly radio stations, publish an address ending in `.m3u8` instead of an audio file. That's an HLS stream: a list of short pieces the player fetches one after another.

These episodes play in the web app in every current browser, in the desktop app and in the mobile apps. Browsers without HLS support of their own use a player that comes with Pinepods; nothing is loaded from another site.

- **A recording** behaves like any other episode: it has a length, you can seek, and your place is kept.
- **A live station** has no length and no end. The player shows **Live** instead of the progress bar, skipping is off, and the episode is never marked as played. Nothing plays by itself when the station ends the stream, and a [note](./ListeningNotes.md) you add while listening is about the whole episode, since there is no time to mark. After a long pause it carries on from what the station still offers, which may be later than where you stopped.

Streams can't be downloaded, to the server or to a device.

## When a stream doesn't play in the browser

In browsers without HLS of their own, the stream is fetched by the page, so the browser's rules apply:

- The station's server has to allow other sites to read the stream (CORS). If it doesn't, the browser refuses it.
- If you open Pinepods over `https://`, a stream on plain `http://` is blocked.

Both work in the mobile apps.
