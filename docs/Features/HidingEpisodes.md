# Hide Episodes and Clear a Backlog

Three ways to keep episodes you don't want out of the way:

- [Hide an episode](#hide-an-episode) you won't listen to.
- [Leave a podcast out of the Feed](#leave-a-podcast-out-of-the-feed) and keep it for when you look for it.
- [Mark a back catalogue as completed](#mark-episodes-as-completed), all of it or everything before a date.

## Hide an episode

Hiding says "I won't listen to this" without claiming you did. A hidden episode leaves:

- the [Feed](../tutorial-basics/browsing-podcasts.md) and the home page;
- the [inbox](./Inbox.md);
- the [queue](./Queue.md);
- every [smart playlist](./smart-playlists.md), and the counts on the playlist cards;
- the unplayed count on the podcast's cover, and **Left to Hear** in your [statistics](./Statistics.md);
- the episodes on a person's page;
- your [RSS feeds](../tutorial-extras/RSSFeeds.md) of podcasts and playlists;
- **Download all**, auto-play of the next episode, and the podcast lists in CarPlay and Android Auto.

It isn't marked as completed, and it doesn't count as listened to in your statistics or in [Rewind](./Statistics.md#rewind). Only you are affected: other users of the server who follow the podcast still see the episode. YouTube videos can be hidden too.

Hidden episodes still show where you put them or look for them: Saved, collections, downloads, history and [search](./Search.md). On the web they carry a crossed-out eye there. Hiding doesn't delete a download.

**To hide an episode**, choose **Hide Episode** in its **⋯** menu on the web, or long-press it in the mobile app and choose **Hide episode**. On the web the episode's own page has the button too. The message that appears has **Undo**. To hide several at once, use **Select** on the podcast's page, tick them and choose **Hide**.

**To see or bring back hidden episodes**, open the podcast's page and choose the **Hidden** filter. Then use **Unhide Episode** in an episode's menu, or select several and choose **Unhide**. An episode stays hidden until you do, even if you play it.

Hiding isn't sent to other apps through [Podcast Sync](../tutorial-extras/gpodder-sync.md): those protocols can only say an episode was played, which it wasn't. AntennaPod and other synced apps keep showing it.

## Leave a podcast out of the Feed

Turn off **Show in Feed** for a podcast that would otherwise fill the Feed, such as a daily news show. You stay subscribed and it's refreshed as usual, but its episodes stay out of:

- the Feed;
- the recent episodes on the home page;
- smart playlists that cover every podcast, meaning ones with no podcasts and no labels chosen, and the built-in playlists;
- the RSS feed of all your podcasts.

They're still on the podcast's page, in search, in smart playlists where you chose the podcast or a label, and in the podcast's own RSS feed. An episode you've started still shows under continue listening and in playlists, so you can finish it.

The setting is in **Podcast settings** (the gear) on the podcast's page on the web, and in the podcast's **⋯** menu in the mobile app. It's per user and on by default.

The inbox and notifications don't follow it, because each has its own setting for the podcast: **Show in Inbox** and **Get Notifications For New Episodes**. Auto-download and auto-queue don't follow it either.

## Mark episodes as completed

**Mark episodes as completed** covers a whole podcast, however many episodes it has and however many are loaded on the page:

- **All episodes**, or
- **Episodes published before** a date you pick. The day itself isn't included, and days are counted in the timezone from your [account settings](../tutorial-basics/account-settings.md).

You see how many episodes it will mark before you confirm. Episodes that are hidden or already completed are left as they are. If you've [merged podcasts](./PodcastOptions.md#podcast-options), the merged ones are included.

- **Web:** in **Podcast settings** on the podcast's page, or in the **Select** bar.
- **Mobile:** in the podcast's **⋯** menu.

When you subscribe to a podcast with 50 episodes or more from its page, Pinepods offers to do this for the older ones.

Episodes marked this way, or with **Select** and **Mark Complete**, count as finished today, like one you mark as completed from its menu: the number of finished episodes in your [statistics](./Statistics.md#periods), for the month, the year and all time, and [Rewind](./Statistics.md#rewind) includes them. They add no listening time and nothing to your listening history. They aren't sent to synced apps.

Marked too many? **Select** them on the podcast's page and choose **Mark Incomplete** (**Mark Unplayed** in the mobile app). They stop counting as finished and your statistics are as they were. Episodes you had started begin from the start again.

### Downloads

With [**Delete downloads when finished**](./Downloads.md#cleaning-up-server-downloads) on, for you or for the podcast, completed episodes count as finished: their server downloads are deleted about an hour later, including saved ones and those you downloaded yourself. **Mark episodes as completed** shows how many before you confirm. **Select** and **Mark Complete** does the same without showing a number.

## Older servers

The mobile and desktop apps need a server with these features. With an older one, the app tells you the server needs an update.

## API

`POST /api/data/episodes/hide` and `/episodes/unhide`, `GET` and `PUT /api/data/podcast/{podcast_id}/feed`, and `POST /api/data/podcast/{podcast_id}/complete` act for the user whose API key makes the call. `GET /api/data/podcast_episodes` takes `filter=hidden`. See the [API reference](/docs/API/reference/).
