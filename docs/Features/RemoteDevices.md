# Playing on Other Devices

Every Pinepods app you're signed in to reports what it's playing to the server. From any of them you can see your other devices and control them: pause the TV-room browser from your phone, or move an episode from your laptop to your phone when you leave the house.

Your [speakers and TVs](#speakers-and-tvs) can be in the same list, if an admin turns that on.

Devices show up while the app is open and connected: web browser tabs, the desktop app, the mobile apps and [Firewood](../Firewood%20CLI/UsingPinepodsFirewood.md). Each shows what it's playing and how far in, or "idle".

To save battery, a mobile app that has been in the background for 10 minutes with nothing playing disconnects and leaves the list. It comes back when you open the app or start playback.

## Where to find it

- **Web and desktop:** the **Other devices** button in the top bar opens the device list.
- **Mobile:** the devices button on the Now Playing screen, and in the app bar while another device is online.

## What you can do

For each device in the list:

| Control | What it does |
|---|---|
| Play / Pause, skip back 15s, skip forward 30s | Controls that device's player. |
| **Play here** | Plays what that device is playing on the device you're holding, from the same position, and pauses the other one. |
| **Send to *device*** | Shown while you're playing something: moves what you're playing to that device. |

Speakers and TVs have a few more: a position slider, volume, speed, next, stop and a sleep timer.

To start a particular episode on another device, open the episode's menu and choose **Play on** (web) or **Play on…** (mobile), then pick the device. The option only appears while another device is online.

Controls a device doesn't support are hidden. Remote control only passes commands between your devices; each device plays from its own player, so if the connection drops you lose remote control, not playback.

## Speakers and TVs

Pinepods can play on **Chromecast** devices (Chromecast, Google TV, Nest and other speakers with Chromecast built in) and on **UPnP/DLNA** players (many network speakers, receivers and TVs). They appear in the same device list and in the same **Play on** menu as your phones and browsers, on every app.

Your server talks to the speaker, not the app you're holding. Playback goes on when you close the app or your phone leaves the house, and every app you're signed in to can control it. While a speaker plays and nothing plays in the app itself, the player bar shows and controls the speaker. Sending an episode to a speaker closes it in the app. Times you tap in a transcript, the show notes, a note or an answer then move the speaker, if it's playing that episode.

Your queue, the podcast's own playback speed, skipped intros and outros, skipped ads and silence, auto-play of the next episode, listening progress and statistics work as they do in the apps. Video episodes show their video on a TV. **Play here** brings playback back to your phone or browser at the same position.

An episode that can't be played is passed over, up to five in a row. A sleep timer keeps running when you pick another episode. If you play the same episode in an app and on a speaker at once, the app's position is the one that's kept.

| | Chromecast | UPnP/DLNA |
|---|---|---|
| Play, pause, position, next, stop, sleep timer | Yes | Yes |
| Volume | Yes | If the device offers it |
| Playback speed | 0.5x to 2x | No, always plays at 1x |

### Turn it on

An admin does this once, under **Settings → Speakers & TVs**:

1. Turn on **Play on speakers and TVs**. Pinepods searches your network.
2. If it finds devices on a network it doesn't trust yet, it lists them with a button to trust their address or network. This is the same list as [Trusted networks](../tutorial-extras/TrustedNetworks.md).
3. Under **Who can use them**, choose which users may play on them. Admins always can.

You can rename a device, or turn it off so that nobody sees it. Pinepods looks for new devices every five minutes; **Search** looks right away.

### In Docker

Speakers announce themselves with multicast messages, which don't get through Docker's default bridge network. If the search finds nothing, you have two choices:

- **Add the device by its address.** Works with the default network. Enter the speaker's IP address under **Add by address**. Give the speaker a fixed address in your router so it stays the same. A few UPnP devices can only be added with the full address of their description, such as `http://192.168.1.20:49494/description.xml`.
- **Use host networking.** Add `network_mode: host` to the Pinepods service and remove its `ports:`. Searching then works. Pinepods is on port 8040, and database and Valkey addresses have to work from the host, so `db` becomes for example `127.0.0.1`.

### This server's address

Speakers fetch most episodes from your server, so they need an address of it that they can reach. In a Docker bridge network Pinepods can't work it out: enter it under **This server's address**, for example `http://192.168.1.10:8040`. That's what you'd type in a browser on another computer in the house.

Use an `http://` address on your own network. Speakers often can't use a name only your own DNS knows, or a certificate you made yourself.

### Sharing a speaker

A speaker plays for one person at a time. Others see that it's **In use**, but not by whom or what's playing, and can't control it until it's free.

If someone starts something else on the speaker, for example music from their phone, Pinepods lets go of it and keeps your position. The same happens when it loses power, or when it says it's playing but gets nowhere for a minute. A speaker that only dropped off the network for a while, or that played on while the server restarted, is picked up again.

### What the speaker gets

A speaker never gets your password, API key or private feed addresses. For each episode it gets a link that opens only that episode and stops working when playback moves on. Chromecast devices play public episodes straight from the podcast's own server; everything else comes through yours.

### AirPlay

On an iPhone or iPad the device list ends with **AirPlay & Bluetooth**, which opens the system's own picker. With AirPlay the phone itself plays, so it's not one of the devices above and only your phone controls it.

### If it doesn't work

| Message | What to do |
|---|---|
| The device couldn't reach this server | Check **This server's address**. Open it in a browser on another device on the same network. A firewall may be blocking the port. |
| Pinepods doesn't know its own address | Enter it under **This server's address**. |
| The device can't play this episode | The device doesn't support the format. Older UPnP speakers often only play MP3. |
| Not answering | It's off, asleep or has a new address. Search again, or add it by its new address. |
