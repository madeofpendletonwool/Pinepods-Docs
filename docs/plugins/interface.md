---
sidebar_label: Settings and actions
---

# Settings and Actions

A plugin can have a settings page and buttons in the Pinepods apps, without shipping any code for them. You **describe** them as data, and the web and mobile apps draw them with their own widgets. It takes a [plugin token](./tokens.md) with the `interface` scope.

Everything you send is plain text. HTML and markdown are shown as they are, and there are no links or images. It's always shown under the name the user gave your plugin.

## Describing the plugin

```http
PUT /api/plugin/v1/interface
Authorization: Bearer ppl_...
Content-Type: application/json

{
  "description": "Plays on Music Assistant speakers",
  "settings": [
    { "key": "url", "type": "text", "label": "Server address", "help": "Where Music Assistant runs", "placeholder": "http://...", "required": true },
    { "key": "token", "type": "secret", "label": "Access token", "required": true },
    { "key": "volume", "type": "number", "label": "Start volume", "min": 0, "max": 100, "step": 5, "default": 30 },
    { "key": "announce", "type": "toggle", "label": "Announce episodes", "default": false },
    { "key": "quality", "type": "select", "label": "Quality", "options": [{ "value": "high", "label": "High" }, { "value": "low", "label": "Low" }], "default": "high" }
  ],
  "actions": [
    { "id": "test", "label": "Test connection", "icon": "check", "places": ["settings"] },
    { "id": "send", "label": "Send to kitchen", "icon": "speaker", "places": ["episode", "podcast"], "confirm": "Stop what's playing?" }
  ]
}
```

This replaces the whole description. The server keeps it, so sending it each time your plugin starts is enough. Every part is optional. The answer is the description as it was stored.

### Settings

| Field | |
|---|---|
| `key` | Required. Your name for it, unique among the settings. |
| `type` | Required: `text`, `secret`, `number`, `toggle` or `select`. |
| `label` | Required. |
| `help` | A line of explanation. |
| `placeholder` | Shown in an empty field. |
| `required` | The user can't save without a value. Default `false`. |
| `default` | Used until the user sets something. Not for a `secret`. A `toggle` without one starts as `false`. |
| `min`, `max`, `step` | For a `number`. The server enforces `min` and `max`; `step` is for the apps. |
| `options` | For a `select`: 1 to 50 of `{ "value", "label" }`. |

Use `secret` for passwords and tokens, and for **addresses that work without a login**, such as the webhook addresses of Discord, Slack or Home Assistant: whoever has one can use it. Once entered, a secret is never sent to an app again; the user sees only that there is one. All values are stored encrypted.

When you send a new description, the user's values stay for settings that still have the same `key` and `type`. Values of settings that are gone or changed their type are deleted.

**The options of a `select` can come and go**, for example the speakers you can reach right now. While the user's choice isn't among them, the setting counts as not set: you and the apps get its `default`, or `null`. The choice is kept, and is back as soon as you offer it again. The same goes for a number outside a new range. If the user picks something else in the meantime, that replaces it.

### Actions

