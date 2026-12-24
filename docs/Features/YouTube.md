# YouTube Channels

You can subscribe to YouTube channels and listen to them like podcasts. Pinepods downloads each new video's audio with [yt-dlp](https://github.com/yt-dlp/yt-dlp), so videos play in the normal audio player and work offline.

## Subscribing

- **Search:** pick **YouTube** as the search source, search for a channel, and open it. Click **Subscribe** on the channel page. The mobile apps' search has the same YouTube option.
- **By URL:** paste the channel into any custom feed box: **Settings → Add Custom Feed** or the **Custom Feed** form on the **Podcasts** page. Channel links (`https://www.youtube.com/@channelname`, `/channel/UC…`, `/c/…`, `/user/…`), a bare `@channelname`, or the `UC…` channel ID all work, and links copied from the YouTube app or with `?si=` on the end are fine. A link to a single video isn't a channel and won't add.

The channel's videos from the last 30 days are added in the background, so they take a moment to appear. After that, new videos are picked up as the channel refreshes; see [Feed updates](./feed-updates.md#youtube-channels) for how often and how.

## Live streams and premieres

A stream that is still running, or a premiere that hasn't aired, isn't added yet: there's nothing to play and no length to show. Pinepods remembers it and asks YouTube about it on the channel's refreshes, at most once an hour. Once YouTube has the finished recording, it's added as a normal episode with its real length, dated when the stream went out. YouTube can need a few hours to prepare the recording of a long stream.

If the recording still isn't there a week after the stream was last seen live, Pinepods stops asking about it.

## Channel settings

Open the channel and its settings:

| Setting | What it does |
|---|---|
| **Youtube Download Episode Limit (days)** | Only keep videos from the last this-many days. Older ones are removed, except ones you've played, saved, queued, downloaded, or added to a playlist or collection. `0` keeps every video the channel lists. |
| **Only add new videos that match** | Filters for new videos: **Shortest (minutes)**, **Longest (minutes)** and **Title contains**. Leave a field empty for no limit. For example, a minimum of 45 minutes keeps a channel's full episodes and skips its clips. Videos already added stay. |

Each subscriber has their own limit and filters.

## Downloading videos

The audio of every video is already kept on the server for playing. **Download** on a video, or **Download all** on the channel, lists it on the **Downloads** page and keeps it past the channel's **Youtube Download Episode Limit**. Deleting the download only takes it off that list: the audio stays, because other subscribers of the channel play the same copy.

## Keeping yt-dlp working (admins)

YouTube changes often break yt-dlp until a new yt-dlp comes out, so the copy inside Pinepods updates itself. **Settings → Downloads → YouTube (yt-dlp)** shows:

| Setting | |
|---|---|
| **Current version** and **Last update** | The yt-dlp Pinepods is using. |
| **Update channel** | **Nightly** gets YouTube fixes fastest, usually the same day. **Stable** (the default) waits for a stable yt-dlp release. |
| **Automatic updates** | On by default. Checks for a newer yt-dlp on startup and once a day. |
| **Update now** | Updates straight away. |

If YouTube videos stop downloading, try **Update now** first.

YouTube also makes yt-dlp run a JavaScript challenge before it hands out a video's audio; without one, downloads fail with `HTTP Error 403: Forbidden`. The Pinepods image includes QuickJS for this and turns it on in `/etc/yt-dlp.conf`, so there's nothing to install.

## When subscribing fails

If a channel can't be read, the error says why, using yt-dlp's own message. A message saying **YouTube is blocking requests from this server's IP address** means YouTube asked yt-dlp to sign in or prove it isn't a bot. That's YouTube refusing the server's connection, which is common behind a VPN or on a datacenter or VPS connection, even when yt-dlp works on another computer on a different route. Pinepods can't get around it. Try sending the server's traffic out a different way, for example by leaving it off the VPN.

If the subscription goes through but the channel's videos can't be loaded, a message in the [Activity panel](../tutorial-extras/SettingUpNotifications.md#the-activity-panel) says so, with the reason. The channel then tries again on its normal refreshes.

On later refreshes, a video yt-dlp can't read, such as a members-only video, is skipped and the rest of the channel updates as usual. If YouTube blocks the server instead, the refresh fails and the channel is listed under [Feed problems](feed-updates.md) with yt-dlp's message. Its new videos arrive on a later refresh, once YouTube lets the server through again.
