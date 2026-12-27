# AI Transcription

Pinepods can generate a **timecoded transcript** for any episode or YouTube video with Whisper
speech-to-text, run in the [AI container](./Setup.md) or on an external transcription
server. This is separate from **built-in** transcripts that some podcasts publish in their
feed — both show up in the same place.

:::note Requires the AI container or a transcription server
Transcription needs either `pinepods-ai` running with `PINEPODS_AI_URL` set, or an
[external transcription server](#using-an-external-transcription-server). Without one, the
transcription controls are hidden. See [Setup](./Setup.md).
:::

## Ways to transcribe

### Manually, per episode

On an episode's page, open the **Transcript** tab and click **Generate with AI**. A job is
queued and you'll see live progress (transcribing a long episode takes a while on CPU). When
it's done, the transcript appears in the tab.

- You don't need to have downloaded the episode first — the server fetches the audio
  temporarily, transcribes it, and cleans up.
- You can **Regenerate** at any time to replace an existing AI transcript.

### Several episodes at once

On a podcast's page, click **Select**, tick the episodes, and click **Transcribe**. They're
transcribed one at a time, and each waits in the
[Activity panel](../tutorial-extras/SettingUpNotifications.md#the-activity-panel) as **Queued**;
click a queued episode's **×** to cancel it before it starts. Episodes that already have an AI
transcript are skipped. The selection stays, so you can add the same episodes to a
[collection](../Features/Collections.md) afterwards. The mobile app has the same **Transcribe**
action in a podcast's select mode.

### Automatically, per podcast

In a podcast's settings, turn on **Auto-transcribe new episodes**. From then on, new
episodes for that podcast are transcribed automatically as they arrive.

- It's **opt-in per podcast**, unless an admin turns on **Auto-transcribe every podcast**
  (see [Automatic for every podcast](./Setup.md#automatic-for-every-podcast)). Then every
  podcast's option shows as on and locked.
- It only affects **new** episodes going forward, not your back catalog.

### Only episodes in your queue

If you don't listen to everything a podcast publishes, set **Which episodes** (shown once
**Auto-transcribe new episodes** is on) to **Only episodes added to the queue**. In the mobile
app, it's the **Only queued episodes** switch in the podcast's AI settings. New episodes are
then left alone until one of them is queued.

- Every way into the queue counts: adding an episode on web or mobile, adding several at once,
  the podcast's auto-queue, and **playing** an episode, since that puts it in the queue. An
  episode played from a playlist, or in a podcast with auto-play-next on, may not enter the
  queue; it isn't transcribed then.
- Queueing back-catalog episodes works too.
- The setting also covers **Auto-detect ads**. Ad times only fit the copy they were found on,
  so when ads are wanted the episode is first **downloaded to your server** and transcribed
  from that copy. With server downloads turned off, it is transcribed from the stream.
  [Keep Latest Downloads](../Features/Downloads.md#keep-latest-downloads) doesn't count or
  remove these downloads.
- Each episode is processed once. Queueing it again, or another user queueing it, doesn't
  repeat the work.
- Episodes already in the queue when you turn this on aren't processed. Remove
  one and add it again to have it done.
- Adding to the queue is as fast as before. The work runs in the background, one episode at a
  time, and shows in the
  [Activity panel](../tutorial-extras/SettingUpNotifications.md#the-activity-panel).

If two users want different things for the same podcast, an episode is processed as soon as
either setting asks for it.

### YouTube videos

Videos work like episodes: **Generate with AI** on the video's page, and **Auto-transcribe new episodes** in
the channel's settings. Pinepods uses the audio it already keeps for playing the video, and fetches it from
YouTube when it isn't there.

- The videos a channel has when you subscribe aren't transcribed automatically, only those that come out later.
- If several people on your server follow the channel, a video is transcribed once and they all get the result.
- Transcripts of videos aren't part of [search](../Features/Search.md#searching-inside-transcripts) or
  [Ask your library](./AskYourLibrary.md) yet.

## Reading the transcript

The **Transcript** tab shows the transcript as **timecoded segments**. Each line is
timestamped, and **clicking a timestamp jumps the player** to that point — handy for
skimming or finding a specific moment.

If an episode has both a **built-in** (feed-provided) transcript and an **AI-generated** one,
a small source selector lets you switch between them.

The tab also has a **find** box, and AI transcripts can be searched across your whole library:
see [Searching inside transcripts](../Features/Search.md#searching-inside-transcripts).

## Downloading the transcript

Transcripts are kept in the Pinepods database, not as files next to the audio. To get one as a
file, open the episode's **Transcript** tab and click **SRT**, **VTT** or **TXT** beside
**Download transcript**:

- **SRT** and **VTT** are subtitle files with a timestamp for every line, for video players and
  subtitle tools.
- **TXT** is the plain text.

In the mobile apps, tap **Export transcript** in the episode's AI section and pick a format; the
share sheet lets you save the file or send it to another app. Only AI transcripts can be
downloaded this way; a podcast's own transcript is already a file on its website.

Scripts can fetch the same files from
`GET /api/data/episode_transcript_export?episode_id=…&user_id=…&format=srt|vtt|txt` with your
API key in the `Api-Key` header.

## How it works (and what's shared)

- Transcripts are **content-level**: a given episode is transcribed **once**, and the result
  is shared across everyone subscribed to that feed on your server. It isn't redone per user.
- The transcript is stored in the Pinepods database, so it's instantly available on later
  visits without re-running Whisper.
- Both the full text and per-segment timings are stored, which is what powers the timecoded
  view — and what [ad detection](./AdDetection.md) uses to map detected ads back to precise
  time ranges.

## Using an external transcription server

Instead of the AI container, Pinepods can send audio to any server with an OpenAI-style
`/audio/transcriptions` endpoint: [Speaches](https://speaches.ai/), faster-whisper-server,
whisper.cpp's server, OpenAI, Groq and others. In **Settings → AI**, set
**Transcription backend** to **OpenAI-compatible server** and fill in:

| Field | What to enter |
| --- | --- |
| **Server URL** | The base URL including the API version, e.g. `http://whisper:8000/v1` or `https://api.openai.com/v1`. Pinepods posts to `<URL>/audio/transcriptions`. |
| **API key** | Optional. Sent as a bearer token; stored encrypted and never shown back. |
| **Model** | The server's model name, e.g. `whisper-1` for OpenAI or `Systran/faster-whisper-small` for Speaches. |
| **Language** | Optional ISO-639-1 code such as `en` or `de`. Blank lets the server detect it. |
| **Chunk length** | Seconds of audio per request, 10–780 (default 600). Pinepods cuts the audio at a pause near each chunk end. Every allowed length fits OpenAI's 25 MB upload limit; lower it if another server rejects large uploads. |
| **Episodes at once** | How many episodes to send together when you transcribe several, 1–8 (default 1). Check what your service allows; hosted ones often limit requests. |

Pinepods decodes the audio itself and sends it in chunks, so episodes of any length work.
With a cloud service, the episode's audio is sent to that service.

## Choosing a model

With the AI container, the Whisper model is set in **Settings → AI → Models**. Trade-offs:

| Model | Speed | Accuracy | Notes |
| --- | --- | --- | --- |
| `tiny` / `base` | Fastest | Lower | `base` is the default; great for most uses |
| `small` / `medium` | Slower | Higher | Noticeably better on tricky audio |
| `large-v3` | Slowest | Best | Heavy; best with a GPU |

The first time a model is used it downloads automatically and is cached on the `/models`
volume.

## Tips & troubleshooting

- **It's slow.** That's expected on CPU. A one-hour episode can take many minutes. Use a
  smaller model, or a GPU-enabled setup, if speed matters.
- **The button is missing.** No transcription backend is ready. With the AI container,
  check `PINEPODS_AI_URL` and that the sidecar is healthy (Settings → AI shows the
  connection status). With an external server, check that its URL and model are saved in
  Settings → AI.
- **Nothing transcribes automatically.** Auto-transcribe is off by default; enable it per
  podcast, or for every podcast in Settings → AI.
- **Several episodes at once.** When you transcribe several, they run one at a time and the
  rest wait their turn. With an external server, raise **Episodes at once** in Settings → AI. A job cut off by a restart is marked
  failed and can be started again; automatic jobs retry once on their own.
- **`libcublas.so.12` not found.** You set `WHISPER_DEVICE: "cuda"` on the CPU image. Use the
  `-cuda` image (see [GPU acceleration](./Setup.md#gpu-acceleration)).
