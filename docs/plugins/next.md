---
sidebar_label: What plays next
---

# What Plays Next

When an episode ends, or the user skips it, a plugin asks Pinepods what to play. The answer goes by the same rules as the apps and [cast devices](../Features/RemoteDevices.md), so your plugin doesn't need to know about playlists, podcasts that play on by themselves, or the order of the queue. It takes a [plugin token](./tokens.md) with the `queue` scope.

## Asking

```http
POST /api/plugin/v1/next
Authorization: Bearer ppl_...
Content-Type: application/json

{
  "episode_id": 4211,
  "is_youtube": false,
  "playlist_id": null,
  "skip": false,
  "anchor": null,
  "passed_over": []
}
```

Only `episode_id` is required:

| Field | |
|---|---|
| `episode_id`, `is_youtube` | The episode that ended or is being skipped, or the last answer if [that couldn't be played](#when-an-episode-cant-be-played). With `is_youtube`, a video's ID. |
| `playlist_id` | The playlist it's being played from, if any |
| `skip` | `true` when the user pressed next, `false` when the episode ended by itself. Default `false`. |
| `anchor` | The `anchor` of the last answer. It keeps the user's place in the queue. |
| `passed_over` | Only when an answer couldn't be played: the episode you first asked about, and any earlier answers that couldn't be played either. [See below](#when-an-episode-cant-be-played). At most 20. |

The answer is `null` when nothing follows. Otherwise:

```json
{
  "episode_id": 4198,
  "is_youtube": false,
  "playlist_id": null,
  "source": "queue",
  "anchor": { "episode_id": 4211, "is_youtube": false }
}
```

| Field | |
|---|---|
| `episode_id`, `is_youtube` | What to play now |
| `playlist_id` | Send it when you ask what follows this episode. It becomes `null` once the playlist has run out. |
| `source` | Why it's next: `playlist`, `podcast` or `queue` |
| `anchor` | Send it when you ask what follows this episode, as it is. It can be `null`. |

**Always replace your `playlist_id` and `anchor` with the ones in the answer**, also when they're `null`. When the user picks an episode themselves, start over: their `playlist_id` if they picked it in a playlist, and no `anchor`.

## How it's decided

The first of these that has something:

1. **The playlist**, if you sent one: the episode after this one, in the order the apps show. If this one is no longer in it, as a finished one often isn't, the first that is.
2. **The podcast**, if the user has it set to play the next episode: the next newer one they haven't finished. YouTube channels don't do this.
3. **The queue.** After an episode that ended, its first episode, or the one after the `anchor`. After a skip, the one after the skipped episode, and around to the top at the end. Finished episodes in the queue are passed over.

If the user turned off playing on from the queue, an episode that ends isn't followed by the queue. A skip still is.

## Asking changes nothing

You can ask as often as you need (up to 60 times a minute), also ahead of time to prepare the next episode. Ask again when the episode really ends, as the queue may have changed.

The queue changes when you **report the episode as finished** with [`progress`](./playback.md#saving-progress): that takes it out of the queue, like in the apps. Do it before you ask for the next one.

A skipped episode stays in the queue where it was. The apps move it to the end instead; with the `anchor` your plugin plays the same episodes in the same order without that, and the user's queue stays as they left it.

## The loop a player runs

1. **Play.** Ask for [playback](./playback.md), start at `resume`, and report the start with `"started": true`. Add `"from_next": true` when the episode came from this endpoint: otherwise it moves to the top of the user's queue, and the next skip can play an earlier episode again.
2. **Report progress** every 15 seconds or so, and on pause, seek and stop.
3. **Mark it finished** when it has played to the end or to `end_skip`, or [a skip took it there](./playback.md#where-to-start-and-what-to-skip): a report with `"finished": true`. When the user skips instead, report the position as it is, without `finished`.
4. **Ask what's next.** Go to 1 with the answer, or stop when it's `null`.

```python
def play_from(episode, playlist_id=None):
    anchor = None
    while episode:
        ended = play(episode)              # reports progress; False if the user pressed next
        report(episode, finished=ended)

        current, passed_over = episode, []
        while True:
            answer = post("/api/plugin/v1/next", {
                **current,
                "playlist_id": playlist_id,
                "skip": not ended,
                "anchor": anchor,
                "passed_over": passed_over,
            })
            if answer is None:
                return
            playlist_id, anchor = answer["playlist_id"], answer["anchor"]
            episode = {k: answer[k] for k in ("episode_id", "is_youtube")}
            if can_play(episode):          # asks for playback
                break
            passed_over.append(current)
            current = episode
            if len(passed_over) >= 5:
                return
```

The user's sleep timer is up to your plugin: when it says to stop after this episode, report it as finished and don't ask. A timer of 1 episode means the end of the one that's playing.

## When an episode can't be played

[Playback](./playback.md#errors) may refuse the answer, for example a video that isn't downloaded (`409`) or a post without audio (`422`). Ask again **from the episode that failed**, not from the one you first asked about. Send the `playlist_id` and `anchor` of its answer and the same `skip` as before. In `passed_over` goes everything you asked from until then: the one that ended or was skipped, and the answers that failed before this one.

Here `4211` ended, and the answer `4198` couldn't be played:

```json
{
  "episode_id": 4198,
  "playlist_id": null,
  "skip": false,
  "anchor": { "episode_id": 4211, "is_youtube": false },
  "passed_over": [{ "episode_id": 4211 }]
}
```

If the next answer, say `4205`, fails too, `episode_id` becomes `4205` and `passed_over` has both `4211` and `4198`.

Nothing in `passed_over` comes again, nor does `episode_id` itself, so this can't go around in circles. Give up after five, as cast devices do. Don't report an episode that couldn't be played as finished.

## Errors

| Status | |
|---|---|
| `400` | More than 20 episodes in `passed_over` |
| `401` | The token is missing, unknown or revoked |
| `403` | The token doesn't have the `queue` scope, or plugins are turned off |
| `404` | The user doesn't have `episode_id`, the playlist, or one of `passed_over`. It doesn't say which. If the playlist may have been deleted, ask again without it. |
| `429` | More than 60 questions in a minute |

An `anchor` that has left the queue isn't an error: the queue then starts at the top.
