# Transcripts

Pinepods supports Transcripts as defined by the PodcastIndex Namespace. When an episode's feed includes a transcript, you can read it in Pinepods: in the **Transcript** tab of the episode's page on the web, or in the full-screen player of the mobile apps. When an episode has more than one transcript, you can switch between **Built-in**, **AI** and **Uploaded**.

![The Transcript tab on an episode page](/img/screenshots/episode-transcript.webp)

In the **Transcript** tab:

- **Find in transcript** highlights a word or phrase in the transcript. Press Enter (Shift+Enter) or use the arrows to move between matches.
- While the episode plays, the line being said is highlighted.
- Clicking a line's timestamp plays the episode from there.
- The highlighter beside a line makes a highlight or a [clip](./Clips.md) from it. See [Listening Notes](./ListeningNotes.md#highlighting-from-the-transcript).

Published transcripts are also stored on your server so you can [search inside them](./Search.md#searching-inside-transcripts). Transcripts published as PDF or Word files are skipped.

## Upload your own

You can add a transcript file to any podcast episode, for example one from the podcast's website or one you made yourself. AI doesn't have to be set up.

- **Web:** open the episode's **Transcript** tab and click **Upload a transcript**.
- **Mobile:** open the episode and tap **Upload transcript** below the description.

| Format | What you get |
| --- | --- |
| `.srt`, `.vtt` | Timed lines you can click to play from, highlighted while the episode plays. |
| `.txt` | Plain text, without times to click. |

Files can be up to 5 MB, in UTF-8, UTF-16 (with a byte order mark) or Western European (Windows-1252 / Latin-1) encoding. Anything that isn't text is refused, and so is an `.srt` or `.vtt` file without readable lines. Formatting such as `<i>` is removed.

- **Only you see your upload.** Other users of your server don't, and it doesn't change the podcast's own transcript or the AI one.
- It opens first when the episode has other transcripts as well.
- You can [search inside it](./Search.md#searching-inside-transcripts) like any other transcript.
- Each episode holds one upload of yours. **Replace uploaded transcript** swaps it for another file and **Remove uploaded transcript** deletes it. On the web they're in the **⋯** menu next to the transcript's other buttons.
- Unsubscribing from the podcast deletes your uploads for it.
- [Ad detection](../AI/AdDetection.md) doesn't use uploads. It needs the times of the AI transcript, which match your server's audio.

YouTube videos can't have uploaded transcripts, but they can have [AI ones](../AI/Transcription.md#youtube-videos). The mobile app only shows the upload button when the server is new enough.

## AI-generated transcripts

Even when a podcast doesn't publish its own transcript, Pinepods can **generate one with AI**
using the optional AI container — complete with a timecoded, clickable view. It's also the
foundation for [AI ad detection](../AI/AdDetection.md).

See **[AI Transcription](../AI/Transcription.md)** for how to set it up and use it. With a language model set up, you can also [get a summary or ask about an episode](../AI/AskYourLibrary.md).
