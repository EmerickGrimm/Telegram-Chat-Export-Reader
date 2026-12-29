# Telegram Export Viewer

A lightweight React app for viewing Telegram exports locally in your browser. It supports individual chat exports in HTML or JSON, and whole-account exports in JSON. Your export data is not uploaded or sent anywhere.

[![Open the app](https://img.shields.io/badge/Open%20App-Live-2563eb?style=for-the-badge)](https://EmerickGrimm.github.io/Telegram-Chat-Export-Reader/)
[![GitHub stars](https://img.shields.io/github/stars/EmerickGrimm/Telegram-Chat-Export-Reader?style=for-the-badge)](https://github.com/EmerickGrimm/Telegram-Chat-Export-Reader/stargazers)
[![Usage guide](https://img.shields.io/badge/Read-Usage%20Guide-475569?style=for-the-badge)](./docs/USAGE.md)
[![Report a bug](https://img.shields.io/badge/Report-a%20bug-e11d48?style=for-the-badge)](https://github.com/EmerickGrimm/Telegram-Chat-Export-Reader/issues)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-Support-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=111827)](https://buymeacoffee.com/emerickgrimm)
[![License](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](./LICENSE.MD)

## Features

- **Local, private viewing** — The app runs in your browser. Export data stays on your device and is not uploaded or sent anywhere.
- **Per-chat exports** — Open an individual Telegram chat export in HTML (`messages.html` or `messages1.html`) or JSON (`result.json`), with its associated media.
- **Whole-account exports** — Open a Telegram Desktop account export in JSON. Browse profile information, profile pictures and music, contacts, sessions, other data, current chats, and left chats. Chat conversations load when opened, with progress shown for longer loads.
- **Rich message rendering** — View bold, italic, code, spoilers, blockquotes, replies with quoted message previews when available, service messages, reactions, and exported message details.
- **Media browsing** — View photos, videos, GIFs, stickers, animations, files, locations, and contacts. Open photos and videos in a fullscreen viewer with keyboard navigation and on-screen controls.
- **Inline playback** — Play voice messages with a Telegram-style waveform and round videos in the conversation.
- **Contacts** — Phone numbers are normalized for display and copying. Export the contact list to CSV.
- **Telegram Wrapped** — Make a shareable account summary with account-history age, the first recorded message, total chats and messages, sticker-pack and contact counts, and top chats. Top chat names are visible by default and can be clicked to mask or reveal them. Save the card as a PNG or copy it to the clipboard.
- **Themes** — Switch between light and dark mode.

## Screenshots

![Telegram Wrapped account summary](screenshots/wrapped_screenshot.png)

![Telegram chat with a GIF and photo](screenshots/main.png)

![Formatted code and reply previews](screenshots/pretty.png)

![Location, contact, and file messages](screenshots/pretty2.png)

![Call service messages](screenshots/calls.png)

![Fullscreen media viewer](screenshots/mediaview.png)

![Voice messages with Telegram-style waveform](screenshots/atts.png)

## Quick Start

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## How to Use

1. Click **Upload Export** and choose the exported folder. Keep the folder structure intact so local media files can be found.
2. For a chat export, the conversation opens in the message viewer. HTML exports are read from `messages.html` or `messages1.html`; JSON chat exports use `result.json`.
3. Click media thumbnails to open the fullscreen viewer; use the arrow keys or on-screen controls to navigate. Voice messages and round videos can play inline.
4. For an account export, browse the sections. Open a chat to load its full conversation.
5. In the **Contacts** section, use **Export CSV** to download the contacts.
6. In an account export, click **View Telegram Wrapped** to open and save or copy the share card.

## Export from Telegram Desktop

### Export one chat

In Telegram Desktop, open the chat, then choose **More → Export Chat History**. Select HTML or JSON and wait for the export to finish. In this app, choose the exported folder.

### Export your whole account history

1. In Telegram Desktop, go to **Settings → Advanced → Export Telegram data**.
2. Choose the chats and other data to include, and set the format to **JSON**.
3. Start the export. When it finishes, choose the export folder with **Upload Export**.

Whole account history exports currently support JSON (`.json`) only.


## License

[MIT](./LICENSE.MD)
