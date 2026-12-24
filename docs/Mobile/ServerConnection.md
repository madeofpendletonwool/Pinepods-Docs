# Connecting to Your Server

Two options in the mobile app for servers that need more than a plain address: custom headers for an access proxy, and a second address that the app switches to by itself.

## Custom headers

An access proxy such as Cloudflare Access or Pangolin can let an app through if it sends the right headers. To add them:

- on the sign-in screen, open **Advanced: Custom headers** before you connect, or
- later, go to **Settings → Custom Headers**.

Tap **Add header** and enter a name and a value. You can add as many as you need. For a Cloudflare Access service token, add two:

| Header name | Header value |
|---|---|
| `CF-Access-Client-Id` | the token's client ID |
| `CF-Access-Client-Secret` | the token's client secret |

In Cloudflare, the application's policy needs the action **Service Auth** for that token.

The app sends the headers with every request to your Pinepods server: the API, artwork, streams, downloads, the live connection to your other devices, the Android widget, CarPlay and Android Auto.

- **They only go to your server.** Podcast hosts, artwork elsewhere and search services don't get them. If your server redirects to a different host, port or protocol, they are left out there too, so enter your server's final address (`https://`, not an `http://` one that redirects).
- **They are treated as passwords.** The app keeps them in the phone's secure storage, doesn't show a value again after you save it, and doesn't write values to its logs. Signing out deletes them.
- **Use https.** Over plain `http`, anyone on the network can read them. The app shows a warning.
- Headers the app sets itself, such as `Api-Key`, `Host`, `Authorization` and `User-Agent`, can't be used.

### Limits

- **OIDC/SSO sign-in** opens in the phone's browser, which can't send the headers. Your proxy has to let the browser through in another way, for example with its own sign-in page. Signing in with a username and password works.
- **Links you share** open in other people's browsers, which don't have the headers.
- **Downloads of server copies** run only while the app is running, because the phone's background downloader can't keep the headers private. If the app is closed or suspended, they carry on the next time you open it. Downloads straight from the podcast's host aren't affected.

## Two addresses for one server

If you reach your server at one address at home and another one elsewhere, you can give the app both. Sign in with either one, then go to **Settings → Server Addresses**, tap **Add** next to **Second address**, and enter the other one. The app checks it before saving.

- **Preferred address** is used whenever it can be reached. The local one is usually the better choice.
- **Preferred address only on Wi-Fi** stops the app from trying it on mobile data. Ethernet and VPN count as Wi-Fi.
- **Check again** repeats the check now. Under each address you can see what the app found.

You stay signed in when the app switches, and downloads, waiting offline actions and settings carry over. A stream that is playing continues at the other address from the same position. If that takes longer than what is already loaded, there is a short pause.

The app looks for the best address when the network changes, when a request fails, and when you use it after a while. It doesn't check in the background.

### How the app recognises your server

Private addresses like `192.168.1.10` exist on many networks. On someone else's Wi-Fi, a different device could answer at your server's local address. Before it sends your sign-in or custom headers to an address, the app therefore checks that your server is the one answering.

For this, the app creates a share link for one of your episodes. Only your server knows the link, and opening it needs no sign-in, so the app can ask for it without giving anything away. You'll see it among your [shared links](../Features/SharedLinks.md) in the web app. The app renews it, and removes it when you remove the second address or sign out. If you delete it, the app makes a new one the next time it can.

- An **https** address has to pass this check once. After that, its certificate shows that it is the same host.
- An **http** address has to pass every time the network changes, and again every few minutes while you use it.

The check protects you from sending your sign-in to the wrong device by accident. It has limits:

- **Plain http is still not encrypted.** Someone on the same network can read what the app sends to your server, including your sign-in, and could pass the check by relaying it to your real server. Only use an http address on networks you trust, or give your local address a certificate.
- Your account needs at least one podcast episode. Without one, the app keeps using the address you signed in with.
- An http address that only answers when custom headers are sent can't pass, because the app never sends them there before the check.

If a Pinepods server answers but doesn't know the link, for example after you restored an older backup, the app doesn't use it and asks you to review the addresses. If you're sure it is yours, tap **Use anyway**.

### If it doesn't switch

- Both addresses must lead to the same Pinepods server. Include the port and `http://` or `https://`.
- On iPhone, allow Pinepods under **Settings → Privacy & Security → Local Network**.
- With an `http://` address in use, downloads of server copies run only while the app is running, as described [above](#limits).
