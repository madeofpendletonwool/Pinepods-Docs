# Listening Progress

Pinepods remembers where you are in every episode and how long you have listened. Every app signed in to your account (web, desktop, mobile) shares it: stop on one, pick up on another.

## Where an episode resumes

An episode starts from the place you most recently left it, on whichever device that was. That includes going backwards: if you rewind, scrub back or start an episode over, that is where the next device resumes too.

When two devices disagree, the one you used most recently wins. The server works that out from how long ago each device saw its position, not from the devices' clocks, so a phone or computer with the wrong time doesn't matter.

An episode left at its very end starts again from the beginning.

## When progress is saved

While an episode plays, its position is saved every 30 seconds. It is also saved straight away when you:

- pause, from the app or from anywhere else (headphones, the lock screen, a car, an incoming call),
- skip or seek,
- reach the end,
- switch to another episode,
- close the tab or the app.

Nothing is sent while playback is paused.

In the mobile apps this works the same with the screen off: after a pause the app keeps the phone awake for up to 20 seconds so the position reaches the server.

If the connection to the episode drops in the web or desktop app, the player tries to continue from the same place, a few times over about half a minute. If it can't, playback pauses; press play to try again.

If the server can't be reached, progress is kept on the device and sent when it can be. Listening done offline hours ago doesn't overwrite something you have done on another device since: it is recorded as of the time you listened. On mobile you can see what is waiting in the [action queue](../Mobile/OfflineQueue.md).

## Finished episodes

An episode is marked completed when it plays to the end, or within your **auto complete** time of the end if you set one. The web and desktop apps show it as completed in their lists straight away. You can also mark it by hand.

Playing a completed episode again keeps it marked completed while its position follows the replay, so you can stop and resume partway through. Mark it as not completed to reset it.

## Listening time

**Time Listened** and the listening figures on the [statistics page](Statistics.md) count time audio was actually playing. Paused time, skipping ahead and marking an episode as played add nothing, and rewinding takes nothing away.

Statistics from before this was introduced were estimated from episode positions and are kept as they were.

Each day's listening is also kept per hour (in your timezone) and per app (web, desktop, Android, iOS, or podcast sync), for the statistics page and the yearly recap. Apps tell the server which one they are with `client` on `POST /api/data/progress`; older apps are recorded without one. This record starts when your server is updated; listening from before then is only in the per-episode history.

The record also keeps the podcast, title and artwork each episode had when you played it, so your history still says what you listened to after you unsubscribe from a podcast or it is removed.

### Time saved

Pinepods' apps also report the time you save:

- **By speed**: playing at 1.5x for an hour covers 90 minutes of episode, saving 30. Playing slower than 1x counts against it.
- **By skipping silence and ads**: the stretches the player jumps over when [silence trimming](PodcastOptions.md#trim-silence) or ad skipping is on.

Apps send these as `speed_saved`, `silence_skipped` and `ads_skipped` (seconds) with each update on `POST /api/data/progress`. On Android, silence trimmed by the player's own audio effect, rather than skipped from detected ranges, isn't counted.

### Downloads, sessions and first plays

- Apps also say whether the audio was **played from a download** on the device (`downloaded: true` on an update) or streamed. The desktop and mobile apps do; the web app always streams.
- Listening is grouped into **sessions**: stretches with no gap longer than 10 minutes, across episodes and apps. Every source counts, sync and older apps included.
- Pinepods remembers when you **first played** each episode, and when it was released, so the statistics can show how soon after release you listen.

These start when your server is updated.

## Older apps

Apps released before this change (0.9.2 and earlier) keep working with a newer server:

- Their progress still moves forward as before, and a rewind on one is kept as long as no other device has saved a position in between.
- A paused old app no longer adds listening time or overwrites a newer position.
- An old app that comes back online with a position saved while it was offline can still move an episode forward past a rewind made elsewhere in the meantime. Updating the app fixes this.

Newer apps also work with an older server, using the earlier behaviour.

## Other podcast apps

With [Podcast Sync](../tutorial-extras/gpodder-sync.md) on, positions reach AntennaPod, gPodder and Nextcloud the same way, rewinds included. Listening done in those apps counts toward your listening time too: each play they report covers the stretch from where it started to where it stopped. When an app reports the same play again after each pause, only the part since the last report is added. A play that arrives after you've done something newer with the episode still counts as listening, even though its position doesn't replace yours.
