# Plugins

Each folder here is one entry in the [plugin store](https://www.pinepods.online/plugins).

To add yours:

1. Make a plugin, for example from the [template](https://github.com/madeofpendletonwool/pinepods-plugin-template), and publish its image with a version tag.
2. Add a folder here with `plugin.yml`, `icon.png`, `README.md` and, if you like, `screenshots/`.
3. Run `npm ci` and `npm run check-plugins`.
4. Open a pull request with only that folder. Add `?template=plugin.md` to the address of the new pull request (`&template=plugin.md` if it already has a `?`) for a checklist.

The [full guide](https://www.pinepods.online/plugins/submit) explains every step and every field.
