# The Queue and What Plays Next

The queue is your up-next list. It's saved on the server, so the web app, the desktop app and the mobile apps share one queue.

![The queue panel](/img/screenshots/queue.webp)

## Adding episodes

- **Queue Episode** in an episode's menu adds it to the end of the queue by default. To put it at the other end for one episode, hover **Queue Episode** (or tap the arrow beside it) and pick **Add to top of queue** or **Add to bottom of queue**. In the mobile apps, tap the arrow beside **Add to Queue**.
- **Top** means right after the episode that's playing, so it plays next. With nothing playing, it goes first.
- To change what **Queue Episode** does, set **Add to queue position** under **Settings → Playback → Playback Settings** (web) or **Settings → Playback** (mobile). The setting is saved on the server, so it applies to every app you use.
- **Playing an episode** moves it to the top of the queue (adding it if it wasn't there), so whatever is playing is always first.
- **Auto-add new episodes to queue** in a podcast's settings (the **⋯** menu on its page in the mobile apps) adds each new episode of that podcast to the end of the queue when a refresh finds it, or higher up if the podcast has a [priority](#podcast-priority). It's off for every podcast unless you turn it on.
- To have every podcast you subscribe to from now on start with it on, turn on **Queue new episodes of new subscriptions** under **Settings → Playback**. It's off by default. Only episodes that arrive after you subscribe are queued, not the back catalogue, and podcasts you already have keep their own setting.
- On a podcast's page, **Select** lets you tick several episodes and **Queue** them at once. They're added in order, at the end you chose in **Add to queue position**.

## Filtering what's added automatically

To keep reruns, "best of" episodes or trailers out of the queue, turn on **Auto-add new episodes to queue** for the podcast and fill in **Only auto-add episodes that match**. It appears under the switch in the podcast's settings on the web, and in the **⋯** menu on its page in the mobile apps.

- **Title doesn't contain:** one word or phrase per line. A new episode with any of them in its title isn't queued. Capitals don't matter, accents do, and a phrase also matches inside longer words. You can add up to 50 phrases of up to 100 characters.
- **Shortest** and **Longest:** limits in minutes. An episode exactly at a limit is queued, and so is one whose length isn't known. If a feed gives only a file size, Pinepods estimates the length from it, so the limits are approximate for those episodes.

Leave a field empty for no limit. The filter only affects what the server queues for you from then on: episodes it leaves out are still in your feed and on the podcast's page, you can queue them yourself, and nothing already queued is removed. It doesn't apply to YouTube channels, whose videos aren't queued automatically.

## Podcast priority

Give a podcast a **Priority in the queue** to decide where its automatically queued episodes go. It's in the podcast's settings on the web and in the **⋯** menu on its page in the mobile apps, next to **Auto-add new episodes to queue**. The levels are **Highest**, **High**, **Normal**, **Low** and **Lowest**, and every podcast starts at **Normal**.

- A new episode goes above episodes of podcasts with a lower priority, and below those with the same or a higher one. Give your daily news **High** and it goes ahead of everything at **Normal**.
- It never goes above the episode that's playing, or above a started episode at the front of the queue.
- Nothing already in the queue is rearranged. If you've dragged episodes out of priority order, the new one goes where it fits best around them.
- With every podcast at the same priority, new episodes go to the end of the queue.
- Priority only places episodes the server queues for you. Ones you queue yourself go where **Add to queue position** puts them.
- Changing a priority doesn't move episodes already queued. To rearrange them, sort the queue by **Podcast priority: highest first**.

Priorities can also order a [smart playlist](./smart-playlists.md#podcasts).

## Managing the queue

The **Queue** button in the player opens the queue panel next to whatever page you're on. It shows **Now Playing** and the episodes after it. Drag episodes to reorder them.

The queue also has a page of its own, with the full episode cards. To keep it in reach, turn on **Queue** in the sidebar ([Navigation](../tutorial-basics/display-settings.md#navigation)), or make it one of the tabs in the mobile apps ([Choose your tabs](../Mobile/SettingUpMobileApp.md#choose-your-tabs)). **Clear queue** takes everything out.

**Manage queue**, in the panel and on the **Queue** page, opens a larger view:

- Pick an order under **Sort** (see [Shuffle and sort](#shuffle-and-sort)), check the **Preview of new order**, and click **Apply new order**. This rewrites the queue order and can't be undone.
- Search the queue, tick episodes, and **Remove selected**.

In the mobile apps, tap the shuffle button above the queue and pick an order. It's applied right away, and **Undo** puts the old order back.

### Shuffle and sort

| Order | What it does |
|---|---|
| **Shuffle** | Puts the queue in a random order. |
| **Smart shuffle** | Spreads each podcast's episodes evenly over the queue, so one podcast doesn't fill the next few hours. Each podcast's own episodes stay oldest first. |
| **Newest first**, **Oldest first** | By publication date. |
| **Shortest first**, **Longest first** | By the full length of the episode. |
| **Podcast priority: highest first** | By [podcast priority](#podcast-priority). Episodes with the same priority keep their current order. It's called **Highest podcast priority first** in the mobile apps. |
| **Group by podcast** | Keeps each podcast's episodes together. On the web it's a switch you can combine with any order except **Smart shuffle**. |

- The episode that's playing keeps its place, including one playing on another of your devices.
- An order is applied once. Episodes you add afterwards go where **Add to queue position** puts them, and you can still drag episodes around.
- The server does the sorting, so every app gets the same result. YouTube videos are sorted along with podcast episodes.

### Time left

The queue shows how much listening is left in it. Episodes you've started count only what's left, and finished ones don't count. The time is for normal speed: it isn't adjusted for your playback speed, which can differ per podcast.

Finishing an episode, or marking it complete, removes it from the queue.

## What plays next

When an episode ends, Pinepods picks the next one in this order:

1. **Playing from a playlist:** the next episode in that [playlist](./smart-playlists.md).
2. **Auto-play next episode** is on for the podcast: the next newer episode of the same podcast you haven't finished. Use this for shows meant to be heard in order, like audio dramas or courses. It's off by default and set per podcast in the podcast's settings, and switching it on while an episode of that podcast is playing applies to that episode too. The next episode isn't added to your queue. After the newest episode there's nothing newer, so the queue takes over.
3. Otherwise: the next unfinished episode in your queue, continuing from where you left it if you had already started it. To turn this off, switch off **Play the queue automatically** under **Settings → Playback → Playback Settings** (web and desktop) or **Settings → Playback** (mobile). Playback then stops at the end of the episode, while playlists and **Auto-play next episode** still carry on. The setting is saved on the server and applies to every app you use, including Android Auto and CarPlay. If you turned it off in a mobile app before the server kept it, the app moves your choice to your account.

If none of these finds anything, playback stops.

### Skipping to the next episode

**Next episode** in the web player plays the next unfinished episode in the queue. The one you skipped moves to the end of the queue with its progress kept, so pressing the button again carries on through the queue, and the skipped episode comes round again after the rest.

The skip buttons on a lock screen, headset or car display jump within the episode instead.

To control playback on another of your devices, see [Playing on other devices](./RemoteDevices.md).
