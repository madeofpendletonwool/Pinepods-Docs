# Signing In and the Home Page

## The first admin account

If you set `USERNAME`, `PASSWORD`, `FULLNAME` and `EMAIL` when you started the server, that's your admin account; sign in with it. If you didn't, the first time you open Pinepods it asks you to create the admin account. See [Admin User Info](../intro.md#admin-user-info).

All four have to be set. If only some are, no admin is created and the server logs a warning naming the missing ones; create the admin in the web app instead.

If the sign-in card shows **Can't reach the server API**, the page loaded but the Pinepods API isn't answering, so neither sign-in nor first-admin setup can work. Check the container logs. The API may have failed to start, often because Valkey/Redis is unreachable, or a reverse proxy may be blocking `/api`.

## Signing in

![The sign-in page, with a button for a single sign-on provider](/img/screenshots/sign-in.webp)

Enter your username and password and press **Login**. The eye button in the password field shows what you typed. Depending on how the server is set up, the sign-in card can also show:

- a button for each [OIDC/SSO provider](../tutorial-extras/OIDC-setup.md), in the colours and icon the admin set for it;
- **Forgot Password?**, which emails you a reset code ([Password Resets](../tutorial-extras/PasswordResets.md));
- **New here? Create an account**, if an admin turned on [User Self Service](./UserSelfService.md).

Forgot Password, Create an account and the MFA code open inside the card; the arrow at the top goes back to sign-in.

The page also shows which server you are signing in to, and a random forest photo. The **Now playing** button in the bottom-left corner switches to the next photo. **Connect to Different Server** in the bottom-right corner signs you in to another Pinepods server instead.

If you turned on [MFA](./SettingUpMFA.md), Pinepods asks for the code from your authenticator app next.

The first time you sign in, Pinepods asks for your language, timezone, date format and time format. You can change them later under [Account Settings](./account-settings.md).

After signing in you land on your start page, Home unless you picked another one under [Display Settings](./display-settings.md).

In the desktop and mobile apps, you also enter your server's address: the same URL you open Pinepods at in a browser. The desktop app's **Offline Mode** button, bottom right, opens your downloaded episodes without signing in.

## The Home page

![The Pinepods home page: continue listening, this week and recent episodes](/img/screenshots/homepage.webp)

- **Continue Listening:** the episode you were last in the middle of, as a large card tinted with its artwork colour ([Artwork colours](./Theming.md)). **Resume** picks up where you left off; click the title for the episode page or the podcast name for the podcast. Up to two more started episodes are listed under it.
- **This Week:** one line with how much you've listened and how many episodes you finished this week (click it for your [statistics](../Features/Statistics.md)), next to shortcuts to Feed, Downloads and History.
- **Recent Episodes:** a row of the newest episodes from your podcasts. Hover a cover (or tap the button on a phone) to play.
- **Top Podcasts:** the podcasts you listen to most.
- **Collections:** your [collections](../Features/Collections.md); click one to open it.
- **Smart Playlists:** your [playlists](../Features/smart-playlists.md).

Each row scrolls sideways, and **See all** opens the full page.

Until you subscribe to something, Home shows a welcome page with ways to get started instead.

### In the mobile app

The mobile Home has the same parts, top to bottom: your saved, downloaded and queued counts, the **This Week** line (tap it for your statistics), **Continue Listening** with the latest episode as a large card and a **Resume** button, **Top Podcasts**, **Up Next** from your queue, **Collections**, **Smart Playlists** and **Recent Episodes**. Tap a collection to open it, or **See all** for every collection and Saved.
