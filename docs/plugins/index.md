---
sidebar_label: Overview
---

import ComingSoon from '@site/src/components/PluginStore/ComingSoon';

# Plugins

<ComingSoon boxed />

A plugin is a program of its own that uses Pinepods for one person: a bridge to a multi-room audio system, a home automation add-on, a script. It runs wherever you like, usually as a container next to Pinepods, and talks to the server over HTTP and a WebSocket. Pinepods doesn't load or run plugin code.

Each plugin has its own **token**. A token isn't an API key: it opens only the plugin API, acts for only the person who made it, and does only what that person ticked.

## Turning plugins on

Plugins are **off** until an admin turns on **Settings → Server → Plugin access → Allow plugins**. That page also lists everyone's plugins, with their owner, what they may do and when they were last used, and lets the admin revoke any of them.

Turning the switch off disconnects every plugin at once. Tokens aren't deleted, so they work again when you turn it back on.

Plugins aren't available on the public demo.

## Connecting a plugin

Find plugins in the [plugin store](https://www.pinepods.online/plugins), and set one up as its page says. Then:

1. Open **Settings → Plugins** and choose **Create plugin**. The page is there once an admin has allowed plugins.
2. Give it a name and tick what it may do.
3. Copy the token into the plugin's own settings. It's shown **once**; if you lose it, revoke the plugin and create another.

To disconnect a plugin, choose **Revoke** next to it. Its token stops working and its connections are closed right away. You can have up to 20 plugins.

:::warning
Treat a token like a password. Whoever has it can do what you ticked, for your account. Give each program its own token so that you can revoke one without touching the rest.
:::

## Plugins in the apps

A plugin's settings, its actions and the controls of its devices are in the web, iOS and Android apps. The settings are on the plugin's own page, the actions there and in the menus of episodes and podcasts, and the controls with each device in the device list. Creating a plugin is done in the web app.

## Writing a plugin

Start with [tokens](./tokens.md), which covers signing in, scopes and errors. Then:

| Page | Scope | What it's for |
|---|---|---|
| [Devices](./devices.md) | `devices` | Put your players in the user's device list, report what they play and take commands. |
| [Playback](./playback.md) | `playback`, `progress` | Get a link that plays an episode, and save how far the user listened. |
| [What's next](./next.md) | `queue` | Find out which episode comes after this one. |
| [Settings and actions](./interface.md) | `interface` | Have a settings page and buttons in the Pinepods apps. |

The easiest way to start is the [plugin template](https://github.com/madeofpendletonwool/pinepods-plugin-template), a small working plugin to copy.
