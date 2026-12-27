# Feed updates, feed problems and Podping

## When feeds are refreshed

Each podcast is refreshed on its own schedule, based on how often it actually publishes. Pinepods checks once a minute for podcasts that are due.

- **How often:** an eighth of the typical gap between its last ten episodes, between 15 minutes and an hour. Most shows, daily or weekly, are checked every hour; one that posts every few hours is checked every 15 to 30 minutes.
- **Usual release times:** when most of a show's recent episodes came out around the same time of day (a weekly show every Monday around 11:00, a news show every weekday morning), Pinepods checks it every 15 minutes from shortly before that time until two hours after, on the days it usually publishes, and goes back to its usual schedule once the new episode is in. This is learned from the episodes' publish dates, so a show whose dates are off doesn't get it.
- **Quiet podcasts** (no new episode in 90 days, or marked as finished by the feed) are checked once a day.
- **The feed and its host can slow this down:** a `Cache-Control: max-age` from the host, or the feed's `<sy:updatePeriod>`/`<sy:updateFrequency>`, set the shortest gap, up to the hour above. Neither makes a podcast refresh more often than its publishing pattern.
- **Announced release times:** a feed with `<podcast:updateFrequency>` (for example "weekly on Mondays") is checked about 10 minutes after each announced time, even if that's sooner than usual.
- **Failures and "slow down" answers** push the next refresh further out (see below). A host asking Pinepods to wait (`Retry-After`) is left alone that long.
- Refresh times vary by up to 10% so feeds don't all come due at once.

