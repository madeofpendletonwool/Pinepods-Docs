---
sidebar_label: Tokens and scopes
---

# Tokens and scopes

## Signing in

Send the token the user gives you in the `Authorization` header of every request to `/api/plugin/v1`:

```http
GET /api/plugin/v1/me HTTP/1.1
Host: pinepods.example.com
Authorization: Bearer ppl_5f0c...
```

A token is `ppl_` followed by 64 hexadecimal characters. That header is the only place it's accepted: not the query string, not the body, not `Api-Key`. Don't put it in a URL, where proxies log it.

The two kinds of credentials don't mix. A plugin token is refused everywhere outside the plugin API, and a user's API key is refused inside it. Never ask a user for their API key.

## Testing a token

`GET /api/plugin/v1/me` works with any valid token, whatever its scopes. Call it when your plugin starts, to tell the user straight away if something is wrong:

```bash
curl -H "Authorization: Bearer $PINEPODS_TOKEN" https://pinepods.example.com/api/plugin/v1/me
```

```json
{
  "plugin_id": 12,
  "name": "Music Assistant",
  "scopes": ["devices", "queue"],
  "user_id": 3
}
```

`name` is what the user called the plugin. `user_id` is the only user it can act for, so no plugin route takes a user id.

## Scopes

The user picks these when creating the plugin. They can't be changed afterwards: to add one, the user creates a new plugin. Ask only for what you need, and say which ones in your setup instructions.

| Scope | In Settings | Allows |
|---|---|---|
| `devices` | Add devices | Add your players to the user's [device list](./devices.md), report what they play and take commands for them. |
| `playback` | Play episodes | Get links that [play the user's episodes](./playback.md). |
| `progress` | Save progress | [Save how far the user listened](./playback.md). |
| `queue` | See what's next | Read [which episode comes next](./next.md). |
| `interface` | Show settings and actions | Have [settings and buttons](./interface.md) in the user's apps. |

## Errors

Errors are JSON, with the reason in `message`:

```json
{
  "error": "Authorization failed",
  "message": "Authorization error: This plugin doesn't have the \"queue\" scope",
  "status_code": 403
}
```

| Status | Meaning | What to do |
|---|---|---|
| `401` | The token is missing, wrong or was revoked. | Stop, and ask the user for a new token. Don't keep retrying. |
| `403` | The token lacks the scope, or an admin turned plugins off. `message` says which. | Tell the user. If plugins are off, try again every 30 to 60 seconds, a different time each try, so that your plugin is back soon after they're turned on. |
| `404` | No such thing, or it isn't this user's. The answer is the same for both. | Skip it. |

A token can be revoked at any moment, and that also closes your open connections. When a connection closes, check `/me` before connecting again.

Request bodies are limited to 64 KB.

## Managing plugins over the API

Users normally do this in Settings. The same is available with a user's **API key** (`Api-Key` header), never with a plugin token.

| Request | Who | What it does |
|---|---|---|
| `GET /api/data/plugins` | Anyone | Your plugins, and how many you can have. |
| `POST /api/data/plugins` | Anyone | Creates one. |
| `DELETE /api/data/plugins/{plugin_id}` | Owner or admin | Revokes one. |
| `GET /api/data/plugins/admin` | Admin | The switch, and everyone's plugins. |
| `PUT /api/data/plugins/admin` | Admin | Turns plugins on or off. |

Creating one:

```bash
curl -X POST https://pinepods.example.com/api/data/plugins \
  -H "Api-Key: $API_KEY" -H "Content-Type: application/json" \
  -d '{ "name": "Music Assistant", "scopes": ["devices", "queue"] }'
```

```json
{
  "plugin": {
    "id": 12,
    "name": "Music Assistant",
    "scopes": ["devices", "queue"],
    "created": "2026-12-27T15:04:05Z",
    "last_seen": null,
    "user_id": 3,
    "username": "alex",
    "has_interface": false
  },
  "token": "ppl_5f0c..."
}
```

This answer is the only place the token ever appears. The server keeps just a hash of it, so no list includes it. `last_seen` is accurate to about a minute. `has_interface` says whether the plugin described [settings or actions](./interface.md); what's in them only its owner can see.

A name has 1 to 64 characters. Creating a plugin answers `400` for an unusable name or an empty scope list, `422` for an unknown scope, `403` while plugins are off, and `409` when you already have 20.

The switch takes `{ "enabled": true }`. Both admin requests answer:

```json
{ "enabled": true, "plugins": [ ... ] }
```

Apps can read `plugins_enabled` from `GET /api/data/config` to know whether to show anything about plugins.
