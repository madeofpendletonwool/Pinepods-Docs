# Search by Meaning

[Ask your library](./AskYourLibrary.md) looks for the words of your question in the transcripts, and for a few others the language model suggests. That misses what was said in other words: "how do I deal with nasty comments?" doesn't find someone talking about "negative feedback" unless the model thinks of that phrase.

With search by meaning, questions also find passages that are about the same thing, whatever the words, and even when the podcast is in another language than the question. Words are still searched: names and exact phrases are found as before.

It also shows you what's related, on the web and in the app:

- **Related moments**: when you [search inside transcripts](../Features/Search.md), moments that are about your search without having its words are listed below the results, with a button to play from there. There's nearly always something that comes closest, so some may be off.
- **More like this**: an episode's page lists other episodes of your podcasts that are about the same. Episodes you hid aren't suggested. It needs a transcript of both, and shows nothing when no episode is close enough, which is common in a small library.

It's **off by default**. Nothing changes, and nothing is indexed, until an admin turns it on.

## Turning it on

You need the [`pinepods-ai` container](./Setup.md#1-run-the-pinepods-ai-container), up to date and connected, or [another server for the model](#another-embedding-model). As an admin, open **Settings → AI** and turn on **Search transcripts by meaning**.

The container downloads a small model the first time (118 MB, plus 17 MB for its word list), and every transcript is indexed in the background, newest episodes first. The page shows how many are done. New transcripts follow within a minute or two, and a replaced one is indexed again.

You can use Pinepods as usual meanwhile. Until a transcript is indexed, questions find it by its words.

## Only some podcasts

By default every podcast with transcripts is indexed. To save space or time, set **Podcasts to index** to **Only chosen podcasts**. What's indexed of all others is then deleted.

Everyone can now choose their podcasts: open a podcast's settings and turn on **Search transcripts by meaning** (in the app: the podcast's menu → **AI features**). A podcast is indexed once anyone who follows it chose it, and is then found by everyone who follows it. A transcript you uploaded only depends on your own choice.

Questions still search all of your podcasts by their words.

## What it costs

These are the numbers for the container's own model.

| | |
|---|---|
| **Database space** | About 40 MB for every 1,000 hours of podcasts with a transcript |
| **Memory in the AI container** | About 600 MB while indexing or answering, given back after the container's [idle time](./Setup.md#2-environment-variables) |
| **Memory on the Pinepods server** | A few MB, however large the library: transcripts are compared in small portions |
| **Indexing** | Uses up to 2 CPU cores and takes a break after every transcript. Depending on the CPU, 1,000 hours take from about an hour to several |
| **Each question or search** | Well under a second more, up to about a second with 10,000 hours |

It uses no vector database and no database extension: the index is a normal table, the same on PostgreSQL, MariaDB/MySQL and SQLite. No GPU is needed.

Indexing doesn't hold up transcription, ad detection or questions; they only share the CPU.

The index isn't part of [backups](../tutorial-basics/Backup-Restore.md), since it can be made again. After a restore, or a move to another database, it's rebuilt by itself.

## Another embedding model

The model can also run on any server with an OpenAI-compatible `/embeddings` endpoint: Ollama, LM Studio, llama.cpp or vLLM on your network, or a provider. Under **Where the model runs**, choose **OpenAI-compatible server** and fill in:

- **Server address**, with the API version, like `http://192.168.1.20:11434/v1`. An address in your own network has to be in the [trusted networks](../tutorial-extras/TrustedNetworks.md) first.
- **API key**, if the server needs one. It's stored encrypted.
- **Embedding model**. This isn't the language model that answers your questions: chat models don't make embeddings, and Anthropic has none, so it's set up on its own.
- **Dimensions**, only for models that can shorten their vectors. The index grows with them: about 0.1 MB for every 1,000 hours and dimension, so 1,536 dimensions take 150 MB where the container's 384 take 40.

Pinepods tries the server before saving. For E5, Nomic, EmbeddingGemma, Qwen3, mxbai and Arctic 2 models it adds the prefixes they need by itself.

:::warning Your transcripts are sent there
The full text of **every indexed transcript** goes to that server, including transcripts your users uploaded, and so does **every question and transcript search**. Providers may charge for it. With [only chosen podcasts](#only-some-podcasts), the others aren't sent.
:::

Vectors of different models can't be compared. When you change the model, Pinepods asks first, then deletes the index and makes a new one. The same model at another address keeps it.

## Turning it off

Turn the switch off and questions go by words only, exactly as before. You're asked whether to delete the index too. If you keep it, turning the feature back on only indexes what's new. **Delete index** removes it later.

If the AI container or the server is down, questions use words only, without an error, and no related moments are shown. **More like this** only needs the index. The settings page then says what's wrong.

## Who can find what

The same as without it: only transcripts of podcasts you follow. A transcript you [uploaded](../Features/Transcript.md#upload-your-own) is only found by you, and leaves the index when you replace or remove it.

The container's model keeps transcripts and questions on your server. [Another server](#another-embedding-model) gets all of them.

:::note How much better is it?
We tried 300 made-up questions on 1,000 hours of podcasts. For questions asked in other words than the podcast's, the right passage reached a local language model 85% of the time, up from 71% with words alone. For questions with a name in them it was 94%, up from 91%. It can also make one worse: 2 of the 300 lost the right passage, while 21 gained it.
:::

The model is [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) (MIT licence).

## API

`GET /api/data/semantic_search` tells an admin how far the index is, `POST` turns it on or off, and `DELETE` deletes the index. `POST /api/data/semantic_search/model` changes the model, and `/api/data/podcast_semantic_search` chooses a podcast. `/api/data/transcripts/related` and `/api/data/transcripts/similar_episodes` find what's related. See the [API reference](/docs/API/reference/).
