# Inbox and Episode Labels

The **Inbox** holds the new episodes you haven't dealt with yet. Go through it, decide what to do with each episode, and it empties as you go. The [Feed](../tutorial-basics/browsing-podcasts.md) doesn't change: it still shows everything from the last 30 days, whether you've acted on it or not.

Open it from **Inbox** in the sidebar on the web (the number beside it is how many episodes are waiting), or the **Inbox** tab in the mobile apps. If you've reordered the mobile tab bar before, the Inbox tab is added at the end; move it with **Settings → Reorganize Bottom Bar**.

![The Inbox, with label filters and buttons under each episode](/img/screenshots/inbox.webp)

## What's in the inbox

New episodes arrive by themselves, and you can [add any other episode](#adding-an-episode-yourself). An episode arrives by itself when all of these are true:

- It's from a podcast or YouTube channel you subscribe to, and that podcast's **Show in Inbox** option is on (it is by default).
- It was released within the inbox's time window: the last 30 days unless you change it (see [Settings](#settings)).
- You haven't played any of it, marked it played, queued it, saved it, downloaded it to the server, [hidden it](./HidingEpisodes.md#hide-an-episode), or removed it from the inbox.

So doing any of those things takes an episode out of the inbox, wherever you do it: from the inbox itself, the Feed, the podcast's page, another device or a synced app. Taking an episode back out of the queue (or unsaving it) without having played it puts it back.

Labels don't take an episode out of the inbox. They're for sorting it (see [Labels](#labels)).

## Adding an episode yourself

Any episode can go in the inbox: an old one, one from a podcast whose **Show in Inbox** is off, or one from a podcast you don't follow. YouTube videos work the same way.

- **Web:** **Add to Inbox** in an episode's **⋯** menu, on the episode's page, and in the bar that appears when you select several episodes on a podcast's page.
- **Mobile:** **Add to inbox** in an episode's long-press menu, in the **⋯** menu on the episode's page, and in the bar that appears when you select several episodes.
- **From a link:** **Inbox**, next to **Save** and **Queue**, when you [add an episode from a link](./ListenWithoutSubscribing.md#adding-one-episode-from-a-link).

For a podcast you don't follow, find it in search, open it and use an episode's menu. You don't get subscribed to it. If you later subscribe, the episode stays in the inbox; if you unsubscribe from a podcast, the episodes you added from it leave.

An episode you added sorts by when you added it, so it goes to the top. It stays however old it gets, until you deal with it like any other: play it, mark it played, queue it, save it, download it to the server, hide it or remove it. Only what you do after adding it counts, so an episode that was already saved, queued, downloaded or partly played can go in and stays.

Adding an episode you had removed from the inbox, hidden or marked played brings it back, and it's no longer hidden or played. Adding one that's already there because it's new moves it to the top and keeps it past the time window. Where an episode is in the inbox, the same menu has **Remove from Inbox** instead.

If you don't see the option in the mobile app, your server needs an update.

## Working through it

### Web

Each episode in the inbox has buttons under it:

| Button | What it does |
|---|---|
| **Play next** | Adds it to the queue right after what's playing. |
| **Queue** | Adds it to the end of the queue. |
| **Save** | Saves it. |
| **Played** | Marks it played. |
| **Labels** | Opens the label picker for it. |
| **Dismiss** | Takes it out of the inbox and nothing else. **Undo** at the top of the page brings it back. |

Playing an episode from the inbox takes it out the next time the inbox loads. The episode's **⋯** menu has the usual actions too, plus **Remove from Inbox**.

At the top of the page:

- **Newest first / Oldest first** changes the order. Oldest first is handy for catching up on a backlog.
- The filter chips show **All** episodes, only **Unlabeled** ones, or only those with one label. The podcast list narrows it to one podcast.
- **Label shown** opens the label picker for every episode that's showing, so you can label a whole filtered list at once.
- **Clear inbox** (or **Clear shown** while a filter is on) removes everything the inbox is showing, after asking you to confirm. **Undo** brings back the episodes that were loaded on the page.
- The gear opens the inbox settings.

### Mobile

- Swipe an episode **right** to add it to the queue, or **left** to take it out of the inbox. The message that appears has **Undo**.
- Long-press an episode for the episode menu: **Remove from inbox**, **Labels…**, save, download, queue (top or bottom) and mark played. Saving, downloading, queueing or marking it played also takes it out of the inbox.
- The filter chips work like on the web. The **⋯** menu at the top has **Refresh**, **Label shown**, **Clear inbox** and **Inbox settings**; the arrows switch between newest and oldest first.

## Keeping a podcast out of the inbox

Turn off **Show in Inbox** for a podcast and its episodes stop appearing in the inbox. They're still in the Feed and on the podcast's page. To keep a podcast out of the Feed, see [Leave a podcast out of the Feed](./HidingEpisodes.md#leave-a-podcast-out-of-the-feed); the two settings are separate.

- **Web:** on the podcast's page, open **Podcast settings** (the gear). See [Podcast Options](./PodcastOptions.md#podcast-options).
- **Mobile:** in the podcast's **⋯** menu.

A podcast set to [add new episodes to the queue](./PodcastOptions.md#podcast-options) automatically never shows in the inbox, since its new episodes are queued as they arrive.

## Labels

Labels are your own tags for episodes, like **Listen**, **Maybe**, **Later** or **Important**. Each has a name and a colour. They belong to your account, so they're the same on every device, and nobody else sees them.

- **Put a label on an episode:** choose **Labels…** in any episode's menu (web or mobile), or **Labels** on an inbox card. Tick the labels you want; untick to take one off. You can make a new label right there, and it goes straight onto the episode.
- **See them:** an episode's labels show as coloured chips on its card on every page. On the web, clicking the chips opens the picker.
- **Filter the inbox** by a label with the chips at the top, or show only **Unlabeled** episodes to find the ones you haven't sorted yet.
- **Build a playlist from them:** a [smart playlist](./smart-playlists.md#labels-optional) can be limited to episodes with certain labels, for example "everything labeled Listen from the last 7 days".

Manage your labels (rename, recolour, delete, see how many episodes each has) under **Settings → Inbox & labels** on the web, or **Settings → Inbox & labels** (under **Playback**) in the mobile apps. Deleting a label takes it off every episode, and smart playlists that filtered on it stop doing so.

Label names are unique per user, ignoring case, and up to 64 characters.

## Settings

**How far back the inbox goes** (default 30 days, up to 365): episodes released earlier than this don't show in the inbox, unless you add them yourself. Set it longer to work through a backlog, for example 90 days if you're three months behind. Find it under **Settings → Inbox & labels** on the web and in the mobile apps.

### The count on the app icon

Off by default. Turn it on with **Count on the app icon** in the same settings.

- **iPhone and iPad:** you're asked to allow badges for PinePods when you turn it on. The number is updated when you open the app, when you leave it, and shortly after something changes in the inbox while you use it. The app doesn't check in the background, so new episodes that arrive while it's closed count from the next time you open it. Turning it off or logging out clears it.
- **Web:** the setting is only there when you've installed PinePods as an app from your browser, and the browser can show a number on its icon. It's kept per browser and updated while the app is open.
- **Android:** not available. Android only shows a dot or number for an app that has a notification waiting.

## API

The inbox and labels have their own endpoints under `/api/data/inbox` and `/api/data/labels`, and act for the user whose API key makes the call. See the **inbox** section of the [API reference](/docs/API/reference/).
