# Podcast Page and Podcast Options

Open a podcast from **Podcasts**, a search result or an episode to see its page: cover, description, hosts, categories and the episode list.

Click a category to see the podcasts you follow in it. On the web and desktop you can go on from there to the same category in [Discover](../tutorial-basics/browsing-podcasts.md#discover); feeds use Apple's category names, so a double one like *Society & Culture* opens the first half the Podcast Index has. The mobile apps show your library only.

## The episode list

- **Sort:** **Newest First**, **Oldest First**, **Shortest First**, **Longest First**, **Title A-Z**, **Title Z-A**.
- **Filter** completed episodes: **All**, **Hide** completed, or **Show Only** completed, plus **In Progress** and **Hidden** (episodes you've [hidden](./HidingEpisodes.md#hide-an-episode), which the other filters leave out).
- **Search** the episode list. Every word you type has to appear in the episode's title or description; put words in quotes ("100 ornithopters") to find them together. Episodes with your words in the title come first, under **Title matches**, followed by the ones that only mention them in the description, under **Mentioned in the description**. Links and web addresses in descriptions aren't searched, so a link a show repeats in every episode doesn't match them all. Open an episode and press your browser's **Back** button to return to the same search and scroll position, with the episodes you'd scrolled through still loaded. Ctrl-click, Cmd-click or middle-click an episode's title to open it in a new tab.
- The web app remembers the sort and the completed filter you pick for each podcast in that browser, and the mobile apps remember the sort and filter on that device. **Hidden** isn't remembered.
- **Select** turns on checkboxes. Use **Select All**, **Select Unplayed** or **Select In Progress**, then **Mark Complete**, **Mark Incomplete**, **Save**, **Add to Collection**, **Queue**, **Hide** or **Download** the selected episodes. **Select All** covers the episodes loaded so far; to mark a whole podcast, use [**Mark episodes as completed**](./HidingEpisodes.md#mark-episodes-as-completed). With the [AI container](../AI/Setup.md) running, **Transcribe** queues AI transcripts for them too. In the mobile app, the select button in the episode toolbar does the same: tick episodes (or **Select all**) and use the bar at the bottom; **Mark Unplayed** there is the web's **Mark Incomplete**.

## Buttons on the page

- **Subscribe / Subscribed** adds or removes the podcast.
- **Check for new episodes** (the circular arrows) looks for new episodes now: it reads the podcast's feed, checks the YouTube channel, or looks for new files in a [local podcast's](./LocalPodcasts.md) folder. It works even when **Refresh automatically** is off, and tells you how many episodes it added. In the mobile app it's in the podcast's **⋯** menu.
- **Download all** downloads every episode to the server, after asking you to confirm.
- **RSS** shows a feed for just this podcast. See [RSS Feeds](../tutorial-extras/RSSFeeds.md#one-podcasts-feed).
- **Podcast settings** (the gear) opens **Podcast Options**, below.

## Podcast Options

All of these are per user: changing them doesn't affect anyone else who subscribes to the same podcast. To choose what new podcasts start with, see [Defaults for New Podcasts](./NewPodcastDefaults.md).

| Option | What it does |
|---|---|
| **Download Future Episodes Automatically** | Downloads each new episode to the server. See [Auto-Download](./AutoDownload.md). |
| **Auto-play next episode** | When an episode ends, plays the next newer episode of this podcast you haven't finished. See [What plays next](./Queue.md#what-plays-next). |
| **Auto-add new episodes to queue** | Adds each new episode to your queue: at the end, or higher up by its priority. Off unless you turn it on, or have **Queue new episodes of new subscriptions** on in [Playback Settings](../tutorial-basics/PlaybackSettings.md) when you subscribe. In the mobile app it's in the podcast's **⋯** menu. It doesn't apply to YouTube channels. |
| **Only auto-add episodes that match** | Leaves new episodes out of the automatic queueing by words in the title or by length. Shown when **Auto-add new episodes to queue** is on. See [Filtering what's added automatically](./Queue.md#filtering-whats-added-automatically). |
| **Priority in the queue** | Where this podcast's automatically queued episodes go, from **Lowest** to **Highest**. See [Podcast priority](./Queue.md#podcast-priority). |
| **Refresh automatically** | On by default. Off: the [scheduled refresh](./feed-updates.md#when-feeds-are-refreshed) and **Refresh** in the app skip this podcast, and it's left out of [Feed problems](./feed-updates.md#feed-problems). Use it to keep a podcast whose feed is gone, with its episodes, without the errors. **Check for new episodes** on the page still works. |
| **Show in Inbox** | On by default. Off: this podcast's new episodes don't appear in your [Inbox](./Inbox.md). They're still in the Feed and on this page. In the mobile app it's in the podcast's **⋯** menu. |
| **Show in Feed** | On by default. Off: this podcast's episodes stay out of the Feed, the home page and playlists of all podcasts. See [Leave a podcast out of the Feed](./HidingEpisodes.md#leave-a-podcast-out-of-the-feed). In the mobile app it's in the podcast's **⋯** menu. |
| **Mark episodes as completed** | Marks all episodes, or those before a date, as completed. See [Mark episodes as completed](./HidingEpisodes.md#mark-episodes-as-completed). In the mobile app it's in the podcast's **⋯** menu. |
| **Audio only for video episodes** | Shown for podcasts with video. Plays them without the picture on the web and desktop. See [Listening without the picture](./Video.md#listening-without-the-picture). |
| **Get Notifications For New Episodes** | Sends a push notification per new episode. See [Notifications](../tutorial-extras/SettingUpNotifications.md). |
| **Favorite Podcast** | See [Favorites](./Favorites.md). |
| **Default Playback Speed** | This podcast's speed, 0.5x–2.0x. **Reset** goes back to your default from **Settings → Playback → Playback Settings**. |
| **Auto-Delete Downloads After**, **Delete Downloads When Finished** and **Keep Latest Downloads** | Override your defaults for this podcast. See [Downloads](./Downloads.md#cleaning-up-server-downloads). |
| **Use Podcast Covers** | Shows the podcast's cover instead of each episode's artwork. |
| **Auto Skip Intros and Outros** | **Start Skip** starts episodes this many seconds in (or where you left off, if that's later); **End Skip** treats the episode as finished this many seconds before the end, marks it complete and moves on. Click **Confirm** to save. |
| **Trim silence** | Skips silent gaps. See below. |
| **Auto-transcribe new episodes**, **Auto-detect ads on new episodes** | AI features; see [AI Transcription](../AI/Transcription.md) and [AI Ad Detection](../AI/AdDetection.md). Only shown when AI is set up. **Which episodes** picks every new episode or [only episodes added to the queue](../AI/Transcription.md#only-episodes-in-your-queue). |
| **Youtube Download Episode Limit (days)**, the video filters and **Leave out Shorts** | YouTube channels only. See [YouTube Channels](./YouTube.md#channel-settings). |
| **Adjust Podcast Categories** | Add or remove the podcast's categories. Categories drive [collection auto-add](./Collections.md#adding-episodes-automatically) and your listening stats. |
| **Merge Podcasts** | Shows the episodes of other podcasts you subscribe to under this one. **Unmerge** separates them again. |

### Trim silence

Turn on **Trim silence**, pick an **Aggressiveness** (**Low**, **Medium** or **High**), and click **Confirm**. Higher levels treat shorter and slightly louder pauses as silence.

How it works depends on where you listen:

- **Web, desktop and iOS:** Pinepods finds the silent stretches on the server, in the episode's server download, and the player jumps over them. Episodes need to be downloaded to the server, so pair it with auto-download. Analysis runs once per episode, after it's downloaded.
- **Android:** the player skips silence as it plays, so it also works when streaming.

## Editing a podcast's details

**Edit Podcast Info**, at the bottom of **Podcast Options**, changes the **Podcast Name**, **Description**, **Author**, **Artwork URL**, **Website URL** and **Podcast Index ID**, and the **Feed URL** with its **Username** and **Password** for protected feeds. Your edits stay when the feed refreshes.

- **Refresh from Feed**, beside it, reads the whole feed now, even if it looks unchanged, updating the details you haven't edited and picking up new episodes. To only check for new episodes, use the refresh button on the page.
- **Reset to Feed Details** throws away your edits to the name, artwork, author, description and website and uses what the feed has now.
