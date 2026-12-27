# Listening Notes

Keep track of the moments worth coming back to. There are three kinds of note, and each can hold up to 10,000 characters of text:

| Kind | Covers | Text |
|---|---|---|
| **Mark** | One moment in an episode | Optional |
| **Highlight** | A stretch of an episode, from a start to an end | Optional |
| **Note** | A whole episode or a whole podcast | Required |

They work on podcast episodes and YouTube videos. Notes belong to your account, are the same on every device, and aren't shown to other users or included in shared links. Only a highlight you make a clip and share can be heard by others, without its text. Admins can read them in the database and in server backups, like everything else on the server.

To share a moment with somebody, make a highlight a [clip](./Clips.md).

These are separate from an episode's published show notes, and from [Collections](./Collections.md), which group whole episodes.

## Marking a moment

Press the flag in the player: at the right of the player bar or in the full-screen player on the web, at the top of the full-screen player in the mobile apps. The mark is stored straight away, at the position the player was at when you pressed it, and the episode keeps playing. A small editor then opens where you can write something, set an **End** to turn the mark into a highlight, or delete it. Close it to leave the mark as it is.

In the editor, the button beside **Start** and **End** fills in the player's current position. You can also type a time, like `1:23` or `1:02:03`.

The marks and highlights of the playing episode show on the player's progress bar.

The flag appears for episodes that are on the server. An episode played straight from search or a shared link, without being added, can't be marked.

## Highlighting from the transcript

When an episode has a [transcript](./Transcript.md) with timestamps:

- **Web:** open the **Transcript** tab on the episode's page, press the highlighter beside the first line, then the one beside the last line, and choose **Make highlight**.
- **Mobile:** open the transcript in the full-screen player, hold a line to start picking, tap another to extend to it, and tap **Highlight**.

If the server has the episode's transcript, the words around each mark and inside each highlight are shown with the note. They're looked up when the note is shown, so a transcript added later works for older notes too. Without a transcript the note still has its time and your text. Adding a note never starts a transcription, whether AI is on or off. A transcript you uploaded yourself is only used for your own notes.

## On an episode's or podcast's page

An episode's page lists its notes under **My notes** (a tab on the web, a section below the description in the mobile apps). Select a time to play from there, edit or delete a note, or add one about the whole episode with **Add note**.

A podcast's page has the same section for notes about the podcast as a whole.

## All your notes

**Notes & clips** in the web sidebar, **All notes & clips** beside an episode's or podcast's notes, or in the **⋮** menu at the top of the mobile app, lists every note, grouped by episode with the most recent first. Select an episode or podcast name to open it. Search looks in your text, episode titles and podcast names.

Notes keep a copy of the episode's title, podcast and artwork, so they stay readable after you unsubscribe or the episode leaves the feed. Those are labelled **No longer on this server** and can't be played. If you subscribe to the podcast again and the episode is still in its feed, its notes are connected to it again.

A YouTube video with notes isn't removed by the channel's [download limit](./YouTube.md).

## Offline on mobile

Notes made without a connection are kept on the phone, shown as **Waiting to be sent to the server**, and sent when the server can be reached. You can edit and delete them before that. They're only sent to the account they were made with. See [Offline Action Queue](../Mobile/OfflineQueue.md).

Changing or deleting a note that's already on the server needs a connection.

## Exporting

### Markdown and JSON

On the **Notes** page, export everything as Markdown (for reading or a notes app) or JSON (for other programs). Both include the transcript's words where there are any. There is no import.

### A highlight as audio

A highlight can be saved as an MP3: the download button beside it on the web, **Share the audio** in its menu on mobile.

- A highlight can be up to **10 minutes** long.
- The server uses its own [download](./Downloads.md) of the episode when there is one, from you or another user. Otherwise it fetches the whole episode from the podcast's host first, which can take a while. YouTube videos need a server download.
- The audio is made when you ask for it and isn't kept on the server, except for [clips](./Clips.md). Two are made at a time; others wait briefly, then get a message to try again.
- Behind your own reverse proxy, allow at least 5 minutes for a response (`proxy_read_timeout 300s;` in nginx), or fetching a long episode can be cut off.

:::note Ads can shift the audio
Many podcasts insert ads when an episode is fetched, and each fetch can get different ones. When the server has no download, the audio it fetches may not line up with what you heard, and the highlight can start early or late by the length of the ads. The same applies to a server download made at another time than the copy you listened to. For exact times, download the episode to the server first and play that copy.
:::

## API

Notes have endpoints under `/api/data/notes`, which act for the user whose API key makes the call. See the **notes** section of the [API reference](/docs/API/reference/).
