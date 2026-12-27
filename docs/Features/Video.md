# Video Podcasts

Some podcasts publish video instead of audio. Pinepods marks an episode as video when its feed gives a `video/…` enclosure; nothing needs setting up.

![A video episode in the full-screen player](/img/screenshots/video-player.webp)

- **Web and desktop:** open the full-screen player while a video episode plays and the video shows where the cover art would be. Progress, speed and "played" work as they do for audio.
- **iOS and Android apps:** open the player while a video episode plays and the video shows where the cover art would be. See [below](#on-your-phone).
- **Podcasts page:** video podcasts show a TV icon on their episode count.

Video episodes download like any other episode.

## On your phone

- **Full screen:** tap the video, then the corner button. The screen turns to fit the video. The controls hide after a few seconds; tap to bring them back. Use the corner button or the system's back gesture to leave.
- **Sound only when you're not watching:** when you leave the app, lock the phone or close the player, the sound carries on and the video is switched off to save battery. It is back when you return.
- **Everything else is the same player:** progress, the queue, speed, ad skipping, the sleep timer, the lock screen, CarPlay and Android Auto work as they do for audio.
- The app looks for a video in the file itself, so it doesn't matter how the feed describes the episode. If your phone can't play the video's format, you see the cover art and hear the sound.
- Picture in picture isn't supported.

This works with older servers too. The server keeps every download with a name ending in `.mp3`, video too; the apps handle that.

## Listening without the picture

On the web and desktop you can play a video episode as audio:

- **For one episode:** the camera button in the full-screen player turns the picture off and on. Playback goes on from the same place.
- **For a podcast:** turn on **Audio only for video episodes** in the podcast's [options](./PodcastOptions.md#podcast-options). It's per user, and shows up for podcasts with video episodes.

How much data this saves depends on where the episode comes from:

| Episode | What's sent to your browser |
|---|---|
| Downloaded to the server | Only the sound, usually a small part of the video's size. The server takes it out of the video with `ffmpeg` the first time, which can take a few seconds (longer when the sound isn't AAC and has to be converted), and keeps it in `downloads/.audio-only` for a week. |
| Streamed from the podcast's host | The whole video file. A video's sound can't be downloaded on its own from there, so this only hides the picture. Pair the option with [auto-download](./AutoDownload.md) to save data. |
| Downloaded to your computer (desktop app) | Nothing; the file is already there. |

[YouTube channels](./YouTube.md) are different: Pinepods downloads their audio only, so they play as audio everywhere.
