# AI Ad Detection

Ad detection (sometimes called "ad removal") uses a language model to find **host-read ads
and sponsor segments** in an episode's transcript, then lets the player **automatically skip
past them** during playback. Nothing is cut from the audio file — detected ads are stored as
**skip ranges**, so it's non-destructive and reversible.

:::note Requires a language model
Ad detection needs an ad-detection LLM configured in **Settings → AI**, and transcription set
up, since it works from transcripts. Unlike transcription (which has a sensible default), ad
detection has **no default model** — you must pick one first. A remote model works without
[the AI container](./Setup.md); a local one runs inside it (see
[Setup → Pull a model](./Setup.md#pull-a-model)).
:::

## How it works

```
transcript  ──►  LLM labels ad spans  ──►  mapped to time ranges  ──►  player skips them
```

1. Ad detection reads the episode's **transcript** (so the episode must be transcribed
   first — if it isn't, Pinepods transcribes it automatically as part of the job).
2. The transcript is sent to the configured **LLM**, which labels which parts are ads.
3. Those are mapped back to precise **audio time ranges** using the transcript's timings and
   stored as **ad skip segments**.
4. During playback, clients **seek past** any active ad segment.

Because detection works from the transcript, results are approximate to within a few seconds
(the boundary of a spoken segment) — which is why skipping, rather than cutting, is the right
model, and why you can review and correct results (below).

## Turning it on

### Manually, per episode

On an episode's **Transcript** tab, click **Detect ads with AI** above the transcript. The job
runs (transcribing first if needed), and the tab shows its progress. You can leave the page. When it's
done, the detected ads appear there for review, or a message says that none were found. If it fails, the
reason is shown with a **Try again** button.

### Automatically, per podcast

In a podcast's settings:

1. Enable **Auto-transcribe new episodes** (ad detection needs a transcript).
2. Enable **Auto-detect ads on new episodes** — this option **unlocks only when
   auto-transcribe is on**.
3. Choose how detected ads behave:
   - **Skip detected ads automatically** — ads are skipped as soon as they're found.
   - **Require confirmation first** — ads are found but **not** skipped until you confirm
     them on the episode page.

**Which episodes** limits both options to episodes you add to your queue or play. See
[Only episodes in your queue](./Transcription.md#only-episodes-in-your-queue).

An admin can also turn on **Auto-detect ads on every podcast** in **Settings → AI** (see
[Automatic for every podcast](./Setup.md#automatic-for-every-podcast)). Every new transcript is
then scanned, and the option shows as on and locked in each podcast's settings.

## Seeing what was found

Once detection has run, the episode's page and the podcast's episode list show the result, on the
web and in the mobile app:

- **4 ads · 15:47**: how many ads are set to be skipped, and how long they are together. If your copy
  of the episode has different ads, the player [doesn't skip them](#troubleshooting).
- **4 ads to review**: ads waiting for you to confirm or deny them.
- **No ads found**: only on the episode's page.

Nothing is shown when detection hasn't run, or when you denied every ad it found.

## Reviewing detected ads

Open the episode's **Transcript** tab. Detected ad ranges are **highlighted** in the
transcript, and a **Detected ads** list above it (click to open) shows each range with **Confirm** / **Deny** buttons:

- **Confirm** — keep skipping this ad.
- **Deny** — a false positive; stop skipping it (you'll hear it).

Each row shows whether it's currently **Skipping** or **Kept**.

:::info Reviews are per-user
Detection runs **once per episode** and the ad ranges are shared across everyone subscribed
to that feed. But whether an ad is skipped — including your **Confirm/Deny** choices and the
auto-skip-vs-confirm setting — is **per user**. Your decisions never affect anyone else on
the server.
:::

## YouTube videos

Ad detection also works on YouTube videos, by hand or automatically through the channel's settings. You can use
it together with [SponsorBlock](../Features/YouTube.md#skipping-sponsors-sponsorblock), which relies on people
marking videos instead of AI:

- The player skips what either of them found. When both know the same ad, it's one jump.
- The **Detected ads** list shows both. SponsorBlock's entries are labelled **SponsorBlock** and have no
  Confirm/Deny buttons: they follow the categories you picked in your SponsorBlock settings.
- If you **Deny** an ad that AI found, SponsorBlock doesn't skip that part either.
- Neither needs the other. With SponsorBlock off you still get the ads AI found, and the other way round.

SponsorBlock is quick and exact for popular channels. AI fills in for videos nobody has marked.

## Choosing the model

Set this in **Settings → AI → Language model**:

- **Local (bundled)** — runs entirely on your server, inside the AI container. Fully private,
  but **slow on CPU** and needs a 2–4 GB model file and matching RAM. Good default choice for
  pull: `Qwen/Qwen2.5-3B-Instruct-GGUF` → `qwen2.5-3b-instruct-q4_k_m.gguf`.
- **Remote (OpenAI-compatible)** — point at an external endpoint such as
  [Ollama](https://ollama.com/) or an OpenAI-style cloud API. Usually **much faster**. No AI
  container needed.
- **Remote (Anthropic-compatible)** — point at an [Anthropic Messages
  API](https://docs.anthropic.com/en/api/messages) endpoint (Anthropic itself, or providers
  that expose that format). No AI container needed.

OpenAI's own API (`https://api.openai.com/v1`) works with its reasoning models too: Pinepods
sends them `max_completion_tokens` instead of `max_tokens`, and if a model refuses Pinepods'
low temperature, asks again with the model's default.

:::warning Remote endpoints send transcript text out
With either remote option, the episode's **transcript text is sent to that service**. Local
keeps everything on your server.
:::

### Example: z.ai (GLM models)

[z.ai](https://z.ai/) sells GLM access in two forms, and they use **different** endpoints:

| Your z.ai plan | Backend | Endpoint URL | Model |
| --- | --- | --- | --- |
| **GLM Coding Plan** (subscription) | **Remote (Anthropic-compatible)** | `https://api.z.ai/api/anthropic` | `glm-4.6` |
| **General API** (pay-as-you-go balance) | **Remote (OpenAI-compatible)** | `https://api.z.ai/api/paas/v4` | `glm-4.5` |

If you have the **Coding Plan**, you *must* use the Anthropic-compatible backend — the
OpenAI-style `paas/v4` API returns "insufficient balance" because the plan's quota lives on
the Anthropic endpoint. Put your z.ai API key in the **API key** field either way.

Ad detection just classifies transcript text, so a cheaper/faster model tier is usually
plenty — you don't need a provider's largest model.

See [Setup](./Setup.md#3-the-ai-settings-page) for how to pull a local model or configure a
remote endpoint.

## Client support

| Client | Ad skipping |
| --- | --- |
| **Web** | ✅ Supported |
| **Mobile (iOS/Android)** | ✅ Supported |

## Accuracy expectations

LLM ad detection is good but not perfect — host-read sponsorships blend into normal content,
and boundaries land on spoken-segment edges (a few seconds of precision). That's exactly why
Pinepods gives you **per-user Confirm/Deny** and a **"require confirmation first"** mode:
treat auto-skip as a helpful default you can correct, not a guarantee.

## Troubleshooting

- **"Ad removal: Not configured".** You haven't chosen an ad-detection model yet. Pull a
  local model or configure a remote endpoint in Settings → AI, then Save.
- **The Detect ads button is missing.** No ad-detection model is ready. A local model needs
  the AI container connected (check `PINEPODS_AI_URL`); a remote one needs its URL and model
  saved in Settings → AI.
- **Auto-detect can't be enabled.** Turn on **Auto-transcribe** for that podcast first.
- **It's very slow / high memory.** Local CPU inference on a multi-GB model is demanding.
  Prefer a remote (e.g. GPU-backed Ollama) endpoint for speed. Local detections run one at a
  time; others wait their turn.
- **The AI container restarts with "Illegal instruction".** Images before 0.9.3 were built for
  newer CPUs than some hosts have. Update the image. If it still happens, the CPU lacks AVX2
  (see [CPU requirements](./Setup.md#cpu-requirements)); use a remote endpoint instead.
- **Some ads aren't skipped.** Many podcasts insert different ads every time the episode is
  fetched, so ad times only fit the copy they were found on. Players skip ads only on the
  matching server download, or a stream of the same length. Turn on server auto-download for
  podcasts with ad detection for the most reliable skipping.
