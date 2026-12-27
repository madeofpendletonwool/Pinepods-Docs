---
sidebar_label: Playback and progress
---

# Playback and Progress

How a plugin plays an episode for its user: ask where the audio is, hand that address to a speaker, and report how far the user got. It takes a [plugin token](./tokens.md) with the `playback` scope, and `progress` for the reports.

## Playing an episode

```http
POST /api/plugin/v1/playback
Authorization: Bearer ppl_...
Content-Type: application/json

{ "episode_id": 4211, "is_youtube": false, "video": false, "via_server": false }
```

| Field | |
|---|---|
| `episode_id` | The episode's ID, or the video's with `is_youtube` |
| `is_youtube` | `true` for a video of a YouTube channel. Default `false`. |
| `video` | `true` if the player has a screen. Otherwise it gets just the sound of a downloaded video. Default `false`. |
| `via_server` | `true` to always get a link through the Pinepods server, for a player without internet access. Default `false`. |

The answer:

```json
{
  "url": null,
  "path": "/api/plugin/v1/media/3-17.mp3?token=5f0c...e1",
  "expires_at": 1798416000,
  "content_type": "audio/mpeg",
  "title": "Episode 42",
  "podcast": "My Show",
  "artwork": "https://example.com/cover.jpg",
  "duration": 3605.0,
  "resume": 812.0,
  "start_skip": 20.0,
  "end_skip": 60.0,
  "speed": 1.25,
  "skips": [
    { "start": 905.5, "end": 911.2, "ad": false },
    { "start": 1200.0, "end": 1265.0, "ad": true }
  ],
  "ads_from_length": 3611.4
}
```

### The address

Exactly one of `url` and `path` is set:

- **`url`** is the episode's own address on the internet, for an episode of a public feed. Give it to the speaker as it is. It may redirect, and the speaker needs internet access. If it has none, ask with `"via_server": true` and you always get a `path`.
- **`path`** is a link through the Pinepods server, for everything else: downloads, private feeds, local files and YouTube videos. Add it to the address your plugin uses for Pinepods, such as `http://192.168.1.10:8040`. Use an address the *speaker* can reach too.

Links answer `GET` and `HEAD` and support range requests, so a speaker can seek. They need no token or other header.

:::caution Treat a link as a secret
Anyone who has a link can play that episode until it expires. It opens nothing else. Don't log it or show it to people.
:::

A link:

- opens the one episode it was made for;
- lasts three times the episode's length, but at least 12 hours and at most 48. `expires_at` is the end, in unix seconds. Using a link doesn't extend it.
- stops working as soon as the token is revoked, the user is deleted or unsubscribes from the podcast, and while plugins are turned off. Revoking the token or turning plugins off also cuts off what's being sent at that moment;
- is cut off when the server stops, like everything else that's being sent;
- is lost when a Pinepods server without Valkey restarts.

All of these answer `404`. **When a link stops working, ask for playback again** and go on where the speaker was. Do the same after a long pause.

Asking has no other effect, so ask as often as you need to. A plugin can have 50 links at a time; the next one replaces the oldest. Ask when you're about to play (or one episode ahead), not for a whole list.

### Where to start, and what to skip

All times are seconds in the episode.

| Field | What to do |
|---|---|
| `resume` | Start here. It's where the user left off, or past the start they skip. |
| `start_skip` | What the user skips at the start of this podcast. Start here instead when playing from the beginning. |
| `end_skip` | Treat the episode as finished this long before its end. `0` for none. |
| `speed` | The user's speed for this podcast. Ignore it if your player can't change speed. |
| `skips` | Parts to jump over: silence, ads and SponsorBlock segments, by the user's settings. When playback gets to `start`, seek to `end`. If `end` is within a second of the episode's end, don't seek: it's finished. |
| `ads_from_length` | Set when ad times may not fit this copy, see below |
| `duration` | From the feed, and not always right. `0` when unknown. Prefer the player's own length. |
| `content_type` | The likely type; the server the audio comes from has the last word |
| `artwork` | An address, or a path to add to the Pinepods address when it starts with `/`. `null` for private feeds, whose addresses stay on the server. |

Many podcasts put in different ads for each download, which moves everything after them. When `ads_from_length` isn't `null`, the ads were found in a copy of that length, and the one being played may be another. Skip `"ad": true` parts only if the player's length is within 2 seconds of it, or 0.3% if that's more. The other skips always apply.

### Errors

```json
{ "error": "not_downloaded", "message": "YouTube videos have to be downloaded to the server first", "status_code": 409 }
```

