# Ask Your Library

Ask a question about what was said in your podcasts, like "Who talked about sourdough starters?", and get a short answer. Every part of it links to the episode and the moment it comes from, so you can listen for yourself. The same model writes episode summaries, catches you up on a podcast, and reminds you where you were in an episode.

:::note When it's there
This needs AI switched on and a language model that answers. Transcription alone isn't enough. An admin sets one up under **Settings → AI → Language model**: the same model as for [ad detection](./AdDetection.md#choosing-the-model), local or remote.

Whenever that isn't the case (AI is switched off, nothing is set up, or the AI container or service is down) nothing on this page exists for anyone: no buttons, no page, and no work on the server. If it goes away while you have the page open, the page closes. It isn't available on [public demo servers](../tutorial-basics/environment-variables.md#public-demo-mode) either.
:::

## Asking

Open **Ask your library** in the sidebar (web) or the account menu (mobile), or start from:

- **Search**: ask what you typed instead of searching for the words
- **a podcast's page**: **Ask about this podcast**
- **an episode's page**: **Ask about this episode**, if it has a transcript

To ask about a single podcast, choose it from **All podcasts** below the question: type part of its name (or, on the web, its author) to find it.

The best matching moments show up under **Matches so far** while the answer is still being written, and you can play them right away. Then comes the answer, which is checked against the transcripts once more, so a sentence can still disappear. After an answer, type a follow-up such as "and when was that?"; the last three questions are taken into account.

Tap a time in the answer, or under **Where it was said**, to play the episode from there. A transcript without times still shows the words, but can't be played from.

Tap the episode or the podcast to open its page. Next to each quote you can also keep it:

- **Make clip** (scissors) saves that part of the episode as a [clip](../Features/Clips.md) and opens it, so you can adjust its ends, name it or share it.
- **Add note** opens a [highlight](../Features/ListeningNotes.md) with the times filled in. Add your own words or save it as it is. A quote without times becomes a note on the whole episode, with the words in it.

A button is coloured when that part already has a clip or note, and opens it. Everything you keep is also on the **Notes & clips** page.

Leaving the page doesn't stop the question. The answer will be under **Earlier questions**.

### What gets searched

Only episodes of podcasts you follow that have a transcript: the podcast's own, an AI one, or [your upload](../Features/Transcript.md#upload-your-own). See [Searching inside transcripts](../Features/Search.md#searching-inside-transcripts) for how transcripts get there. YouTube videos aren't included.

Pinepods lets the model suggest search words that fit your question, looks for those and your own words in the transcripts, and gives the model the best passages. Unless an admin turned on [search by meaning](./SearchByMeaning.md), this works by words: if it finds nothing, ask again with words that were likely said. The answer may use nothing else but those passages. If the passages don't answer the question, it says that nothing was found, and doesn't guess.

:::warning It can be wrong
Transcripts have mistakes and models misread them. Pinepods makes sure that every source was really given to the model, leaves out any sentence without one, and has the model compare each sentence with its source once more. That catches a lot, not everything. Small local models get things wrong more often than large ones, for example who said something. Tap the time and listen.
:::

## Episode summaries

An episode with a transcript has a **Summary** part on its page (a tab in a phone's browser). **Summarise** writes a few sentences and up to eight key points, each with its time.

A summary is written once and kept. If it came from the podcast's own transcript or an AI one, other followers of the podcast see it too. One made from a transcript **you uploaded** is only for you, and is deleted when you replace or remove the upload, or unsubscribe.

## Where was I?

When you go on with an episode you haven't played for a few days, Pinepods can remind you what you'd already heard. Playing starts as usual, and a card by the player asks whether you want a recap. Tap **Recap** to get:

- a sentence or two on what the episode was about, and what was being talked about just before you stopped
- a few moments to go back to, each with its time, and a way back to where you were

**It never gives away what's next.** Only the part of the transcript before the place you stopped is read, the last five minutes of it in full. If the copy on your server differs from the one that was transcribed, for example because of other ads, it stops two minutes earlier to be safe.

Close the card and it stays away until you start the episode again. **Don't offer recaps** on the card turns them off everywhere.

### Choosing when

Each user decides under **Settings → Playback**, and the choice applies on the web and in the mobile apps. It's only there while there's a language model.

| Setting | Choices | Default |
|---|---|---|
| **Where was I?** | **Off**, **Ask me**, or **Show automatically**, which starts writing the recap as soon as you go on with the episode | Ask me |
| **Offer a recap after** | 1 day, 3 days, 1 week or 2 weeks without playing the episode | 3 days |

With **Ask me**, nothing is sent to a model until you tap **Recap**.

### When there's no offer

- the episode has no transcript with times, or one that comes in a single piece
- you heard less than five minutes, have less than two minutes left, or finished it
- you started it from a chosen moment, such as a search result
- you listened offline on this device and the server doesn't know yet
- YouTube videos, CarPlay and Android Auto

A recap is only for you. It isn't stored in the database: the server remembers it for up to a day, or until it restarts.

## Catch me up

**Catch me up** on a podcast's page shows the five newest episodes you haven't played, with their summaries. **Summarise** writes the missing ones. Episodes without a transcript are listed without a summary.

## Privacy

- **Your questions are yours.** Other users can't see them, and Pinepods doesn't show them to admins. They're kept in your server's database, so whoever runs the server could still read them there. Questions and passages aren't written to the log.
- **Deleting:** delete one conversation or **Delete all** on the Ask page. Answers are deleted with their questions. They're also removed with your account.
- **Where the text goes:** with a **local** model, nothing leaves your server. With a **remote** one, your question, the last few questions and answers of the conversation, and the matching transcript passages are sent to that service. For a summary or chapters that is most of the transcript, for a [recap](#where-was-i) only what comes before the place you stopped. The page says so before you ask.
- [Search by meaning](./SearchByMeaning.md) runs in your own AI container, so nothing leaves the server for it, unless an admin set up [another embedding model](./SearchByMeaning.md#another-embedding-model). That server gets every question and all indexed transcripts.
- A transcript you uploaded is only used for your own questions and summaries. With a remote model, its passages are sent to that service too.
- If you unsubscribe from a podcast, older answers no longer show its episodes or quotes. The sentences of the answer itself stay until you delete the conversation.

## How long it takes

Searching takes about a second, even with thousands of transcripts; the rest is waiting for the model. A remote model or a GPU usually answers in seconds. The local model runs on the CPU: expect one to several minutes for a question, and longer for the summary of a long episode. Local jobs run one at a time. Ad detection of a long episode lets questions in between its parts.

- Each user can have one question running at a time.
- A single step may take 20 minutes with the local model and 5 with a remote one. Waiting for others doesn't count.
- Each user can ask **40** questions, summaries, recaps and sets of chapters an hour. Change it with `ASK_LIMIT_PER_HOUR` on the Pinepods server; `0` removes the limit.
- With many people waiting, the server asks you to try again later.

:::tip Remote Ollama models
Pinepods sends up to about 14,000 tokens at once. Ollama cuts off what doesn't fit its context length, without saying so, and answers get worse. Set `OLLAMA_CONTEXT_LENGTH=16384` or more on the Ollama server.
:::

## API

The endpoints are under `/api/data/ask` and act for the user whose API key makes the call. While a question is running, `so_far` in `/api/data/ask/{ask_id}` has the matching moments, then a draft of the answer. The endpoints answer `503` while there's no language model. See the **ask** section of the [API reference](/docs/API/reference/).
