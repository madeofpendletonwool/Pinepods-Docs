# User Management

Admins add, change and remove accounts under **Settings → Users & sign-in → User Management**.

## Creating a user

Click **Add user** and fill in:

| Field | Rule |
|---|---|
| **Username** | Can't be empty. Must be unique. |
| **Full Name** | Display name. |
| **Email** | Must look like an email address. Used for [password resets](../tutorial-extras/PasswordResets.md). |
| **Password** | At least 6 characters. |
| **Admin** | Off by default. Admins can change server settings and manage users. |

Users can also create their own accounts from the sign-in page if you turn on [User Self Service](./UserSelfService.md), and accounts are created automatically on first sign-in through [OIDC](../tutorial-extras/OIDC-setup.md).

## Editing a user

The list shows everyone's username, full name and email, and marks the admins. Click the pencil beside a user to edit them, change what you want and click **Save Changes**. Leave **New Password** blank to keep the current one. **Admin** grants or removes admin rights.

The bin deletes the account, with its subscriptions and listening history.

Pinepods won't delete the last admin or take admin rights away from them, so the server always has one.

Each user changes their own name, email, password and regional settings under [Account Settings](./account-settings.md).
