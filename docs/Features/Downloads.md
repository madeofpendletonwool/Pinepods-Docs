# Downloads

Pinepods has two kinds of downloads:

- **Server downloads** are saved on your Pinepods server. Every app plays them from there, and they keep working if the podcast later removes the episode.
- **Device downloads** are saved on your phone (mobile apps) or computer (desktop app) for listening offline.

![The Downloads page](/img/screenshots/downloads.webp)

Episodes that are HLS streams (their address ends in `.m3u8`) can be played but not downloaded. See [Streams](./Streams.md).

## Server downloads

Download an episode with **Download Episode** in its menu. To download a whole podcast, use the download-all button on the podcast's page. To download every new episode as it arrives, see [Auto-Download](./AutoDownload.md).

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

### If a downloaded file is missing

If an episode is listed as downloaded but its file is gone, Pinepods plays the episode from the podcast's host instead. This usually means the downloads folder isn't mounted, so its files were lost when the container was recreated. The server log then says `Downloaded file ... is missing. Is the downloads folder mounted?`.

The episode stays listed as downloaded, because the files come back if you mount the right folder again. If they're really gone, delete the download and download the episode again. YouTube videos and [local podcasts](./LocalPodcasts.md) have no other source, so those need their file.

### Cleaning up server downloads

| Setting | Where | What it does |
|---|---|---|
| **Auto-Delete Downloads After** | **Settings → Playback → Auto-Delete Downloads**, and per podcast | Deletes server downloads older than this many days. `0` turns it off. Checked every 6 hours. |
| **Delete downloads when finished** | Same places | Deletes an episode's server download about an hour after you finish it. Downloading it again after finishing keeps it. |
| **Keep Latest Downloads** | Same places | Keeps only this many of each podcast's newest auto-downloaded episodes. `0` keeps all. |

The value in Settings is your default; a podcast's own setting overrides it, and **Reset** goes back to the default. In the mobile apps the defaults are under **Settings → Server Downloads**, and a podcast's own values are in its **Server downloads** settings.

The three work independently: an episode is removed as soon as one of them says so.

#### Keep Latest Downloads

With **Keep Latest Downloads** at 5, the server keeps the five newest episodes that [Auto-Download](./AutoDownload.md) fetched for the podcast. When a sixth arrives, the oldest goes. The limit is also checked every hour, so lowering the number takes effect within the hour. If several episodes arrive together, only the ones that will be kept are downloaded.

It never removes:

- Episodes you downloaded yourself, with **Download Episode**, **Download all** or a selection. They don't count towards the number either. Choosing **Download Episode** on one that was auto-downloaded makes it yours to keep.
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
| **Enable Server Downloads** | Turns server downloads on or off for everyone, including auto-downloads. |
| **Save podcast cover as folder.jpg** | Writes the cover into each podcast's download folder, for players such as Emby, Jellyfin and AudioBookShelf. |
| **Save episode cover art sidecar** | Saves each episode's artwork as an image file next to the audio. |
| **Save episode metadata sidecar** | Saves episode details next to the audio, in the **Metadata sidecar format** you pick: **JSON**, **XML (RSS item)**, **FFMETADATA (ffmpeg)** or **Both JSON + XML**. **Write sidecars into a metadata/ subfolder** puts them in a subfolder instead. |

MP3 downloads always get ID3 tags: the episode title, the podcast as album and its author as artist, release date, description, feed URL and cover art, with the genre set to Podcast. Other formats, such as M4A, Ogg, FLAC and WebM, are saved exactly as the podcast publishes them, since an ID3 tag in front of them stops some players from opening the file.

## Device downloads (mobile)

Download an episode from its menu or the download button on its card. The **Downloads** screen lists what's on the device, also when the server can't be reached; server downloads appear once it can. Download activity shows progress while files come in.

Download activity lists device and server downloads, plus transcriptions queued on the server. A queued transcription has a **Cancel** button. Swipe a finished server task away to dismiss it, or tap the broom to clear every finished one. Clearing works the same as **Clear** in the web app's Activity panel, so cleared tasks are gone there too.

Settings for this live in the app's **Settings → Download Management**:

| Setting | What it does |
|---|---|
| **Auto-download on WiFi only** | Automatic downloads (auto-download, queue and mirror) only run on WiFi. |
| **Prefer server download source** | Download from the server's copy when there is one, otherwise from the podcast's feed. |
| **Auto-download queued episodes** | Keeps the next 0, 1, 2, 3, 5 or 10 episodes of your queue downloaded. |
| **Mirror server downloads** | Keeps this device in sync with the episodes downloaded on the server. |
| **Delete downloads when finished** | Removes a device download once you finish the episode. |
| **Delete downloads after** | Removes device downloads older than 1, 3, 7, 14, 30, 60 or 90 days, or **Never**. |

Each podcast's page also has **Device downloads** settings: **Auto-download to device** for new episodes, and its own **Delete when finished** and **Delete after**, which override the defaults above. The same page has the podcast's **Server downloads** settings.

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
