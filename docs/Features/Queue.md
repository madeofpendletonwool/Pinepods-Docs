# The Queue and What Plays Next

The queue is your up-next list. It's saved on the server, so the web app, the desktop app and the mobile apps share one queue.

![The PinePods queue side panel](/img/screenshots/queuepage.png)

## Adding episodes

- **Queue Episode** in an episode's menu adds it to the end of the queue by default. To put it at the other end for one episode, hover **Queue Episode** (or tap the arrow beside it) and pick **Add to top of queue** or **Add to bottom of queue**. In the mobile apps, tap the arrow beside **Add to Queue**.
- **Top** means right after the episode that's playing, so it plays next. With nothing playing, it goes first.
- To change what **Queue Episode** does, set **Add to queue position** under **Settings → Playback → Playback Settings** (web) or **Settings → Playback** (mobile). The setting is saved on the server, so it applies to every app you use.
- **Playing an episode** moves it to the top of the queue (adding it if it wasn't there), so whatever is playing is always first.
- **Auto-add new episodes to queue** in a podcast's settings (the **⋯** menu on its page in the mobile apps) adds each new episode of that podcast to the end of the queue when a refresh finds it. It's off for every podcast unless you turn it on.
- To have every podcast you subscribe to from now on start with it on, turn on **Queue new episodes of new subscriptions** under **Settings → Playback**. It's off by default. Only episodes that arrive after you subscribe are queued, not the back catalogue, and podcasts you already have keep their own setting.
- On a podcast's page, **Select** lets you tick several episodes and **Queue** them at once. They're added in order, at the end you chose in **Add to queue position**.

## Managing the queue

The **Queue** button in the player opens the queue panel next to whatever page you're on. It shows **Now Playing** and the episodes after it. Drag episodes to reorder them.

**Manage queue** opens a larger view:

- **Sort** by **Manual order**, **Date: newest first**, **Date: oldest first**, or **Group by podcast**, check the **Preview of new order**, and click **Apply new order**. This rewrites the queue order and can't be undone.
- Search the queue, tick episodes, and **Remove selected**.

Finishing an episode, or marking it complete, removes it from the queue.

## What plays next

When an episode ends, Pinepods picks the next one in this order:

1. **Playing from a playlist:** the next episode in that [playlist](./smart-playlists.md).
2. **Auto-play next episode** is on for the podcast: the next newer episode of the same podcast you haven't finished. Use this for shows meant to be heard in order, like audio dramas or courses. It's off by default and set per podcast in the podcast's settings, and switching it on while an episode of that podcast is playing applies to that episode too. The next episode isn't added to your queue. After the newest episode there's nothing newer, so the queue takes over.
3. Otherwise: the next unfinished episode in your queue, continuing from where you left it if you had already started it. In the mobile apps you can turn this off with **Settings → Playback → Play the queue automatically**; playback then stops at the end of the episode, while playlists and **Auto-play next episode** still carry on.

If none of these finds anything, playback stops.

To control playback on another of your devices, see [Playing on other devices](./RemoteDevices.md).
