# Downloads

Pinepods has two kinds of downloads:

- **Server downloads** are saved on your Pinepods server. Every app plays them from there, and they keep working if the podcast later removes the episode.
- **Phone downloads** are saved on your phone for listening offline. The desktop app does the same on your computer.

The apps use the same words and icons everywhere: **Download to server** has a cloud, **Download to phone** an arrow without one. In episode lists, a cloud with a check means it's on the server and a phone means it's on your phone. **Save** is something else: it puts an episode in your Saved list, with a bookmark, and downloads nothing.

![The Downloads page](/img/screenshots/downloads.webp)

Episodes that are HLS streams (their address ends in `.m3u8`) can be played but not downloaded. See [Streams](./Streams.md).

## Server downloads

Download an episode with **Download to server** in its menu. To download a whole podcast, use the download-all button (the cloud) on the podcast's page in the web app. It asks first, with the number of episodes and about how much space they need. A selection of more than ten episodes asks too. To download every new episode as it arrives, see [Auto-Download](./AutoDownload.md).

**Downloads** in the sidebar lists your server downloads. The top line shows how many episodes and podcasts you have downloaded and how much space they take.

- **Episodes** lists every download in one list, newest first. Sort it by release date, **Recently downloaded**, length or title.
- **Podcasts** shows one tile per podcast with its episode count and size. Click a tile to list only that podcast's episodes, or pick the podcast from the **All podcasts** menu. **All podcasts** goes back to everything.
- The search box matches episode titles and podcast names. Every word you type has to match, in any order, so `kerr law` finds *We now have Kerr's Law*.
- **Unplayed**, **In Progress** and **Completed** narrow the list. The counts and sizes follow the search and filter.
- **Select** turns on checkboxes. **Select all** selects every download that matches the current search, filter and podcast, then **Delete** removes them, for example every completed download at once.

