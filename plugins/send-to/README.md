Adds **Send to my service** to the menu of every episode and podcast. It sends the title and public link to the place you
choose: a topic on ntfy, a Discord channel, or any webhook that takes JSON.

Use it to share what you're listening to with friends, to send an episode to your phone, or to start something of your own
in Home Assistant, n8n or a script.

## Setting it up

1. Start the container.
2. In PinePods, open the plugin's settings and choose where to send to.
3. Enter the address: `https://ntfy.sh/your-topic`, the URL of a Discord webhook, or your own webhook.
4. Choose **Send a test**.

You can write your own message, with `{title}`, `{podcast}`, `{link}`, `{duration}` and `{published}` in it.

## Good to know

- It sends only what you choose, when you choose it.
- Private links stay private. For private feeds and local files, the message says there's no public address.
- The address is stored encrypted and hidden, because anyone who has it can post there.
