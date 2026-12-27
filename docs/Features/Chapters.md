# Chapters

Pinepods supports Chapters as defined by the PodcastIndex Namespace. You won't need to do anything special to take advantage of this really helpful feature. Any podcast episode that you play through podcast will automatically pick up the chapters in the player as seen below:

![Chapters Button](/img/chapters.png)

Clicking the button will show you all the episode chapters. You can click them to skip ahead to a chapter in the episode from there

![Chapters Display](/img/chapter-show.png)

## On the episode page

When an episode has chapters, its page on the web has a **Chapters** tab, on computers and phones alike. Click a chapter to play from there, even if the episode isn't playing yet. The chapter being played is highlighted.

## Where chapters come from

Pinepods looks in these places, in this order:

| Source | Where it is |
| --- | --- |
| [Podcasting 2.0 chapters](https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/tags/chapters.md) (`podcast:chapters`) | A link in the feed to a chapters file, fetched when you open the episode. |
| [Podlove Simple Chapters](https://podlove.org/simple-chapters/) (`psc:chapters`) | Written in the feed itself, with a time and title each, and optionally a link and an image. |
| Chapters in the audio file | Written into the file by the publisher. Read when the server downloads or transcribes the episode, and only used if the feed has none. |
| [Made with AI](#make-chapters-with-ai) | Made on your server from the transcript, for episodes with none of the above. |

If an episode has both, the Podcasting 2.0 file is used. The Podlove chapters are shown when that file is missing, empty or can't be fetched.

Up to 1,000 Podlove chapters are kept per episode. Ones without a title or a readable start time are left out.

After upgrading to a version with Podlove support, every feed is read in full once at its next refresh, so episodes you already have get their chapters. There's no need to add the podcast again. Episodes the feed no longer lists can't get them.

## Make chapters with AI

Most podcasts don't publish chapters. If your server has a [language model](../AI/Setup.md) set up, Pinepods can make them from an episode's transcript.

Open an episode that has a [transcript](../AI/Transcription.md) and no chapters, and choose **Make chapters**, on web or mobile. In a phone's browser it's in the **Chapters** tab. When they're ready they show on the episode page and in the player. **Make them again** replaces them, for example after switching to a better model.

- The model picks the line where a subject starts. The time always comes from the transcript, so the transcript needs times.
- An episode gets at most one chapter for every three minutes, and never more than 20.
- Chapters are made once and shared with everyone who follows the podcast. Ones made from a transcript **you uploaded** are only for you.
- When an episode gets a new transcript, its old chapters are no longer shown. Make them again from the new one.
- They're only for podcast episodes, not YouTube videos.
- With a remote model, the transcript is sent to that service. See [Privacy](../AI/AskYourLibrary.md#privacy).

Podcasts can put different ads in every download, so the times can be off by the length of an ad if your copy isn't the one that was transcribed. The web page says so when your server download is a different copy.

An admin can have this done for every newly transcribed episode with [Make chapters automatically](../AI/Setup.md#automatic-for-every-podcast). It's off by default.

## In your own RSS feeds

The [RSS feeds Pinepods makes](../tutorial-extras/RSSFeeds.md) link to an episode's chapters, whichever of these places they come from, so other apps can show them too.
