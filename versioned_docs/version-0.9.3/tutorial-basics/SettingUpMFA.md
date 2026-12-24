# Multi-Factor Authentication (MFA)

MFA adds a one-time code from an authenticator app to your sign-in. Any app that supports TOTP works: Google Authenticator, Authy, Microsoft Authenticator, 1Password, Bitwarden and so on. Each user turns it on for their own account.

## Turning it on

1. Go to **Settings → Account & security → MFA Settings** and switch on **Enable MFA**.
2. **Setup MFA** shows a QR code. Scan it with your authenticator app. If you can't scan it, click **Can't scan it? Enter this key instead** and type or copy the key into the app.
3. Type the 6-digit code the app now shows into the boxes. Pinepods checks it as soon as the sixth digit is in; you can also paste the code or click **Verify**.

MFA is only turned on once a code verifies. If a code doesn't match, the boxes clear: wait for the app's next code and enter that. The entry appears in your app as **Pinepods**.

Codes are standard TOTP: 6 digits, SHA1, a new code every 30 seconds. A code from the 30 seconds before or after is also accepted, so a phone clock that's slightly off still works.

## Signing in

After your username and password, Pinepods asks for the current code from your app. The web app, the desktop app and the mobile app all ask for it. On the web, type or paste the code into the six boxes; it signs you in as soon as all six digits are in.

## Turning it off

Switch **Enable MFA** off under **Settings → Account & security → MFA Settings**.
