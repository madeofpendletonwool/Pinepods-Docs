# Clips

Cut a great moment out of an episode and send it to anyone. A clip is a [highlight](./ListeningNotes.md) with a title: it's private until you create a link for it, or save it as audio or video.

Clips work for podcast episodes and YouTube videos that are on your server, and can be up to 10 minutes long. A live stream can't be clipped.

## Making a clip

- **While listening:** press the scissors in the player. The last 30 seconds are kept straight away and the episode plays on. An editor opens where you can choose 15, 30, 60 or 90 seconds instead; your choice is remembered.
- **From the transcript:** pick lines as you would for a [highlight](./ListeningNotes.md#highlighting-from-the-transcript), then choose **Make clip**.
- **From a highlight you already have:** use the scissors beside it on the web, or **Make clip** in its menu on mobile.

In the editor:

- Drag the two handles, use the **-** and **+** buttons, or on the web type a time.
- When there's a [transcript](./Transcript.md) with timestamps, its lines are shown. Press one to start or end the clip there. A new clip starts and ends with whole lines by itself.
- The play button plays only the clip. The episode pauses meanwhile and keeps its position.
- Without a title, the clip is named after the episode.

On mobile without a connection, the moment is kept as a highlight. Make it a clip once the server can be reached.

## Sharing a link

**Share clip** creates a link like `https://your-server/clip/<key>`. Whoever opens it gets a page with the artwork, the title, the podcast, the episode and a player for just the clip, without signing in. Chat apps show a preview with the artwork and title.

- A link works for 60 days unless you choose another time or **No end date**. You can have 200 working links.
- **Remove link** turns it off straight away. So does deleting the clip.
- Changes you make to the clip later show on the page too.
- Unsubscribing from the podcast doesn't end its clips' links. You can still remove them.
- On web, all your working links are under **Settings → Sharing → Shared Links**, where you can copy them, change when they expire or delete them.

The page never shows your name, the text of your notes, a transcript, or the address of the feed or its audio. The link to the full episode comes from the podcast's own website address for it, and is left out when the feed doesn't have one.

### Private and paid podcasts

When a podcast looks private, because its feed has a login or a personal address, asks not to be listed, or is made of [local files](./LocalPodcasts.md), you have to confirm that you want to share a clip of it. Check that you're allowed to. The page then has no link to the episode.

PinePods can't recognise every paid feed. Anyone with the link can listen to the clip, so think before sharing something you pay for.

## Saving as audio or video

In the same dialog, save the clip as:

- **Audio:** an MP3.
- **Video:** an MP4 for social media, **Square** or **Vertical**, with the artwork, title and a moving waveform. Clips can be up to 3 minutes long for this. If there's a transcript with timestamps, its words are shown as captions.

A transcript you [uploaded yourself](./Transcript.md) is only used for captions when you choose it.

Making a video takes the server a while, often longer than the clip itself on a small one. You can have one made at a time.

## Your clips

**Notes & clips** has a **Clips** tab where you play, edit, share, save and delete them. They're also listed with your other notes. In the Markdown and JSON [exports](./ListeningNotes.md#exporting) they appear with their titles, without their links.

## For server admins

- **Which audio is used:** the server's own [download](./Downloads.md) of the episode when there is one. Otherwise it fetches the episode from the podcast's host, where [ads can shift the audio](./ListeningNotes.md#a-highlight-as-audio). YouTube videos need a server download.
- **Disk space:** finished audio, artwork and videos are kept in `.clips` in the downloads folder for up to 7 days, and at most 2 GB in all. They're made again when needed and removed when the clip is deleted. You can leave the folder out of backups.
- **Limits:** one video is made at a time for the whole server, and each user can make 30 an hour. Audio for visitors is cut one clip at a time, and a visitor can make 240 requests a minute.
- **Reverse proxy:** if yours only passes on some addresses, include `/clip/`. Pass on the visitor's address (`X-Forwarded-For`), or all visitors share one limit. Set `HOSTNAME` to your server's public address, so that links and previews use it.
- **Demo mode:** clips can be made, but not shared or saved as files.
