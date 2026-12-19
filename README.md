<h1 align="center">🐾 hakuxyz plugins</h1>
<p align="center">A collection of plugins, themes and fonts for <a href="https://github.com/Valenced/valenced">Valenced</a>.</p>

<div align="center">
<a href="https://github.com/hakuxyz/valenced-plugins/stars">
<img alt="stars" src="https://img.shields.io/github/stars/hakuxyz/valenced-plugins?style=for-the-badge&label=stars&labelColor=24273a&color=8BFA6B" />
</a>
<a href="https://github.com/hakuxyz/valenced-plugins/issues">
<img alt="issues" src="https://img.shields.io/github/issues/hakuxyz/valenced-plugins?style=for-the-badge&label=issues&labelColor=24273a&color=C6FA6B" />
</a>
<a href="https://github.com/hakuxyz/valenced-plugins/pulls">
<img alt="pull requests" src="https://img.shields.io/github/issues-pr/hakuxyz/valenced-plugins?style=for-the-badge&label=pull+requests&labelColor=24273a&color=FAF76B" />
</a>
<a href="./LICENSE">
<img alt="license" src="https://img.shields.io/github/license/hakuxyz/valenced-plugins?style=for-the-badge&label=license&labelColor=24273a&color=FAE66B" />
</a>
</div>

> [!IMPORTANT]
> These plugins require [Valenced](https://github.com/Valenced/valenced)

## 📦 Install

Add this URL as a plugin repository in Valenced:

```
https://hakuxyz.github.io/valenced-plugins/index.json
```

Then open the repository in Valenced and install the plugins, themes or fonts you want.

## 📊 Stats

- **14** plugins
- **6** font packs

## 📃 Plugins

- **Compact Mode** -- Remove the large message header and show the username inline with the message content. A port of the Vendetta compact mode layout.
  - **Note:** The inline name is plain text, so tapping it does not open a profile. Changes apply to newly rendered messages; reload the channel if old messages keep their previous layout.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/compact-mode/)
- **Fake Profile Themes** -- Show profile colors hidden in bios with invisible 3y3 text. A port of ryan's FakeProfileThemes, compatible with bios from Vencord, Vendetta and Revenge.
  - **Note:** If the color picker fails to open in the plugin settings, open your profile editor once and try again. This usually only needs to be done once per app launch.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/fake-profile-themes/)
- **FixLinks** -- Rewrite social media links to embed-friendly domains before a message is sent or edited. Supports Twitter, X, TikTok, Bluesky, Instagram, Reddit, Threads, Pixiv and DeviantArt.
  - **Note:** Threads and Pixiv are off by default. Every platform can use a custom replacement domain.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/fix-links/)
- **Font Importer** -- Import fonts from a font URL (.ttf, .otf, .woff, .woff2) or a .json font pack manifest and use them in Themes > Fonts. Long press an imported font to reload or remove it.
  - **Note:** Imports are unstable and can need an app reload to apply. Failures are listed in the plugin logs.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/font-importer/)
- **Force Owner Crown** -- Show the owner crown next to usernames, even in large servers where Discord normally hides it. A port of Vencord's ForceOwnerCrown, with the crown drawn locally.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/force-owner-crown/)
- **Hide Blocked Members** -- Hide blocked and optionally ignored users from server and group DM member lists, with member counts adjusted to match.
  - **Note:** Local only. Other people still see them normally.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/hide-blocked-members/)
- **Local OG Nitro Icon** -- Locally show the original Nitro badge icon and adjust how Nitro Premium badges behave.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/local-og-nitro-icon/)
- **Messagebox Typing History** -- Undo and redo the text you typed in the message box, with buttons and gestures. History is kept separately for each channel.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/messagebox-typing-history/)
- **No Top Emojis** -- Hide the Top Emojis in Server category so Favorites stays first in the emoji picker.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/no-top-emojis/)
- **Oneko** -- A little cat that chases your touches around the app, with idle animations and 27 selectable skins.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/oneko/)
- **Reaction Logger** -- Keep deleted reactions visible with a dark red outline, while normal reacting still works. Hold the pill to see who removed it and when.
  - **Note:** Discord colors a whole message's reaction row at once, so all reaction pills on a message get the outline if one reaction was deleted.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/reaction-logger/)
- **Server Notes** -- Add notes and custom color tags to servers. Everything is stored locally on your device.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/server-notes/)
- **Shut Up Clyde** -- Block Clyde error messages and remove common Nitro upsell prompts and popups. Inspired by the Aliucord plugin of the same name.
  - **Note:** Some prompts depend on the Discord version. Reload the affected screen if a prompt stays visible.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/shut-up-clyde/)
- **Themes** -- Selectable emoji packs for every supported Unicode emoji.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./plugins/themes/)

## 🅰️ Fonts

- **Chilanka** -- Chilanka font pack.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/chilanka/)
- **DM Mono** -- DM Mono font pack.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/dm-mono/)
- **My diary** -- Custom font pack using My diary.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/fonts/)
- **My Cat** -- My Cat font pack.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/my-cat/)
- **Tutou** -- Tutou (兔头) font pack.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/tutou/)
- **VCR OSD Mono** -- VCR OSD Mono font pack.
  - [<img alt="view_code" src="https://img.shields.io/badge/view_code-363a4f?style=for-the-badge" />](./themes/vcr-osd-mono/)

## 🐛 Bugs and Ideas

Found a bug? [Open an issue](https://github.com/hakuxyz/valenced-plugins/issues). Have an idea for a new plugin or something you would love to see ported? Feel free to reach out and share your suggestion.

## 📜 Licensing

This repository is licensed under the MIT License. Some plugins are released under CC0; the original authors are credited in their manifests and license files.
