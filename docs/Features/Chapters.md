# Chapters

Pinepods supports Chapters as defined by the PodcastIndex Namespace. You won't need to do anything special to take advantage of this really helpful feature. Any podcast episode that you play through podcast will automatically pick up the chapters in the player as seen below:

![Chapters Button](/img/chapters.png)

Clicking the button will show you all the episode chapters. You can click them to skip ahead to a chapter in the episode from there

![Chapters Display](/img/chapter-show.png)

## Where chapters come from

Pinepods reads chapters published in either of these ways, on web and mobile:

| Source | How the podcast publishes it |
| --- | --- |
| [Podcasting 2.0 chapters](https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/tags/chapters.md) (`podcast:chapters`) | A link in the feed to a chapters file, fetched when you open the episode. |
| [Podlove Simple Chapters](https://podlove.org/simple-chapters/) (`psc:chapters`) | Written in the feed itself, with a time and title each, and optionally a link and an image. |

If an episode has both, the Podcasting 2.0 file is used. The Podlove chapters are shown when that file is missing, empty or can't be fetched.

Up to 1,000 Podlove chapters are kept per episode. Ones without a title or a readable start time are left out.

After upgrading to a version with Podlove support, every feed is read in full once at its next refresh, so episodes you already have get their chapters. There's no need to add the podcast again. Episodes the feed no longer lists can't get them.