| Field | |
|---|---|
| `id` | Required, unique among the actions. |
| `label` | Required. |
| `places` | Required, at least one: `episode` and `podcast` (their menus) and `settings` (your plugin's page). |
| `icon` | One of the names below. |
| `confirm` | A question the user has to agree to first. |

Icons: `plug`, `speaker`, `tv`, `play`, `queue`, `send`, `download`, `upload`, `link`, `refresh`, `check`, `star`, `heart`, `bookmark`, `bell`, `home`, `lightbulb`, `note`, `gear`, `trash`. Any other name becomes `plug`.

### Limits

| | |
|---|---|
| The whole description | 32 KB |
| Settings, actions | 30, 20 |
| Options of a setting | 50, with values of at most 100 characters |
| `key`, `id` | 1 to 40 of `a-z`, `0-9`, `_` and `-` |
| Labels | 60 characters |
| `description`, `help`, `placeholder`, `confirm` | 300 characters |
| Requests to the three endpoints on this page together | 60 a minute |

Control characters and characters that change the direction of text are removed. If something breaks a rule, nothing is stored and the answer is a `400` whose `message` names the field:

```json
{ "error": "Bad request", "message": "Bad request: settings[2].max: must be more than min", "status_code": 400 }
```

## Reading the settings

```http
GET /api/plugin/v1/settings
Authorization: Bearer ppl_...
```

```json
{ "values": { "url": "http://192.168.1.5:8095", "token": "eyJ...", "volume": 30, "announce": false, "quality": "high" } }
```

Every setting is in there: what the user entered, else its default, else `null`. Handle `null` even for a `required` setting: the user may not have opened the page yet, or what they chose [isn't offered right now](#settings).

Read them when you start, and again when the [socket](#the-socket) says they changed. Don't log secrets.

## Showing a status

```http
PUT /api/plugin/v1/status
Authorization: Bearer ppl_...
Content-Type: application/json

{ "state": "ok", "text": "Connected, 6 speakers" }
```

One line shown with your plugin, at most 300 characters. `state` is `ok`, `warning` or `error`. It stays until you send another, so send one when something changes. The apps show by themselves whether your plugin is connected.

## The socket

Keep a WebSocket open to be told about changes and to get actions. It's the same one [devices](./devices.md) use, and it opens with either scope:

```
GET /ws/api/plugin/connect
Authorization: Bearer ppl_...
Upgrade: websocket
```

The rules for [connecting](./devices.md#connecting), [staying connected](./devices.md#staying-connected) and [limits](./devices.md#limits) are on that page. Without the `devices` scope, `register`, `unregister` and `report` are answered with a `missing_scope` error.

### `settings_changed`

```json
{ "type": "settings_changed" }
```

The user saved your settings. Read them again; the values are never in the message.

### `action`

The user chose one of your actions:

```json
{
  "type": "action",
  "cmd_id": "5f0c7d3e9b1a4c6d8e2f0a1b2c3d4e5f",
  "action": "send",
  "target": {
    "kind": "episode",
    "episode_id": 4711,
    "is_youtube": false,
    "title": "Episode 42",
    "podcast": "My Show",
    "duration": 1800,
    "published": "2026-12-27T10:00:00Z",
    "url": "https://example.com/42.mp3",
    "artwork": "https://example.com/42.jpg"
  }
}
```

`target` is what it was chosen for, and only something the user has. `kind` is one of:

- **`episode`**, as above. `episode_id` is what the other plugin requests take, and `duration` is in seconds. `url` is the audio's address. With `is_youtube`, the ID is a video's and `url` is its page on YouTube.
- **`podcast`**:

  ```json
  {
    "kind": "podcast",
    "podcast_id": 3,
    "title": "My Show",
    "author": "Someone",
    "url": "https://example.com",
    "feed_url": "https://example.com/feed.xml",
    "artwork": "https://example.com/show.jpg"
  }
  ```

  `url` is its website. A YouTube channel has no `feed_url`.
- **`settings`**, with nothing else: chosen on your plugin's page.

Apart from `kind`, the IDs and `is_youtube`, **anything can be `null`**. Addresses are only given for public feeds, and only when anyone on the internet can open them. For private feeds, local files and addresses on the user's own network they're `null`. To play such an episode, ask for [playback](./playback.md).

### `result`

Answer every action once:

```json
{ "type": "result", "cmd_id": "5f0c7d3e9b1a4c6d8e2f0a1b2c3d4e5f", "ok": true, "message": "Playing in the kitchen" }
```

`message` is optional and shown to the user as it is, cut off at 200 characters. Send one with `"ok": false` as well, to say what went wrong.

The user waits for this, for at most **20 seconds**. For something that takes longer, answer when it has started and use the status for the rest. Actions that weren't answered in time may still be done; a late answer is ignored. At most 32 actions can be waiting; more are refused.

## What the apps call

For people writing a Pinepods client. These take a user's **API key**, and only the plugin's owner can use them; for everyone else, admins included, the plugin doesn't exist (`404`). So it does while plugins are turned off.

| Request | |
|---|---|
| `GET /api/data/plugins/interfaces` | The user's plugins that described themselves: `id`, `name`, `description`, `connected`, `status`, `has_settings` and `actions`. Empty while plugins are off. |
| `GET /api/data/plugins/{id}/settings` | The settings, each with its `value`; a secret has `is_set` instead. |
| `PUT /api/data/plugins/{id}/settings` | `{ "values": { "volume": 40 } }`. Only the keys sent change, and `null` clears one. |
| `POST /api/data/plugins/{id}/actions/{action}` | `{ "target": { "kind": "episode", "episode_id": 4711, "is_youtube": false } }`, `{ "target": { "kind": "podcast", "podcast_id": 3 } }` or `{ "target": { "kind": "settings" } }`. At most 30 a minute. |

Settings that can't be saved answer `400`, and nothing changes:

```json
{ "error": "invalid_settings", "fields": { "volume": "out_of_range", "token": "required" } }
```

The codes are `required`, `invalid`, `out_of_range` and `too_long` (texts and secrets have at most 2000 characters).

An action answers `{ "ok": true, "message": null }`, or for one that didn't work:

```json
{ "ok": false, "message": "The speaker is off", "reason": "refused" }
```

`reason` is `offline` (the plugin isn't connected), `timeout` or `refused`. An action that isn't offered for that kind of target, or a target the user doesn't have, answers `404`.
