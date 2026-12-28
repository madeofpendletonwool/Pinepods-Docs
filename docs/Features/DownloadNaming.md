# Naming Downloads

An admin can choose the folders and file names of [server downloads](./Downloads.md#server-downloads), so other players and media servers find them the way they expect. It's under **Settings → Downloads → Names of server downloads**.

A name is written as a template. Text stays as it is, a `/` starts a folder, and variables in `{ }` are filled in for each episode:

```text
{podcast}/{date} - {title}
```

makes `The Daily Show/2026-03-09 - Pilot.mp3` in the downloads folder.

You don't have to write one yourself: pick a ready-made one under **Start from**, and click variables to add them where the cursor is. The preview shows what the template makes of episodes from your own podcasts, including ones with long titles, unusual characters or no episode number. If there's a mistake, it says what and marks where.

A new template applies to downloads from then on. Existing ones keep their names until you [rename them](#renaming-existing-downloads).

## Ready-made templates

| Name | Template |
|---|---|
| **PinePods default** | `{podcast:plain}/{date}_{title:plain}_{user_id}_{id}` |
| **Date and title** | `{podcast}/{date} - {title}` |
| **Plex, Jellyfin and Emby** | `{podcast}/[Season {season:02}/]{podcast} - [S{season:02}E{episode:02} - ]{title}` |
| **Audiobookshelf** | `{podcast}/{title}` |
| **A folder for each year** | `{podcast}/{year}/{date} - {title}` |
| **A folder for each season** | `{podcast}/[Season {season}/][{episode:02} - ]{title}` |
| **Numbered from the oldest** | `{podcast}/{track:04} - {title}` |
| **Everything in one folder** | `{podcast} - {date} - {title}` |

The default is how Pinepods always named downloads. If you never change it, nothing changes.

## Variables

| Variable | What it is | Example |
|---|---|---|
| `{podcast}` | Name of the podcast | `The Daily Show` |
| `{podcast_author}` | Author of the podcast | `Some Network` |
| `{title}` | Title of the episode | `Pilot` |
| `{date}` | Date it was published | `2026-03-09` |
| `{year}` `{month}` `{day}` | Parts of that date | `2026` `03` `09` |
| `{season}` | Season number, if the feed has one | `2` |
| `{episode}` | Episode number, if the feed has one | `7` |
| `{track}` | [Place in the podcast](#track-numbers), counting from the oldest | `19` |
| `{type}` | `bonus` or `trailer`; missing for normal episodes | `bonus` |
| `{duration}` | Length | `1h02m` |
| `{download_date}` | Date it was downloaded | `2026-12-01` |
| `{id}` | The episode's ID in Pinepods | `812` |
| `{guid}` | The episode's ID in its feed | `a1b2-c3d4` |
| `{podcast_id}` | The podcast's ID in Pinepods | `14` |
| `{username}` | Who downloaded it | `sam` |
| `{user_id}` | ID of who downloaded it | `3` |

The file ending (`.mp3`) is added for you. `{podcast}` and `{podcast_author}` are what the user who downloads the episode sees, so if they edited the podcast's details, their version is used. If a feed has no dates, `{date}`, `{year}`, `{month}` and `{day}` use the day of the download.

`{season}`, `{episode}` and `{type}` come from the feed. After you update to the first version with this feature, they fill in the next time each podcast refreshes.

## Changing how a variable is written

Options follow the name after a `:`. You can use several, and they apply from left to right.

| Option | For | What it does | Example |
|---|---|---|---|
| a number | numbers | Adds zeros in front to reach that many digits | `{episode:03}` → `007` |
| a date format | `{date}`, `{download_date}` | Writes the date your way, see below | `{date:DD MMM YYYY}` → `09 Mar 2026` |
| `minutes`, `seconds` | `{duration}` | The length as one number | `{duration:minutes}` → `62` |
| `lower`, `upper` | all | Lowercase or uppercase | `{title:upper}` → `PILOT` |
| `slug` | all | Lowercase words joined with dashes | `{podcast:slug}` → `the-daily-show` |
| `truncate(n)` | all | At most `n` characters | `{title:truncate(60)}` |
| `replace(a,b)` | all | Replaces `a` with `b`; `b` can be empty | `{title:replace( ,_)}` |
| `plain` | all | Turns everything but letters, digits, spaces, `-` and `_` into `_`, as the default does | `{title:plain}` |

A number or a date format comes before the other options, such as `{date:MMMM YYYY:lower}`.

Date formats are made of these; other punctuation stays as it is, except characters [file names can't have](#what-pinepods-takes-care-of):

| | |
|---|---|
| Year | `YYYY` 2026, `YY` 26 |
| Month | `MMMM` March, `MMM` Mar, `MM` 03, `M` 3 |
| Day | `DD` 09, `D` 9 |
| Weekday | `dddd` Monday, `ddd` Mon |
| Time | `HH` hour, `mm` minutes, `ss` seconds |

## When something is missing

Many episodes have no season or number. There are two ways to deal with that:

**Optional parts** go in `[ ]`. The whole part is left out when a variable in it has no value:

```text
{podcast}/[S{season:02}E{episode:02} - ]{title}
```

gives `S02E07 - Pilot.mp3`, or just `Pilot.mp3` without a season or number. Optional parts can hold folders (`[Season {season}/]`) and other optional parts: `[[S{season}]E{episode} ]{title}` drops only the season if that's all that is missing.

**Something else** goes after a `|`: `{season|0}` writes `0` without a season. It can be text or another variable, such as `{podcast_author|{podcast}}`.

A variable with neither is left empty.

## Special characters

To use one of `{ } [ ] ( ) | , :` or `\` as text, put a `\` in front of it: `{title} \[{id}\]` gives `Pilot [812].mp3`. Outside of `{ }`, only `{ } [ ]` need it. The characters `\ : * ? " < > |` can't be in file names, so a template can't add them.

<details>
<summary>The full grammar</summary>

```text
template  = (text | "/" | variable | section)*
variable  = "{" name (":" option)* ("|" fallback)? "}"
section   = "[" (text | "/" | variable | section)* "]"
fallback  = (text | variable)*
option    = date format | digits | word | word "(" argument ("," argument)* ")"
```

A template can have 500 characters, 10 folders, and 5 parts inside each other.

</details>

## What Pinepods takes care of

- **Names work everywhere.** Characters that Linux, macOS, Windows or a network share can't store are replaced or left out: `Part 1: Yes/No?` becomes `Part 1 - Yes-No`. Letters from every language and emoji stay. Names Windows reserves, such as `CON`, get a `_` in front.
- **Titles never make folders.** Only a `/` in the template does, and files always stay inside the downloads folder.
- **Long names are shortened** to what file systems allow, by cutting the longest value. The rest of the name stays.
- **Nothing is overwritten.** If another episode or file already has the name, the episode's ID is added: `News (812).mp3`. Names that only differ in upper and lower case count as the same, since they are on Windows and macOS.
- **Users share files.** If two users download the same episode and the template gives both the same name, there is one file. It goes when the last of them deletes their download. Add `{username}` to give every user their own.

## One podcast at a time

Under **Podcasts with their own naming**, give a podcast its own template, for example a season folder for the one show that has seasons. It applies to everyone who follows that feed. Removing it names the podcast like the rest again.

## Renaming existing downloads

**Rename existing downloads → Preview** lists what would be renamed, from what to what, and what can't be. Nothing changes until you click **Rename**. It then runs in the background, and the [Activity panel](../tutorial-extras/SettingUpNotifications.md#the-activity-panel) shows how far it is.

- Covers and metadata files move with their episode, and `folder.jpg` moves to the podcast's new folder. Folders left empty are removed. Folders with anything else in them stay.
- Downloads whose file is missing are skipped and keep their entry, in case the folder just isn't mounted.
- Episodes being transcribed at that moment are skipped. Run it again later to catch them.
- You can keep listening while it runs.
- If the server stops halfway, it finishes or takes back the file it was working on when it starts again. Run the rename again for the rest.
- A backup made before the rename has the old names. If you restore one, those downloads count as missing until the files have their old names again.
- To go back, pick **PinePods default**, save, and rename again.

Other programs that look at the folder, such as a media server, see the files as new ones, and may forget what you played there.

## Track numbers

With **Number episodes in their tags** on, under **Settings → Downloads → Download Settings**, new MP3 downloads get a track number: the episode's place in its podcast, with 1 for the oldest. Players that sort by track then play a show in order. It's on by default. `{track}` is the same number.

Every episode counts, whether the show numbers it or not, so bonus episodes and trailers keep their place. The show's own numbers are in `{season}` and `{episode}`. The season isn't written as a disc number, because players sort by disc first and would move episodes without a season to the front.

The number is worked out when the episode is downloaded, from the episodes Pinepods knows then. If older episodes show up in the feed later, new downloads count them, and files that are there already keep their number. The same goes for feeds that only list their newest episodes: 1 is the oldest episode Pinepods has seen.

## What isn't renamed

Audio of YouTube videos and [local podcasts](./LocalPodcasts.md) keep their names. Downloads on phones and computers are named by the apps.
