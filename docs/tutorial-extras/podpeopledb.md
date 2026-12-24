# PodPeopleDB

[PodPeopleDB](https://podpeopledb.com) is a community database of podcast hosts and guests. It fills in people for podcasts whose feeds don't use the Podcasting 2.0 `<podcast:person>` tag. Pinepods syncs credits from it in the background and shows them next to the ones from feeds. See [People](../Features/Person.md) for how they appear in the app.

## Adding people

You don't need to leave Pinepods. On a podcast or episode page, click **Add people**, enter the names and roles, and click **Add**. Your additions go to PodPeopleDB, show up for every Pinepods user, and are marked as unverified until someone reviews them.

People you add to a private feed (one with a password, or a members-only feed such as Patreon) stay on your server instead, unless the podcast is matched to a public show on the Podcast Index. The same happens for every podcast when `PEOPLE_ENABLED=false`. The **Add people** window says which applies, and lists the people added on your server so you can remove them.

Podcasts whose feeds already list their people with `<podcast:person>` get them from the feed:

```xml
<podcast:person role="host" img="http://example.com/host.jpg">Jane Smith</podcast:person>
```

## Your own instance

Pinepods uses the PodPeopleDB at `PEOPLE_API_URL` (by default the hosted `https://people.pinepods.online`). PodPeopleDB is open source; to run your own, see [its self-hosting docs](https://podpeopledb.com/docs/self-host) and point `PEOPLE_API_URL` at it. The Helm chart can deploy one for you (`podpeople.enabled`).

## What Pinepods sends

The background sync sends PodPeopleDB a list of the podcasts on your server so it can return their credits: each podcast's Podcast Index id and `podcast:guid`, and its feed address only when the feed is public. Private feeds (with a password, or with an address that looks like it carries a key) never have their address sent. Contributions send the podcast's title, artwork, author and website along with the same identifiers, plus the names and roles you entered.

To stop syncing credits from PodPeopleDB, set `PEOPLE_SYNC_ENABLED=false`. To stop every call to PodPeopleDB (sync, people search, contributions and the **Discover Hosts** row), set `PEOPLE_ENABLED=false`. Credits from feeds keep working either way.
