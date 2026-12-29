# YouTube Channels

You can subscribe to YouTube channels and listen to them like podcasts. Pinepods downloads each new video's audio with [yt-dlp](https://github.com/yt-dlp/yt-dlp), so videos play in the normal audio player and work offline.

## Subscribing

- **Search:** pick **YouTube** as the search source, search for a channel, and open it. Click **Subscribe** on the channel page. The mobile apps' search has the same YouTube option.
- **By URL:** paste the channel into any custom feed box: **Settings → Add Custom Feed** or the **Custom Feed** form on the **Podcasts** page. Channel links (`https://www.youtube.com/@channelname`, `/channel/UC…`, `/c/…`, `/user/…`), a bare `@channelname`, or the `UC…` channel ID all work, and links copied from the YouTube app or with `?si=` on the end are fine. A link to a single video isn't a channel and won't add.

The channel's videos from the last 30 days are added in the background, so they take a moment to appear. After that, new videos are picked up as the channel refreshes; see [Feed updates](./feed-updates.md#youtube-channels) for how often and how.

## Live streams and premieres

A stream that is still running, or a premiere that hasn't aired, isn't added yet: there's nothing to play and no length to show. Pinepods remembers it and asks YouTube about it on the channel's refreshes, at most once an hour. Once YouTube has the finished recording, it's added as a normal episode with its real length, dated when the stream went out. The channel's filters, **Leave out Shorts** included, apply to it then. YouTube can need a few hours to prepare the recording of a long stream.

If the recording still isn't there a week after the stream was last seen live, Pinepods stops asking about it.

## Channel settings

Open the channel and its settings:

| Setting | What it does |
|---|---|
| **Youtube Download Episode Limit (days)** | Only keep videos from the last this-many days. Older ones are removed, except ones you've played, saved, queued, downloaded, added to a playlist or collection, or written [notes](./ListeningNotes.md) on. `0` keeps every video the channel lists. |
| **Only add new videos that match** | Filters for new videos: **Shortest (minutes)**, **Longest (minutes)** and **Title contains**. Leave a field empty for no limit. For example, a minimum of 45 minutes keeps a channel's full episodes and skips its clips. Videos already added stay. |
| **Leave out Shorts** | Off by default. New Shorts aren't added, and their audio isn't downloaded. Shorts already added are removed too, except ones you've played, saved, queued, downloaded, labelled, written a [note](./ListeningNotes.md) on, or added to a playlist or collection. |

In the mobile apps these are under the channel's **⋯** menu, **Video settings**.

Pinepods goes by YouTube's own list of a channel's videos to tell Shorts apart, so it doesn't matter how long a video is. Shorts added before you updated to a version with this option are recognised while they're among the channel's 15 newest videos. Older ones stay until your limit in days removes them.

Each subscriber has their own limit and filters.

## Skipping sponsors (SponsorBlock)

[SponsorBlock](https://sponsor.ajay.app) is a community database of the sponsor reads, intros and other parts of YouTube videos people like to skip. Pinepods can use it so the web, desktop and mobile players jump over those parts. The audio itself isn't cut, so times and your listening position stay the same as on YouTube.

It's off by default, and each user chooses for themselves. Turn on **Settings → Playback → Skip segments in YouTube videos (SponsorBlock)** (on mobile, **Settings → Skip segments in YouTube videos**), then pick what to skip:

| Category | On at first | What it covers |
|---|---|---|
| **Sponsors** | Yes | Paid promotion and paid referrals |
| **Self-promotion** | Yes | The creator's own merchandise, memberships or projects, and unpaid shout-outs |
| **Reminders to subscribe** | Yes | Short reminders to like, subscribe or follow |
| **Intros and pauses** | No | Intro animations and intermissions |
| **Endcards and credits** | No | The end of the video once the content is over |
| **Previews and recaps** | No | Clips of what's coming up or what happened before |
| **Hooks and greetings** | No | Teasers, greetings and goodbyes |
| **Tangents and jokes** | No | Asides that aren't needed to follow the video. Skips a lot |
| **Non-music parts of music videos** | No | Parts of a music video without music |

The setting applies to all your channels. Changed categories count from the next time you start a video. Skipped time is counted with skipped ads in your [statistics](./Statistics.md).

**When segments show up.** People mark a video after it comes out, often hours later. Pinepods looks a new video up within about 10 minutes of adding it, then every hour for the first 6 hours, less often over the next days, and stops when the video is two weeks old. Older videos are looked up once. When you first turn it on, your videos are worked through newest first, about 300 an hour. If SponsorBlock can't be reached, Pinepods waits longer and longer between attempts, up to 6 hours. Segments sent in for a version of the video with a different length are ignored, because their times would be wrong.

**What is sent.** Only your server talks to SponsorBlock, and only about videos from channels of users who turned this on. It sends the first 4 characters of a hash of the video's ID, which many videos share, and picks out the right video from the answer itself. It never sends the video's ID, anything about you, or which categories you picked, and lookups run on a schedule, not when you press play.

**With AI ad detection.** Pinepods can also [find ads in videos with AI](../AI/AdDetection.md#youtube-videos), for example in ones nobody has marked yet. Both can be on at once.

**For admins.** Set `SPONSORBLOCK_ENABLED=false` to turn it off for everyone, or `SPONSORBLOCK_API_URL` to use a SponsorBlock mirror. See [Environment variables](../tutorial-basics/environment-variables.md#core-application-settings).

## Downloading videos

The audio of every video is already kept on the server for playing. **Download to server** on a video, or the download-all button on the channel, lists it on the **Downloads** page and keeps it past the channel's **Youtube Download Episode Limit**. Deleting the download only takes it off that list: the audio stays, because other subscribers of the channel play the same copy.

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
