# Devices

A plugin can add players to a user's device list: every speaker of a Music Assistant server, a hi-fi you control yourself, anything that can play a URL. They sit next to the user's phones and browsers under [Playing on Other Devices](../Features/RemoteDevices.md), and the web and mobile apps show and control them without any changes.

You hold one WebSocket open and register as many devices as you like on it. You tell the server what each is doing; the server passes on what the user asks of them.

## Connecting

```
GET /ws/api/plugin/connect
Authorization: Bearer ppl_...
Upgrade: websocket
```

The token needs the `devices` scope. The same connection carries [settings and actions](./interface.md#the-socket) for plugins with the `interface` scope, and opens with either. The token only works in the `Authorization` header: a token in the address, in an `Api-Key` header or anywhere else is refused, and so are normal API keys. The devices belong to the user who made the token; there's no way to name another one.

| Refused with | Because |
|---|---|
| `401` | The token is missing, wrong or revoked. |
| `403` | The token has neither the `devices` nor the `interface` scope, plugins are turned off, or this is a demo server. |

Use `wss://` whenever the server isn't on the same machine or a network you trust: the token is sent in the clear otherwise.

A plugin has **one** connection. When it connects again with the same token, the older connection is closed with code `4000`. To run two programs at once, make a token for each.

## Messages

Every message is one JSON object in a text frame, with a `type`. `device_id` is always **your own** ID for the device. Ignore types and fields you don't know, as more may be added.

### An example session

`>` is what the plugin sends, `<` what it gets.

```json
< {"type":"ready","protocol":1,"actions":["play","pause","stop","seek","skip_forward","skip_back","set_speed","play_episode","next","volume_set","volume_mute","sleep_timer"],"max_devices":100,"max_message_bytes":16384}

> {"type":"register","device_id":"kitchen","name":"Kitchen","device_type":"speaker","capabilities":["play","pause","stop","seek","play_episode","volume_set"]}
< {"type":"registered","device_id":"kitchen","relay_id":"plugin:12:kitchen","capabilities":["play","pause","stop","seek","play_episode","volume_set"]}

> {"type":"report","device_id":"kitchen","episode_id":0,"volume_level":35}
```

The kitchen is now in the user's device list, idle. They send an episode to it:

```json
< {"type":"command","cmd_id":"5f0c7d3e9b1a4c6d8e2f0a1b2c3d4e5f","device_id":"kitchen","action":"play_episode","args":{"episode_id":4711,"is_youtube":false,"position_sec":812}}

> {"type":"result","cmd_id":"5f0c7d3e9b1a4c6d8e2f0a1b2c3d4e5f","ok":true}
> {"type":"report","device_id":"kitchen","episode_id":4711,"position_sec":812,"duration_sec":3600,"playing":true,"speed":1.0,"volume_level":35}
> {"type":"report","device_id":"kitchen","episode_id":4711,"position_sec":817,"duration_sec":3600,"playing":true,"speed":1.0,"volume_level":35}
```

Then something the speaker can't do right now, and goodbye:

```json
< {"type":"command","cmd_id":"0a1b2c3d4e5f5f0c7d3e9b1a4c6d8e2f","device_id":"kitchen","action":"seek","args":{"position_sec":3000}}
> {"type":"result","cmd_id":"0a1b2c3d4e5f5f0c7d3e9b1a4c6d8e2f","ok":false,"reason":"offline"}

> {"type":"unregister","device_id":"kitchen"}
```

### `register`

Adds a device, or changes one you already registered. Changing it keeps what it's playing.

| Field | |
|---|---|
| `device_id` | Required. 1 to 100 visible ASCII characters, no spaces. Use the same ID every time. |
| `name` | Required. What the user sees, up to 100 characters. |
| `device_type` | `"speaker"` (the default) or `"tv"`. |
| `capabilities` | The [actions](#actions) this device can do. Others are dropped. The apps hide controls for what's missing, and the server refuses commands for it. |
| `controls` | [Controls of its own](#controls), at most 12. |

The answer is `registered`, with the capabilities that were kept. `relay_id` is the device's ID in the apps and in `GET /api/data/now_playing_devices`.

### `unregister`

Takes a device off the list. Commands still waiting for it fail. When the connection closes, all its devices go, so there's no need to unregister them first.

### `report`

What a device is doing. Send one whenever something changes, and every 5 seconds or so while it plays. Each report replaces the one before it, so always send everything you know.

| Field | |
|---|---|
| `device_id` | Required. |
| `episode_id` | The Pinepods episode it has loaded, or `0` if it plays nothing or something that isn't from Pinepods. |
| `is_youtube` | `true` for a YouTube video; IDs of episodes and videos overlap. |
| `position_sec`, `duration_sec` | Seconds. Without a duration the server uses the one it knows. |
| `playing` | `false` when paused. |
| `speed` | `1.0` if left out. |
| `volume_level` | 0 to 100. Without it the apps show no volume. |
| `volume_muted` | `true` or `false`. |
| `sleep_timer` | `{"mode":"minutes","ends_at":1766850000}` (Unix time, at most a day ahead), `{"mode":"end_of_episode"}` or `{"mode":"episodes","left":3}`. Leave it out when none is set. |
| `controls` | The values of its [controls](#controls), by ID. |

The title and artwork come from the server, so there's nowhere to send them. The episode has to be one of the user's; if it isn't, you get an `unknown_episode` error and the device is shown as idle.

A device stays on the list while the connection is open, whether you report or not.

:::note
A report only shows where a device is. It doesn't save the user's progress.
:::

### `command`

What the user wants from a device. Answer every one with a `result`.

| Field | |
|---|---|
| `cmd_id` | Repeat this in the result. |
| `device_id` | The device it's for. |
| `action`, `args` | See [Actions](#actions). |

### `result`

```json
{"type":"result","cmd_id":"5f0c...","ok":false,"reason":"unplayable"}
```

Send it when the device has done it, or can't: the app the user is holding is told. After 45 seconds without a result the app says the device is offline. A result that's late, sent twice, or for an unknown `cmd_id` is ignored.

With `"ok": false`, `reason` picks what the app says:

| `reason` | Meaning |
|---|---|
| `offline` | The device can't be reached. |
| `in_use` | Something else is using it. |
| `unplayable`, `not_found` | It couldn't play this episode. |
| `not_downloaded` | The video has to be downloaded to the server first. |
| `cannot_reach_server` | The device couldn't get the audio from Pinepods. |
| `no_server_address` | There's no address of Pinepods the device could use. |
| `nothing_next` | There's nothing to play next. |
| `refused` | Anything else. Every other text becomes this one. |

### `error`

```json
{"type":"error","code":"unknown_device","device_id":"kitchen","detail":"register the device first"}
```

Something was wrong with a message you sent. The connection stays open.

| `code` | Meaning |
|---|---|
| `invalid_message` | Not JSON, an unknown `type`, a missing or wrong field, or a binary frame. |
| `invalid_device` | The `device_id` or `name` of a `register` isn't allowed. |
| `invalid_controls` | One of the `controls` of a `register` isn't allowed. `detail` says which and why. The device isn't added or changed. |
| `missing_scope` | A message about devices without the `devices` scope. |
| `unknown_device` | This connection hasn't registered that device. |
| `unknown_episode` | The user has no such episode. |
| `server_error` | The server couldn't look up the episode. Report it again. |

`device_id` is missing when the error isn't about a registered or named device. `detail` is for you, not for the user, and may change.

## Actions

| Action | `args` |
|---|---|
| `play`, `pause`, `stop`, `next` | |
| `seek` | `position_sec` |
| `skip_forward` | `seconds`, 30 if missing |
| `skip_back` | `seconds`, 15 if missing |
| `set_speed` | `speed` |
| `play_episode` | `episode_id`, `is_youtube`, and maybe `position_sec` (start exactly there; otherwise where the user left off) and `playlist_id` (go on with that playlist) |
| `volume_set` | `volume_level`, 0 to 100 |
| `volume_mute` | `muted` |
| `sleep_timer` | `mode`: `off`, `minutes` (with `minutes`), `end_of_episode` or `episodes` (with `episodes`) |

The args come from the user's app as they are. Check them before you use them.

A sleep timer of 1 episode means **the end of this one**, the same as `end_of_episode`; with 2, one more follows, and so on. Count down when an episode ends, and report `end_of_episode` once 1 is left.

If you can't set a sleep timer or skip to the next episode, leave `sleep_timer` and `next` out of the capabilities.

## Controls

A device can have controls the apps don't know by themselves, such as its source, bass or night mode. Send them with `register`:

```json
{
  "type": "register", "device_id": "kitchen", "name": "Kitchen", "capabilities": ["play", "pause"],
  "controls": [
    { "id": "source", "type": "select", "label": "Source", "icon": "tv", "options": [{ "value": "net", "label": "Network" }, { "value": "line", "label": "Line in" }] },
    { "id": "night", "type": "toggle", "label": "Night mode" },
    { "id": "bass", "type": "slider", "label": "Bass", "min": -10, "max": 10, "step": 1 },
    { "id": "group", "type": "multi_select", "label": "Play together with", "options": [{ "value": "den", "label": "Den" }] },
    { "id": "chime", "type": "button", "label": "Find speaker" }
  ]
}
```

| `type` | Needs | Value |
|---|---|---|
| `toggle` | | `true` or `false` |
| `slider` | `min` and `max`; `step` is 1 if left out | A number in that range |
| `select` | `options` | The `value` of one option |
| `multi_select` | `options`, which may be empty | A list of the `value`s of its options |
| `button` | | None |

`icon` is optional. The [icons, and the limits](./interface.md#limits) for IDs, labels and options, are the ones for settings and actions.

Every `register` replaces the controls. To add an option, register the device again; it goes on playing.

Report the current values with everything else:

```json
{"type":"report","device_id":"kitchen","episode_id":0,"controls":{"source":"net","night":true,"bass":3,"group":["den"]}}
```

A value that's missing or that the control can't have is shown as unknown.

When the user changes one, you get a normal `command` with the action `control`:

```json
{"type":"command","cmd_id":"5f0c...","device_id":"kitchen","action":"control","args":{"id":"bass","value":4}}
```

A button has no `value`. The server has already checked these args against the control, unlike those of other actions. Answer with a `result`, then `report` the new value: the apps show what you report. There's no need to put `control` in the capabilities.

## Staying connected

The server sends a WebSocket ping every 30 seconds and drops a connection that has been silent for 75. Almost every WebSocket library answers pings by itself.

When the connection is lost, connect again and register and report every device again. Wait a little longer after each failed try, for example 1, 2, 4 seconds and so on up to a minute at most. Add some randomness, such as 50 to 100% of that time, so that not every plugin comes back at the same moment after a restart. Start over at 1 second once you've been connected for a while.

| Close code | Meaning | What to do |
|---|---|---|
| `4000` | A newer connection with the same token took over. | Stay away: reconnecting would throw the other one out. |
| `1001` | The server is stopping, often for an update. | Reconnect. |
| `4001` | The token was revoked, its user was deleted, or an admin turned plugins off. | Try again. `401` means that the token is gone: stop. `403` means that plugins are off: go on trying every 30 to 60 seconds, so that you're back soon after they're turned on. |
| `4002` | Too many messages. | Send less. |
| `4003` | You're not reading what the server sends. Often the connection breaks before this code arrives. | Read all the time, also while a device is busy. |
| `4004` | Too many devices. | Register fewer. |
| `1009` | A message was too large. | |
| None | The network, or the server was cut off. | Reconnect. |

## Limits

| | |
|---|---|
| Devices on a connection | 100 |
| Size of a message | 16 KB |
| Messages you send | 50 a second, 300 at once |
| Commands a device hasn't answered | 32; more are refused without asking you |
| Messages you haven't read | 512 |
