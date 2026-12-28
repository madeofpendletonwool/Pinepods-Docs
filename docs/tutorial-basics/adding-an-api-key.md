# API Keys

An API key signs a program in to Pinepods as you, with the same access your account has. Use one for scripts, for the [API](../API/api_intro.md), or for apps that ask for a key instead of a password.

Manage them under **Settings → Account & security → API Keys**.

## Creating a key

Click **New key**. The new key is shown once, in **New Api Key Created**. Click the copy button beside it and keep it somewhere safe; you can't view it again. If you lose it, create a new one and delete the old.

## The key list

Each key is listed by its last four characters, with its user and the date it was created. You see your own keys; admins see every user's keys. **This browser** marks the key you're signed in with right now, and **Used by the server** the one Pinepods uses for its background work. Neither can be deleted from here.

Signing in to the web, desktop or mobile app uses one of your existing keys, or creates one if you have none, and the app keeps using it. Deleting a key an app is using signs that app out.

## Deleting a key

Click the bin beside a key, then **Delete** in the dialog. Anything using it stops working at once. This can't be undone.

:::tip
Apps that sync through the [PinePods gpodder server](../tutorial-extras/gpodder-sync.md) (AntennaPod, Kasts and others) use app passwords, not API keys.
:::
