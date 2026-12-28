# Search by Meaning

[Ask your library](./AskYourLibrary.md) looks for the words of your question in the transcripts, and for a few others the language model suggests. That misses what was said in other words: "how do I deal with nasty comments?" doesn't find someone talking about "negative feedback" unless the model thinks of that phrase.

With search by meaning, questions also find passages that are about the same thing, whatever the words, and even when the podcast is in another language than the question. Words are still searched: names and exact phrases are found as before.

It's **off by default**. Nothing changes, and nothing is indexed, until an admin turns it on.

## Turning it on

You need the [`pinepods-ai` container](./Setup.md#1-run-the-pinepods-ai-container), up to date and connected. As an admin, open **Settings → AI** and turn on **Search transcripts by meaning**.

The container downloads a small model the first time (118 MB, plus 17 MB for its word list), and every transcript is indexed in the background, newest episodes first. The page shows how many are done. New transcripts follow within a minute or two, and a replaced one is indexed again.

You can use Pinepods as usual meanwhile. Until a transcript is indexed, questions find it by its words.

## What it costs

| | |
|---|---|
| **Database space** | About 40 MB for every 1,000 hours of podcasts with a transcript |
| **Memory in the AI container** | About 600 MB while indexing or answering, given back after the container's [idle time](./Setup.md#2-environment-variables) |
| **Memory on the Pinepods server** | A few MB, however large the library: transcripts are compared in small portions |
| **Indexing** | Uses up to 2 CPU cores and takes a break after every transcript. Depending on the CPU, 1,000 hours take from about an hour to several |
| **Each question** | Well under a second more, up to about a second with 10,000 hours |

It uses no vector database and no database extension: the index is a normal table, the same on PostgreSQL, MariaDB/MySQL and SQLite. No GPU is needed.

Indexing doesn't hold up transcription, ad detection or questions; they only share the CPU.

The index isn't part of [backups](../tutorial-basics/Backup-Restore.md), since it can be made again. After a restore, or a move to another database, it's rebuilt by itself.

## Turning it off

Turn the switch off and questions go by words only, exactly as before. You're asked whether to delete the index too. If you keep it, turning the feature back on only indexes what's new. **Delete index** removes it later.

If the AI container is down or too old, questions use words only, without an error. The settings page then says that it's waiting for the container.

## Who can find what

The same as without it: only transcripts of podcasts you follow. A transcript you [uploaded](../Features/Transcript.md#upload-your-own) is only found by you, and leaves the index when you replace or remove it.

The model runs in your container, so neither transcripts nor questions leave your server for it.

:::note How much better is it?
We tried 300 made-up questions on 1,000 hours of podcasts. For questions asked in other words than the podcast's, the right passage reached a local language model 85% of the time, up from 71% with words alone. For questions with a name in them it was 94%, up from 91%. It can also make one worse: 2 of the 300 lost the right passage, while 21 gained it.
:::

The model is [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) (MIT licence).

## API

`GET /api/data/semantic_search` tells an admin how far the index is, `POST` turns it on or off, and `DELETE` deletes the index. See the [API reference](/docs/API/reference/).