| Status | `error` | |
|---|---|---|
| `404` | `not_found` | The user has no such episode |
| `409` | `not_downloaded` | A YouTube video that isn't downloaded to the server |
| `422` | `unplayable` | There's nothing to play: a post without audio, a missing local file, or a live stream (HLS) that would have to go through the server: one of a private feed, or any with `via_server` |
| `401` | | The token is missing, unknown or revoked |
| `403` | | The token doesn't have the `playback` scope, or plugins are turned off |

## Saving progress

Pinepods doesn't see what a speaker does with an address, so **your plugin has to report it**. Without this the user's place isn't saved, and episodes never count as finished.

```http
POST /api/plugin/v1/progress
Authorization: Bearer ppl_...
Content-Type: application/json

{
  "sent_at": 1798380005000,
  "client": "music_assistant",
  "updates": [
    {
      "episode_id": 4211,
      "is_youtube": false,
      "position": 930.5,
      "started": false,
      "at": 1798380004000,
      "listened": 15,
      "duration": 3611.4,
      "finished": false
    }
  ]
}
```

Only `episode_id` and `position` are required:

| Field | |
|---|---|
| `position` | Seconds into the episode |
| `at` | When it was there, by your clock, in unix milliseconds. Left out, it's now. |
| `sent_at` | Your clock when sending. Needed with `at`: only the difference is used, so your clock needn't be right. |
| `listened` | Seconds actually spent listening since your last report for this episode, for the user's statistics. Not the change in position. |
| `duration` | The player's length of the episode |
| `finished` | `true` once it has played to the end or to `end_skip`, or a skip took it there |
| `speed_saved` | Seconds the speed saved since the last report: `listened × (speed − 1)`. 20 seconds of listening at 1.5x save 10. Negative below 1x. |
| `silence_skipped`, `ads_skipped` | Seconds of the episode you jumped over since the last report: `end` minus where you were. `ads_skipped` for `"ad": true`, `silence_skipped` for the others. |
| `started` | `true` once, when the episode starts playing. [See below](#when-an-episode-starts). |
| `playlist_id` | With `started`: the playlist it was started from. One that was deleted in the meantime does no harm. |
| `from_next` | With `started`: `true` if it's an answer from [What plays next](./next.md), not something the user picked |
| `client` | What the statistics call it: `music_assistant` or `speaker`. Anything else counts as "other". |

The answer has the stored state of each episode:

```json
{
  "results": [
    { "episode_id": 4211, "is_youtube": false, "found": true, "applied": true, "position": 930, "completed": false, "updated_at": 1798380004 }
  ]
}
```

The newest observation wins, whichever device it's from. `applied: false` means the user has been further along (or back) somewhere else since; `position` is then that newer one.

- **Report** every 15 seconds or so while playing, and on pause, seek, stop and end.
- **When offline**, keep the reports with their `at` and send them later, up to 100 at once.
- An episode the user doesn't have comes back with `found: false`, and the others are saved. If that's all of them, the request answers `404`.
- **Near the end counts as finished.** Users can have Pinepods complete an episode a number of seconds before its end. A position in there, also one you jumped to, gets `completed: true` without `finished`.
- An empty list, or more than 100 updates, answers `400`.
- Reports are always for the token's own user.

### When an answer is lost

If the connection drops before you get the answer, you can't know whether the report was saved. `position`, `at`, `finished` and `started` are safe to send again. **`listened`, `speed_saved`, `silence_skipped` and `ads_skipped` are not**: they are added up, so a second time counts twice.

- **It surely never arrived**, such as when you couldn't connect at all: send it again as it was, or add its seconds to the next report.
- **It may have arrived**, such as after a timeout: send it again with those four at `0`, or go on with the next report, which only has the seconds since. The place is right either way, and at worst the statistics miss a few seconds.
- After an answer of `4xx` nothing was saved. After a `5xx`, part of it may have been.

### When an episode starts

Send `"started": true` with the first report after a speaker starts an episode:

```json
{ "updates": [{ "episode_id": 4211, "position": 812, "started": true }] }
```

It does what the apps and cast devices do at that moment:

1. **The play is counted** in the user's statistics.
2. **The episode goes to the top of the queue**, or is added there, so the queue goes on after it. The queue is left alone when you send a `playlist_id` (whether or not the playlist still exists) or `"from_next": true`, and when the podcast is set to play its next episode by itself.

Send `from_next` for every episode you got from [What plays next](./next.md). Its `anchor` already keeps the user's place in the queue, and moving episodes on top of that would play some of them again.

**It's safe to repeat a start**, after a lost answer or when a speaker reconnects: a plugin's starts of the same episode within 12 hours count as one play. (On a server without Valkey, a restart forgets this.) Don't send it when the user resumes after a pause.

A start you send more than 10 minutes late, going by `at` and `sent_at`, is counted but doesn't change the queue any more.
