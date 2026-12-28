# Listening Without Subscribing

You don't have to subscribe to a podcast to use its episodes. Open any podcast, from search, a person's page or a link, and you can play, queue, save, download or transcribe its episodes like any other.

## How it works

- **Web:** play an episode, or open its **⋯** menu, on the podcast's page. The first time takes a moment while your server reads the feed.
- **Mobile:** tap play on an episode, tap it to open its page, or long-press it for its actions.

From then on the episode is a normal Pinepods episode:

- your listening progress is saved and follows you to your other devices
- it can go in your queue, your saved episodes, your [Inbox](./Inbox.md#adding-an-episode-yourself), a collection or your downloads
- it shows up in your listening history and stats
- **Search** in the sidebar finds it once you've played, saved, queued or downloaded it

The podcast itself stays out of your library. It isn't on the **Podcasts** page, its new episodes don't show on **Home** or in smart playlists, it isn't sent to your sync apps (gpodder, AntennaPod, Nextcloud) and your server doesn't keep checking its feed.

Opening the podcast again, for example from an episode in your queue, still shows the **Subscribe** button, with your progress on the episodes you've played.

## Adding one episode from a link

Someone sent you a link to an episode? You can add just that one.

- **Web and desktop:** **Add from a link** on the **Discover** or **Podcasts** page.
- **Mobile:** the link button at the top of the search page.

Paste the link and press **Find**. It can be:

- **an audio or video file**
- **a podcast feed.** Its newest episodes are listed to pick from; an address ending in `#` and an episode's GUID goes straight to that episode
- **a web page** about an episode. Pinepods reads what the page says about its audio, and looks for the episode in the podcast's feed if the page names one

You see what was found first, then choose **Save**, **Queue**, **Inbox** or **Play**. Nothing is added until you do.

If the episode is in a podcast's feed, it's that podcast's episode, and everything on this page applies. If it isn't, it's kept under **Single episodes**, a place of your own that isn't on the **Podcasts** page, isn't refreshed and isn't sent to sync apps.

Some pages only load their player with a script, and some apps don't say where the audio is. Pinepods then says it found nothing: try the link to the audio itself, or search for the podcast.

Your server opens the link, not your device. It only opens public `http` and `https` addresses, so a link to something on your home network is refused, and it gives up on very large or slow pages.

## Subscribing later

Subscribe the usual way, with the button on the podcast's page. Everything you did before carries over: progress, queue, saved episodes and downloads stay as they were. From then on it's a normal subscription: it appears in your library, refreshes and syncs.

Unsubscribing removes the podcast and what you did with its episodes, as it always has.

## Cleanup

Pinepods forgets a podcast you never subscribed to once nothing of yours uses it any more (no listens, played marks, saves, queue entries, Inbox entries, downloads or collection entries for its episodes) and it hasn't been used for 30 days. This runs with the nightly cleanup.

A transcript you made is kept with the episode while the podcast is still around, but it doesn't keep the podcast around by itself. Save the episode or add it to a collection to keep it. A transcript you [uploaded](./Transcript.md#upload-your-own) does keep it.

:::note Private and YouTube feeds
This works for regular podcast feeds. Feeds that need a username and password, YouTube channels and local podcasts need a subscription first.
:::
