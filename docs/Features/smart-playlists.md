# Smart Playlists

Smart playlists fill themselves from rules you set. Open them from **Playlists** in the sidebar (or the mobile apps' playlists screen), and click **New playlist** to make one. This page explains each option.

## Overview

A smart playlist is worked out from its rules each time you open it, so it always reflects what you've listened to and what's new. Playing from a playlist plays its episodes in order (see [What plays next](./Queue.md#what-plays-next)), and each playlist can also be published as an [RSS feed](../tutorial-extras/RSSFeeds.md).

![Creating a smart playlist in PinePods](/img/screenshots/playlistcreator.png)

## The playlists page

Each playlist gets a card showing:

- a mosaic of the covers of its next few episodes, with the playlist's icon;
- how many episodes it holds, how much listening time is left once your progress is taken off, how many podcasts they come from, and how many you've started;
- its rules in plain words, such as **Unplayed + In progress**, **Under 15 min**, **Last 7 days**, **3 chosen podcasts** or **Newest First**;
- **Up next**: the first three episodes, with the time left on each and a progress bar for ones you've started. Click one to play it; the rest of the playlist plays after it.

The round play button plays the playlist from its first unfinished episode. Click anywhere else on a card to open the full playlist. The bin icon (shown when you hover over a card) deletes it, and **Select** lets you delete several at once.

The totals respect **Max Episodes**, so a playlist capped at 20 counts only those 20. Since playlists can share episodes, the page doesn't add their times together.

## Basic Information

### Name (Required)
- **Purpose**: The display name for your playlist
- **Effect**: This is how your playlist will appear in the interface

### Description (Optional)
- **Purpose**: A brief description of what the playlist contains
- **Effect**: Provides context about the playlist's purpose
- **Display**: Shown in the playlist card and details view

### Icon
- **Purpose**: Visual representation of your playlist
- **Options**: Choose from the Phosphor icon set (music, broadcast, star, etc.)
- **Default**: `ph-playlist`
- **Effect**: Displayed alongside the playlist name

## Episode Filtering Options

### Filter by Podcasts (Optional)
- **Purpose**: Limit episodes to specific podcasts in your collection
- **Options**:
  - None selected = Include episodes from ALL podcasts, except those with [**Show in Feed**](./HidingEpisodes.md#leave-a-podcast-out-of-the-feed) turned off
  - Select specific podcasts = Only include episodes from those podcasts
- **Effect**: Acts as a primary filter - only episodes from selected podcasts will be considered for other criteria

### Labels (Optional)
- **Purpose**: Limit the playlist to episodes you've given certain [labels](./Inbox.md#labels)
- **Options**:
  - None selected = No label filter
  - Select labels = Only include episodes that have at least one of them
- **Effect**: Combines with every other filter, so "Listen" plus a 168-hour time filter gives "everything labeled Listen from the last 7 days"
- **Where**: The label chips in the create and edit forms (web), and when creating a playlist in the mobile apps. Make labels first under **Settings → Inbox & labels**.

### Episode State Filters

#### Include Unplayed
- **Default**: `true` (enabled)
- **Purpose**: Include episodes you haven't started listening to
- **Criteria**: Episodes with no listening history OR listen duration = 0
- **Effect**: Adds fresh, new episodes to your playlist

#### Include Partially Played
- **Default**: `true` (enabled)
- **Purpose**: Include episodes you've started but not finished
- **Criteria**: Episodes with listen duration > 0 AND not marked as completed
- **Effect**: Brings back episodes you're in the middle of
- **Note**: Required for Play Progress Range filters to work

#### Include Played
- **Default**: `false` (disabled)
- **Purpose**: Include episodes you've already completed
- **Criteria**: Episodes marked as completed
- **Effect**: Can create "favorites" or "replay" type playlists

## Duration Filters

### Duration Range (Minutes)
- **Min Duration**: Only include episodes longer than X minutes
- **Max Duration**: Only include episodes shorter than X minutes
- **Effect**:
  - Setting Min=30 excludes short clips and trailers
  - Setting Max=60 excludes very long episodes
  - Use both to target specific episode lengths (e.g., 20-45 minutes for commute listening)

### Play Progress Range (%)
- **Only Active When**: "Include Partially Played" is enabled
- **Min %**: Only include episodes you've listened to at least X% of
- **Max %**: Only include episodes you've listened to no more than X% of
- **Examples**:
  - Min=5%, Max=95% = Episodes you've started but not finished
  - Min=75% = Episodes you're almost done with ("Almost Done" playlist)
  - Max=25% = Episodes you've barely started

## Time-Based Filtering

### Time Filter (Hours)
- **Purpose**: Only include episodes published within the last X hours
- **Effect**: Creates "Fresh Releases" type playlists
- **Examples**:
  - 24 hours = Today's episodes only
  - 168 hours (7 days) = This week's episodes
  - Leave empty = No time restriction

## Sorting and Organization

### Sort Order
Determines the order episodes appear in your playlist:

#### By Date
- **Newest First** (`date_desc`): Latest episodes at the top
- **Oldest First** (`date_asc`): Earliest episodes at the top

#### By Duration
- **Longest First** (`duration_desc`): Longest episodes at the top
- **Shortest First** (`duration_asc`): Shortest episodes at the top

### Podcasts
How episodes of different podcasts are arranged. **Sort Order** then applies within each podcast or priority.

| Choice | What it does |
|---|---|
| **Mixed together** | Only the sort order counts. This is the default. |
| **Group by podcast** | All episodes of one podcast, then all of the next. |
| **Take turns** | One episode of each podcast in turn. |
| **Highest priority first** | Podcasts with a higher [priority](./Queue.md#podcast-priority) first. Podcasts with the same priority are mixed together. |

With **Take turns** and **Oldest First**, a playlist holding two episodes of podcast A, three of B and one of C plays A1, B1, C1, A2, B2, B3. A podcast that runs out drops from the rotation.

- The order doesn't change while you're listening. When you finish an episode it leaves the playlist and its podcast's next turn comes after the others, so the rotation carries on where you left it.
- **Max Episodes** counts after the turns are worked out, so a short playlist still gets episodes from as many podcasts as it can.
- The playlist's [RSS feed](../tutorial-extras/RSSFeeds.md) lists the first 500 episodes in the same order. It's updated when playlists are refreshed.

You can set this when creating a playlist, and change it on the web by editing the playlist.

### Max Episodes
- **Purpose**: Limits the total number of episodes in the playlist
- **Behavior**: After applying ALL other filters and sorting, only the first X episodes are included
- **Examples**:
  - Sort by "Longest First" + Max Episodes = 50 → Gets the 50 longest episodes that match your criteria
  - Sort by "Newest First" + Max Episodes = 100 → Gets the 100 most recent episodes that match your criteria
- **Important**: This is applied AFTER sorting, so you get the "best" X episodes according to your sort criteria

## How Filtering Works (Order of Operations)

[Hidden episodes](./HidingEpisodes.md#hide-an-episode) are never in a smart playlist.

1. **Podcast Filter**: Start with episodes from selected podcasts (or all if none selected)
2. **Time Filter**: Remove episodes outside the time window (if specified)
3. **Duration Filter**: Remove episodes outside duration range (if specified)
4. **Episode State Filter**: Include only episodes matching your play state criteria
5. **Play Progress Filter**: Further filter partially played episodes by progress percentage
6. **Sorting**: Order the remaining episodes according to sort criteria
7. **Podcasts**: Group the podcasts, take turns between them or put high priorities first, keeping the sort order within each
8. **Max Episodes**: Take only the first X episodes of the result

## Example Playlist Scenarios

### "Commute Ready" Playlist
- **Duration**: 20-45 minutes
- **Include**: Unplayed + Partially Played (5-90%)
- **Sort**: Newest First
- **Max Episodes**: 20
- **Result**: Recent episodes of good commute length, excluding barely-started and almost-finished episodes

### "Catch Up on Long Episodes" Playlist
- **Duration**: 60+ minutes
- **Include**: Unplayed only
- **Sort**: Oldest First
- **Podcasts**: Take turns
- **Max Episodes**: 15
- **Result**: Oldest unplayed long-form episodes, distributed across podcasts

### "Almost Done" Playlist
- **Include**: Partially Played only
- **Play Progress**: 75-95%
- **Sort**: Longest First
- **Max Episodes**: 10
- **Result**: Episodes you're nearly finished with, prioritizing longer content

### "Fresh Discoveries" Playlist
- **Time Filter**: 168 hours (1 week)
- **Include**: Unplayed only
- **Duration**: 15-60 minutes
- **Sort**: Newest First
- **Podcasts**: Take turns
- **Max Episodes**: 50
- **Result**: This week's new episodes of reasonable length, with variety across podcasts

## Tips for Effective Playlists

1. **Start Simple**: Begin with basic filters and add complexity as needed
2. **Use Max Episodes**: Prevents overwhelming playlists and improves performance. It will select the most relevant episodes to what you select first. For example, if you set filtering to longest first, it will pick the longest ones first for the playlist.
3. **Take turns**: Keeps one very active podcast from filling the playlist
4. **Combine State Filters**: Mix unplayed and partially played for variety
5. **Time + Duration**: Combine for targeted content (e.g., "This week's short episodes")
6. **Progress Ranges**: Fine-tune partially played content to match your preferences

## System Playlists

Every user starts with these built-in playlists. They're marked **(System)** and can't be deleted.

| Playlist | Rules |
|---|---|
| **Quick Listens** | Episodes under 15 minutes, shortest first. |
| **Longform** | Episodes over an hour, longest first. |
| **Currently Listening** | Episodes you've started but not finished, newest first. |
| **Fresh Releases** | Unplayed episodes from the last 24 hours, newest first. |
| **Weekend Marathon** | Episodes over 30 minutes, longest first, grouped by podcast. |
| **Commuter Mix** | Episodes between 15 and 45 minutes, newest first. |

Accounts that already existed when playlists were added to Pinepods also have **Almost Done**: episodes you've listened to at least 75% of.

![The Commuter Mix smart playlist populated with episodes](/img/screenshots/playlistpage.png)