Progress of running downloads shows in the [Activity panel](../tutorial-extras/SettingUpNotifications.md#the-activity-panel).

Files are written to `/opt/pinepods/downloads` inside the container. Mount it to wherever they should live on the host, and set `PUID`/`PGID` to your host user so the files are readable there:

```yaml
    volumes:
      - /home/user/pinepods/downloads:/opt/pinepods/downloads
```

### Cleaning up server downloads

| Setting | Where | What it does |
|---|---|---|
| **Auto-Delete Downloads After** | **Settings → Playback → Auto-Delete Downloads**, and per podcast | Deletes server downloads older than this many days. `0` turns it off. Checked every 6 hours. |
| **Delete downloads when finished** | Same places | Deletes an episode's server download about an hour after you finish it. Downloading it again after finishing keeps it. |
| **Keep Latest Downloads** | Same places | Keeps only this many of each podcast's newest auto-downloaded episodes. `0` keeps all. |

The value in Settings is your default; a podcast's own setting overrides it, and **Reset** goes back to the default. In the mobile apps the defaults are under **Settings → Server Downloads**, and a podcast's own values are in its **Server download settings**.

The three work independently: an episode is removed as soon as one of them says so.

#### Keep Latest Downloads

With **Keep Latest Downloads** at 5, the server keeps the five newest episodes that [Auto-Download](./AutoDownload.md) fetched for the podcast. When a sixth arrives, the oldest goes. The limit is also checked every hour, so lowering the number takes effect within the hour. If several episodes arrive together, only the ones that will be kept are downloaded.

It never removes:

- Episodes you downloaded yourself, with **Download to server**, download-all or a selection. They don't count towards the number either. Choosing **Download to server** on one that was auto-downloaded makes it yours to keep.
- Episodes downloaded because they joined your queue, to [find their ads](../AI/Transcription.md#only-episodes-in-your-queue). These don't count towards the number either.
- Episodes downloaded before you updated to the version with this setting, because the server didn't record how they were downloaded.
- Episodes you saved, queued or added to a collection, episodes you've started and not finished, and anything played within the last hour. They can go once that's no longer true.
- [Local podcasts](./LocalPodcasts.md) and YouTube videos.

A podcast that also has **Auto-add new episodes to queue** on therefore keeps every episode still waiting in the queue.

### Several users, one copy

When someone downloads an episode another user already has on the server, the server reuses that audio instead of fetching it again. Each user still has their own file name in the podcast's folder, but they are hard links to the same data, so it takes up space once. Deleting a download, by hand or through the settings above, only removes that user's file name. The space is freed when the last user's is gone.

- Audio is only shared between users whose subscriptions have the same feed URL and the same username and password. Private feeds with different logins are always downloaded separately.
- File systems without hard links (some network shares, FAT and exFAT) get a copy instead, which still avoids downloading again.
- Tools that add up file sizes may count a shared file more than once. `du` counts it once.
- Files that were already on the server aren't changed or merged.

### Server download settings (admins)

**Settings → Downloads → Download Settings**:

| Setting | What it does |
|---|---|
| **Enable Server Downloads** | Turns server downloads on or off for everyone, including auto-downloads. While it's off, the web and mobile apps hide **Download to server**. Existing downloads can still be played and deleted. |
| **Save podcast cover as folder.jpg** | Writes the cover into each podcast's download folder, for players such as Emby, Jellyfin and AudioBookShelf. |
| **Save episode cover art sidecar** | Saves each episode's artwork as an image file next to the audio. |
| **Save episode metadata sidecar** | Saves episode details next to the audio, in the **Metadata sidecar format** you pick: **JSON**, **XML (RSS item)**, **FFMETADATA (ffmpeg)** or **Both JSON + XML**. **Write sidecars into a metadata/ subfolder** puts them in a subfolder instead. |

MP3 downloads always get ID3 tags: the episode title, the podcast as album and its author as artist, release date, description, feed URL and cover art, with the genre set to Podcast. Other formats, such as M4A, Ogg, FLAC and WebM, are saved exactly as the podcast publishes them, since an ID3 tag in front of them stops some players from opening the file.

## Phone downloads

**Download to phone** is in an episode's menu and on its page. The **Downloads** screen lists what's on the phone, also when the server can't be reached; server downloads appear once it can.

### Downloading many episodes

Open a podcast, then its options, and tap **Download to phone**. You can also select episodes first and use **Download to phone** in the selection bar.

First choose which episodes:

| Choice | What it downloads |
|---|---|
| **Selected** | The episodes you ticked. Only there when you started from a selection. |
| **Latest** | The newest 5, 10, 25 or 50. This is where the page starts, at 10. |
| **Unplayed** | Everything you haven't finished. |
| **From a period** | Episodes released between two dates. |
| **Everything** | The whole podcast. |

Below that you see what it comes to before anything starts:

- The number of episodes and their size. Podcasts don't publish sizes, so the size is an estimate from the length. It gets better once you've downloaded a few episodes of the same podcast.
- Episodes that are left out because they're already on the phone or being downloaded.
- How much space is free, and how much is left afterwards, counting downloads that are still waiting. 1 GB is always kept free. If the episodes don't fit, you can download the newest ones that do.
- Whether you're on Wi-Fi. Without Wi-Fi the episodes wait, unless you turn on **Use mobile data for these**. That only covers the episodes you're adding. It's off every time, and **Auto-download on Wi-Fi only** stays as it is for everything else. A Wi-Fi network marked as metered on Android counts as mobile data.

From 50 episodes or 5 GB, the app asks once more, with the number and size in the question. After starting, **Undo** takes the whole batch back.

### Download activity

While several episodes are coming in, a small bar above the player shows how far along they are. Tap it, or the clock button on the **Downloads** screen, to open **Download activity**:

- **On this phone** shows the total progress, speed and time left, the episodes arriving now, and the ones still waiting, grouped by podcast. When nothing is moving, it says why: paused, waiting for Wi-Fi, no connection, not enough space, or a server that can't be reached.
- **Pause all** stops everything until you resume, also after restarting the app. What you add meanwhile waits too. **Cancel all** and the cross next to a podcast or episode drop what hasn't arrived. Episodes already on the phone stay.
- Episodes that couldn't be downloaded are listed with the reason. **Retry** tries one again, **Retry all** all of them.
- **On the server** lists server downloads and transcriptions. A queued transcription has a **Cancel** button. Swipe a finished task away to dismiss it, or tap the broom to clear every finished one. They're then gone from the web app's Activity panel too.

Good to know:

- Two episodes download at a time. The rest wait their turn.
- The queue is kept when the app is closed or the phone restarts. Waiting episodes carry on when you open the app again.
- In the background, the app hands the next ten episodes to the system, which also waits for Wi-Fi with them. For a longer list, open Pinepods now and then, especially on an iPhone, where the system decides how much it downloads in the background.
- Downloads stop by themselves before the phone is full, and carry on once there's room.
- If a podcast's host doesn't answer, its episodes wait and are tried again later. Other podcasts carry on.
- On Android one notification shows the progress of everything. Pinepods asks for permission the first time you download several episodes. Downloads work without it.

### Settings

These are in the app's **Settings → Download Management**:

| Setting | What it does |
|---|---|
| **Auto-download on Wi-Fi only** | Automatic downloads (auto-download, queue and mirror) wait for Wi-Fi. |
| **Prefer server download source** | Download from the server's copy when there is one, otherwise from the podcast's feed. |
| **Auto-download queued episodes** | Keeps the next 0, 1, 2, 3, 5 or 10 episodes of your queue downloaded. |
| **Mirror server downloads** | Keeps this phone in sync with the episodes downloaded on the server. |
| **Delete downloads when finished** | Removes a phone download about an hour after you finish the episode. Episodes that were already finished when you downloaded them stay. |
| **Delete downloads after** | Removes phone downloads older than 1, 3, 7, 14, 30, 60 or 90 days, or **Never**. The days count from when the episode arrived. |

Each podcast's options also have **Phone download settings**: **Auto-download to phone** for new episodes, and its own **Delete when finished** and **Delete after**, which override the defaults above. **Server download settings** are next to it.

If the phone has an SD card, the app can store downloads on it.

## Desktop app

In the desktop app, **Download to this computer** in an episode's menu saves it to your computer. While it downloads, the same menu item shows its progress; click it to cancel. Once downloaded, it reads **Delete from this computer**, and the episode shows a laptop icon in lists.

**Local Downloads** in the sidebar lists them, grouped by podcast, with search, **Completed** and **In Progress** filters, and **Select** for deleting several at once. Downloads still in progress show at the top with a **Cancel** button.

Episodes on your computer play from the file wherever you start them, without streaming, and work without a connection to the server:

- If the server can't be reached when the app starts, it opens **Local Downloads** instead of the sign-in page. **Sign in to your server** goes back once it's reachable again.
- The sign-in page has **Listen offline** whenever there are downloads on the computer.
- Listening progress made offline is kept and sent to the server when you're back online.

#### Automatic downloads

To keep a podcast's newest episodes on your computer, open the podcast, then its options (the gear button), and set **Download to this computer automatically** to how many to keep. The app downloads that many of the podcast's newest unplayed episodes, and once you've played one it removes it and downloads the next. Episodes you downloaded yourself are never removed this way. The check runs shortly after the app starts and every 15 minutes while it's running.

**Delete played downloads** under **Settings → Desktop app → Downloads on this computer** also removes episodes you downloaded yourself once they're marked as played.

Episodes are downloaded through your server when it has a copy (YouTube videos, [local media](./LocalPodcasts.md) and server downloads), otherwise from the podcast's feed. Up to two download at once; the rest wait their turn.

The files are kept in a `downloads` folder inside the app's data folder, shown at the bottom of **Local Downloads**:

| System | Data folder |
|---|---|
| Linux | `~/.local/share/pinepods` |
| macOS | `~/Library/Application Support/com.gooseberrydevelopment.pinepods` |
| Windows | `%APPDATA%\gooseberrydevelopment\pinepods\data` |

Set the `PINEPODS_DATA_DIR` environment variable to keep them somewhere else, for example on a USB stick for a portable setup.

Downloads made with Pinepods 0.7 are moved into the new layout the first time a newer version starts.
