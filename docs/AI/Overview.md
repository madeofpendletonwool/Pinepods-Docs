# AI Features Overview

Pinepods has an **optional** set of AI features. They run in a separate, self-hosted
container called **`pinepods-ai`**, or on external services you already have, or a mix of
both. Today they cover:

- **Transcription** — turn an episode's audio into a searchable, timecoded transcript
  using [Whisper](https://github.com/openai/whisper) speech-to-text.
- **Ad detection ("ad removal")** — use a language model to find host-read ads and
  sponsor segments in an episode's transcript, then let the player automatically skip
  past them.
- **[Ask your library](./AskYourLibrary.md)**: ask questions about what was said in your podcasts, get
  episode summaries, and a recap when you go back to an episode after a break, with links to the moments
  they come from.
- **[Search by meaning](./SearchByMeaning.md)**: let those questions also find what was said in other words, or in
  another language.
- **[Chapters](../Features/Chapters.md#make-chapters-with-ai)**: divide an episode into chapters when the podcast
  doesn't publish any.

The `pinepods-ai` container follows the "optional sidecar" pattern (similar to Immich's
machine-learning container): a stand-alone service that the main Pinepods server talks to
over HTTP. You don't need it if you use external services for both:

| Feature | With the `pinepods-ai` container | Without it |
| --- | --- | --- |
| Transcription | Whisper inside the container | An OpenAI-compatible transcription server: [Speaches](https://speaches.ai/), faster-whisper-server, whisper.cpp's server, OpenAI, Groq… |
| Ad detection, questions, summaries, recaps and chapters | A local model inside the container, or a remote LLM | A remote LLM: OpenAI-compatible (Ollama, OpenAI…) or Anthropic-compatible |
| Search by meaning | A small model inside the container | An OpenAI-compatible server with an embedding model |

:::note Everything here is optional and off by default
Until an admin sets up the container or an external service, none of these features appear
for users, and Pinepods works exactly as before. Nothing is transcribed or scanned for ads
unless someone opts in: per episode, per podcast, or, by an admin, for every podcast.
:::

## How it fits together

```
┌────────────┐        ┌──────────────────┐        ┌───────────────┐
│  Pinepods  │  HTTP  │   pinepods-ai    │        │  Model files  │
│  server    │ ─────► │  (Whisper + LLM) │ ◄────► │  /models vol  │
└────────────┘        └──────────────────┘        └───────────────┘
       ▲                        │
       │ shared, read-only      │ reads downloaded audio
       └── downloads volume ────┘
```

- The **Pinepods server** decides *what* to process and stores the results (transcripts,
  ad time-ranges) in its own database.
- The **`pinepods-ai` container** is stateless. It loads the models you've chosen, reads
  audio from a shared read-only mount of your downloads directory, and returns results.
- **Models** (Whisper weights, local LLM files) live on a persistent `/models` volume so
  they aren't re-downloaded on every restart.

## What you'll need

- Either the **`pinepods-ai` container** running and reachable from the main server
  (see [Setup](./Setup.md)), or external services set up in **Settings → AI**
  (see [Without the AI container](./Setup.md#without-the-ai-container)). For the container,
  use the regular image, or the larger `-cuda` image if you have an NVIDIA GPU (see
  [Which image?](./Setup.md#which-image)).
- For **transcription**: with the container, nothing extra: a sensible Whisper model
  (`base`) is the default and downloads automatically on first use. Without it, the address
  of an OpenAI-compatible transcription server.
- For **ad detection**: a language model. You either **pull a small local model** into the
  container, or point Pinepods at a **remote endpoint** (for example
  [Ollama](https://ollama.com/)). See [Ad Detection](./AdDetection.md).

## Privacy & data

The AI container is **fully self-hosted**: with it, audio and transcripts never leave your
server. External services are your choice: with an external transcription server, episode
audio is sent to it, and with a remote language model, transcript text is sent to it, along with
the questions people [ask](./AskYourLibrary.md#privacy).
Both stay on your network if the service runs there.

## A note on performance

These features are CPU-heavy. On a typical CPU-only host, transcribing a one-hour episode
can take **many minutes**, and local ad detection adds an LLM pass on top of that. This is
normal. If you have a GPU or an existing [Ollama](https://ollama.com/) server, you can make
things dramatically faster — see [Setup](./Setup.md).

## Next steps

- **[Setup](./Setup.md)** — deploy the container, environment variables, and the AI
  Settings page.
- **[Transcription](./Transcription.md)** — generate and read transcripts.
- **[Ad Detection](./AdDetection.md)** — detect and skip ads.
- **[Ask Your Library](./AskYourLibrary.md)** — questions, summaries, recaps and catching up.
- **[Search by Meaning](./SearchByMeaning.md)** — find what was said in other words.
