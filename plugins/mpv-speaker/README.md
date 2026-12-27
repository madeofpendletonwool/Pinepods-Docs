Turn a Raspberry Pi, an old laptop or any computer with speakers into a speaker for PinePods. It shows up in your device
list, so you can send an episode to it from your phone or browser and control it from there.

It plays by your rules:

- starts where you left off, and saves how far you listened;
- skips silence, ads and the parts of a podcast you always skip;
- uses your speed for each podcast;
- goes on with your queue, playlist or podcast;
- has a sleep timer.

When PinePods or the network is away for a while, it plays on as long as it can and catches up afterwards.

## Setting it up

1. Start the container on the computer with the speakers. The address of PinePods has to be one that computer can reach,
   so not `localhost`.
2. In PinePods, open the plugin's settings and give the speaker a name.
3. Choose **Play a test sound**. If you hear nothing, pick another **Audio output**.

The number under `group_add` is the group that may use the sound card. It's 29 on Raspberry Pi OS, Debian and Ubuntu;
elsewhere, `getent group audio` says it.

## Good to know

- Docker on a Mac or Windows can't reach the sound card. The plugin's page on GitHub says how to run it without Docker.
- It plays for the person who made the token. For someone else, run another one with their token.
- The image is large, about 160 MB to download, because it has mpv in it.
