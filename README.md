# Telegram Export Viewer

A local React app for browsing Telegram HTML chat exports, single-chat JSON exports, and Telegram Desktop account exports. All parsing happens in your browser; export data is not uploaded.

[![Open the app](https://img.shields.io/badge/Open%20App-Live-2563eb?style=for-the-badge)](https://EmerickGrimm.github.io/Telegram-Chat-Export-Reader/)
[![GitHub stars](https://img.shields.io/github/stars/EmerickGrimm/Telegram-Chat-Export-Reader?style=for-the-badge)](https://github.com/EmerickGrimm/Telegram-Chat-Export-Reader/stargazers)
[![Usage guide](https://img.shields.io/badge/Read-Usage%20Guide-475569?style=for-the-badge)](./docs/USAGE.md)
[![License](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](./LICENSE.MD)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-Support-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=111827)](https://buymeacoffee.com/emerickgrimm)

## Features

- **HTML and JSON chats** — Read message text, formatting, replies, service messages, and local media.
- **Account exports** — Browse profile information, profile pictures and music, contacts, sessions, other data, chats, and left chats.
- **Telegram Wrapped** — Open a shareable account summary with account-history age, first recorded message, chat and message totals, sticker-pack and contact counts, and top chats. Save the card as PNG or copy it to the clipboard.

  ![Telegram Wrapped account summary](screenshots/wrapped_screenshot.png)
- **Contacts** — Phone numbers are normalized for display and copying. Export all contacts to CSV.
- **Message details** — View reactions and notices for exported data that is not interactive or fully rendered.
- **Media** — Browse photos, videos, GIFs, stickers, files, locations, contacts, and voice messages.
- **Themes** — Switch between light and dark mode.

## Quick Start

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Open an Export

1. In Telegram Desktop, export a chat as HTML or JSON, or export account data as JSON.
2. Keep the export folder structure intact, including media files.
3. In the app, choose **Upload Export** and select the exported folder.
4. For account exports, browse the sections. Open a chat to load and view its full conversation.


## Documentation

- [Usage guide](./docs/USAGE.md)
- [Parser notes](./docs/PARSER.md)


## License

[MIT](./LICENSE.MD)