A feed several people subscribe to is fetched once for all of them. **Refresh** in the app, **Refresh now** on a feed problem, adding a podcast and [Podping](#podping) refresh straight away; the next scheduled refresh follows from there.

### Refreshing one podcast

The refresh button on a podcast's page (**Check for new episodes**; in the mobile app, the podcast's **⋯** menu) refreshes just that podcast now, whatever it is: a feed, a [YouTube channel](#youtube-channels) or a [local folder](./LocalPodcasts.md#adding-new-files). Unlike **Refresh** in the app, it doesn't skip a podcast that was refreshed a moment ago, and if a refresh of it is already running it waits for that one and then looks again. The one thing it won't do is fetch a feed whose host asked Pinepods to wait (`Retry-After`); it says so instead.

### Turning automatic refresh off

Each podcast has a **Refresh automatically** switch in its [options](./PodcastOptions.md#podcast-options), on by default. With it off, the podcast keeps its episodes but:

- the scheduled refresh, **Refresh** in the app and Podping leave it alone;
- it isn't listed under [Feed problems](#feed-problems) and you don't get messages about it.

It's meant for podcasts you want to keep whose feed is gone or broken. The refresh button on its page still refreshes it, and when someone else subscribes to the same feed with refresh on, the feed is still refreshed for them.

### Local podcasts

[Local podcasts](./LocalPodcasts.md) are on the same schedule, at a fixed 15 minutes (they don't publish on a pattern): Pinepods lists the folder and adds the files it hasn't seen. A missing folder counts as a feed that's gone.

| Variable | Default | Meaning |
|---|---|---|
| `PINEPODS_REFRESH_MAX_INTERVAL` | `24h` | The longest any podcast waits between refreshes. Minutes (`90`) or a number with `s`, `m`, `h` or `d` (`6h`). Set it lower to have even quiet podcasts checked more often; anything below 15 minutes makes every podcast refresh at that interval. |

`PINEPODS_REFRESH_CRON` (a cron schedule for refreshing everything at once) is deprecated. It's still read when `PINEPODS_REFRESH_MAX_INTERVAL` isn't set: the gap between its runs becomes the maximum interval (`0 */30 * * * *` → 30 minutes), and Pinepods logs a warning at startup.

After upgrading, each podcast's interval is worked out from the episodes already stored, and the first refreshes are spread over the following 30 minutes.

### YouTube channels

YouTube channels follow the same schedule, worked out from their videos.

- **New videos are spotted through the channel's RSS feed** (`youtube.com/feeds/videos.xml`), which lists its 15 newest videos. A refresh where nothing changed costs one small request. Changing view counts don't count as a change.
- **yt-dlp only runs for new videos.** All of a channel's new videos are fetched in one yt-dlp run, for their duration and description, and then their audio is downloaded. At most 3 yt-dlp processes run at once during refreshes.
- **A channel several people subscribe to is checked once for all of them.** Each subscriber gets the new videos within their own cutoff ("only videos from the last N days"; 0 keeps every video the channel lists). Nothing older than the longest cutoff among them is fetched.
- **Video filters** (the channel's settings, under the download limit): add only videos of at least or at most a number of minutes, or only videos whose title contains some text (any case). For example, a channel's 45-minute-plus podcast episodes without its short clips, nothing over 2 hours to leave out streams, or only titles with "The Standup". Videos a filter turns down aren't added or downloaded. Filters apply to new videos; videos already added stay. Each subscriber has their own filters.
- **Leave out Shorts** (same place) turns down Shorts, which YouTube marks in the channel's RSS feed, before yt-dlp is run for them. See [YouTube Channels](./YouTube.md#channel-settings) for what happens to Shorts already added.
- **If the RSS feed fails**, Pinepods lists the channel's 15 newest videos with yt-dlp instead. If that fails too, the channel shows up under [Feed problems](#feed-problems) like any other feed.
- Videos that yt-dlp can't read (members-only, private, upcoming premieres) are skipped without counting as a failure.
- **If YouTube blocks the server** (yt-dlp is asked to sign in to prove it isn't a bot, or is rate limited) and no new video can be read, the refresh counts as failed. The channel's new videos are tried again on its next refresh instead of being passed over.
- **Old videos past your cutoff are removed**, except ones you've played, saved, queued, downloaded, or added to a playlist or collection.
- New videos show up in **Refresh** in the app as they arrive, the same way new podcast episodes do.

## Feed problems

When a feed keeps failing, you see it instead of the podcast quietly going stale.

**Settings → Podcasts & feeds → Feed problems** lists:

- **Podcasts that aren't updating**, with what went wrong in plain words and since when:
  - the feed isn't there any more (the host answers "not found");
  - the host refuses access;
  - the address doesn't return a podcast feed;
  - the host can't be reached, or keeps answering with an error;
  - the host asked Pinepods to slow down (it's then left alone for as long as it asks);
  - the feed is on a private network this server doesn't trust (an admin can allow it under [Trusted Networks](../tutorial-extras/TrustedNetworks.md)).

  **Refresh now** tries straight away. **Stop refreshing** keeps the podcast and its episodes but turns off its [automatic refresh](#turning-automatic-refresh-off), which takes it off this list. **Unsubscribe** removes the podcast.
- **Podcasts from sync apps that couldn't be added.** A podcast an app subscribed to through the [PinePods gpodder server](../tutorial-extras/gpodder-sync.md) (or that came from your external sync server) is retried after an hour, six hours, and then daily for about a week. **Try again** starts it now, **Unsubscribe** removes it from your sync apps too, **Dismiss** only hides it here.

You also get **one message in the activity panel** when a podcast has failed to update for a day (a feed that's gone is reported after three tries), and another when it works again. The podcast's own page shows a note while it's failing.

Failing feeds are retried less often the longer they fail: 30 minutes after the first failure, longer after each further one, up to once a day (or the podcast's usual interval, if that's longer).

## Podping

[Podping](https://podping.org) is how many podcast hosts (Buzzsprout, Spreaker, RSS.com and others) announce a new episode the moment they publish it. With Podping on, Pinepods refreshes those feeds within about a minute instead of waiting for their next scheduled refresh.

Turn it on under **Settings → Podcast update services**. It's off by default.

### How it works

Announcements are published on the Hive blockchain. The Pinepods search service follows the chain and keeps the last day of announced feed addresses. Your Pinepods server asks it once a minute for the announcements since the last time, matches them against its own subscriptions, and refreshes the matches through the normal refresh (same caching, same limits). A feed refreshed because of an announcement isn't fetched again for 5 minutes; announcements in that time are picked up when the 5 minutes are over.

Nothing about your subscriptions leaves your server: it downloads all announcements and does the matching itself.

### Settings

| Where | Variable | Default | Meaning |
|---|---|---|---|
| Pinepods | `PINEPODS_PODPING_URL` | the search service (`SEARCH_API_URL` without `/api/search`) | Where announcements are read from. |
| Pinepods | `PINEPODS_PODPING_INTERVAL` | `60` | Seconds between reads. |
| Search service | `PODPING_ENABLED` | `true` | Follow Podping and serve `/api/podping/updates`. |
| Search service | `HIVE_API_NODES` | `https://api.hive.blog,https://api.deathwing.me,https://api.openhive.network` | Hive API nodes to read from, tried in turn. |

If you run your own search service, update it to get the Podping relay; Pinepods shows "the relay isn't available" until then.

## Search service status

The same admin section shows whether the search service answers and how quickly. When it doesn't, searching in Pinepods says so ("Search isn't available") instead of failing silently.
