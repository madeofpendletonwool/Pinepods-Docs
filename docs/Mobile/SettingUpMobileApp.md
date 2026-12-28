# Setting Up the Mobile App

The Pinepods apps for Android and iOS connect to your own Pinepods server. Your podcasts, progress, queue and settings live on the server, so they're the same as in the web app.

<p>
  <img src="/img/screenshots/mobile-home.webp" alt="The home page in the mobile app" width="280" />{' '}
  <img src="/img/screenshots/mobile-episode.webp" alt="An episode page in the mobile app" width="280" />
</p>

## Installing

- **iOS:** [App Store](https://apps.apple.com/us/app/pinepods/id6751441116).
- **Android:** [Google Play Store](https://play.google.com/store/apps/details?id=com.gooseberrydevelopment.pinepods), [IzzyOnDroid](https://apt.izzysoft.de/fdroid/index/apk/com.gooseberrydevelopment.pinepods), or [Obtainium](https://github.com/madeofpendletonwool/PinePods/releases) to install releases straight from GitHub.

## Signing in

1. Enter the **Server URL**: the address you open Pinepods at in a browser, starting with `http://` or `https://`.
2. Enter your **Username** and **Password** and tap **Connect to PinePods**. If you use [MFA](../tutorial-basics/SettingUpMFA.md), enter the 6-digit **MFA Code** next.

If your server has [OIDC/SSO](../tutorial-extras/OIDC-setup.md) set up, its buttons appear under **Or continue with**.

### Plain http addresses

The app plays and downloads `http://` episode and artwork addresses as `https://`, except on your own network: your Pinepods server, `localhost`, single-word names like `nas`, names ending in `.local`, `.lan`, `.home.arpa`, `.internal` or `.ts.net`, and addresses in 127.x, 10.x, 172.16–31.x, 192.168.x, 169.254.x, Tailscale's 100.64–127.x and private IPv6. Those stay on http, so a server on your LAN or tailnet that only speaks http works.

### Private certificates

If your server uses a self-signed or private certificate, or requires client certificates (mTLS), open **Advanced: Certificates** on the sign-in screen before connecting:

- import your **server CA** so the app trusts the server's certificate;
- import a **client certificate** (a `.p12` or `.pfx` file) and its **Certificate password** for mTLS.

The same options are in the app's **Settings → Certificates** later.

### Access proxies and local addresses

If your server sits behind Cloudflare Access, Pangolin or something similar, or you want the app to switch between a local and an external address, see [Connecting to Your Server](./ServerConnection.md).

## App settings

The app's own **Settings** hold choices that apply to this device:

| Group | Settings |
|---|---|
| **Personalisation** | **Language**, **Match system** and the theme (shared with your account, see [Themes](../tutorial-basics/Theming.md)), **Show my Gravatar**, **Artwork colours** and the card style. |
| **Navigation** | **Customize navigation**: the tabs in the bottom bar and the top bar button. See [Choose your tabs](#choose-your-tabs). |
| **Playback** | **Full screen player mode on episode start**, **Fast-forward interval** (10–60 s) and **Rewind interval** (5–45 s), **Play the queue automatically** (saved to your account, see [What plays next](../Features/Queue.md#what-plays-next)), **Pause for interruptions** (Android, see [Interruptions](#interruptions-android)), where **Add to queue** puts episodes, **Search provider**. |
| **Download Management** | WiFi-only, server-copy downloads, queue auto-download, mirroring and cleanup. See [Downloads](../Features/Downloads.md#device-downloads-mobile). |
| **Server Downloads** | Your defaults for cleaning up server downloads. |
| **Debug** | **App Logs** with debug logs and device information, useful for bug reports. |
| **Certificates** | Server CA and client certificate, as above. |
| **Custom Headers**, **Server Addresses** | See [Connecting to Your Server](./ServerConnection.md). |

### Choose your tabs

**Settings → Customize navigation** (also at the bottom of the **More** sheet) sets what's in reach on this device:

- **Top bar button:** the page the button at the top of the app opens. It's the queue unless you choose another page: any of the tabs, or **Notes**, **Stats**, **Settings** or, if your server has it, **Ask your library**. The button's icon changes with the page.
- **Bottom bar:** drag pages into the order you like and turn off the ones you don't use. **Queue** is off until you turn it on. The first four are in the bar and the rest are under **More**, or all of them are in the bar if the screen is wide enough. At least one page has to stay on.

Tap **Save** when you're done. **Reset to Default** brings back the original tabs and button. The web app has [its own setting](../tutorial-basics/display-settings.md#navigation).

### Interruptions (Android)

On Android, **Pause for interruptions** (on by default) pauses playback while another app plays a short sound, such as a notification, and resumes afterwards. Turn it off to keep playing at a lower volume instead. Phone calls and apps that start their own playback still pause Pinepods either way.

### Streaming

When you stream an episode, the app loads about ten minutes ahead of where you're listening, so a short loss of signal (a tunnel, a dead zone on the way out of the house) doesn't stop playback. For anything longer, download the episode first.

The app opens public `http` episode, artwork and chapter links over `https`. Links to your own Pinepods server and to local addresses stay on `http`: private and Tailscale (`100.64.0.0/10`) IPs, single-word hostnames and names ending in `.local`, `.lan`, `.home.arpa`, `.internal` or `.ts.net`. A public feed served only over plain `http` won't play in the app.

### Language

The app follows your account's [Language](../tutorial-basics/account-settings.md) once you sign in. If your account is on the server's default language, the app uses your phone's language instead, or English if it isn't available. Choosing a language under **Settings → Personalisation → Language** changes it on your account as well; **System default** goes back to your phone's language. On Android 13 and later you can also pick the app's language in the system settings. Text that hasn't been translated yet shows in English. To help translate, see [Weblate](https://hosted.weblate.org).

More mobile pages: [CarPlay](./CarPlay.md), [Android Auto](./AndroidAuto.md), [Offline Action Queue](./OfflineQueue.md).
