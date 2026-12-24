# Video Podcasts

Some podcasts publish video instead of audio. Pinepods marks an episode as video when its feed gives a `video/…` enclosure; nothing needs setting up.

![PinePods video player](/img/screenshots/videoplayer.png)

- **Web and desktop:** open the full-screen player while a video episode plays and the video shows where the cover art would be. Progress, speed and "played" work as they do for audio.
- **Mobile:** the apps play the episode's sound only.
- **Podcasts page:** video podcasts show a TV icon on their episode count.

Video episodes download like any other episode.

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
