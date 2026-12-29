# Usage

## Supported exports

- **Telegram HTML chat export:** a folder containing `messages.html` or `messages1.html`, usually with related media files.
- **Telegram chat JSON export:** a folder containing a JSON file with a `messages` array.
- **Telegram account JSON export:** a JSON file with one or more account sections such as `personal_information`, `profile_pictures`, `contacts`, `other_data`, `chats`, or `left_chats`.

The app reads files locally in the browser. Keep the export folder structure intact so message attachments can be found.

## Load an export

1. Start the app with `npm run dev`.
2. Click **Upload Export** and choose the export folder.
3. For a chat export, the conversation opens in the message viewer.
4. For an account export, choose a section from the account navigation. Open a chat to parse its full conversation; large chats show a progress bar while loading.

To load the fictional screenshot sample, choose the repository’s `NEW` folder. `NEW/SAMPLE.json` and its SVG assets contain dummy data only.

## Account sections

- **Contacts:** phone numbers are normalized in the table (including converting a leading `00` to `+`); click a phone number to copy it. Use **Export CSV** to download the full contact list.
- **Frequent contacts:** click the Rating column header to toggle ascending or descending order.
- **Telegram Wrapped:** use the button in the account export header to open the share card. It summarizes age based on the oldest exported message, first message date, total chats, sticker packs, and contacts. Choose whether top chats appear in the image, then save the PNG or copy it to the clipboard. The card includes a link to the app.
- **Chats / Left chats:** expand a chat type group and click a row to open it. Saved Messages is shown as a standalone row.
- **Other data:** sticker-pack entries link to Telegram; drafts and changes are displayed as readable cards or records.
- **Profile pictures / music:** local images display in the account view; included audio files can be played inline.

## Message viewer

- Click a photo, video, GIF, or animation to open the global media viewer. Use the on-screen arrows or left/right arrow keys to navigate.
- Press `Esc` or use the close button to exit the media viewer.
- Play voice messages inline. Round videos play in the chat.
- Click spoilers to reveal them. Code blocks include syntax highlighting and a copy control.
- Reaction chips show exported emoji and counts. Informational placeholders mark unavailable attachments and data the viewer cannot render interactively.

## Troubleshooting

- If media is marked unavailable, confirm its file is present in the selected export folder.
- If an export folder contains multiple JSON files, the app prefers `result.json`, then checks other JSON files for a supported Telegram structure.
- If a chat cannot be read, check the browser console for the message or file that failed to parse.

## Useful source files

- `src/utils/parser.js` — JSON and HTML export parsing
- `src/utils/fileHandler.js` — local media lookup
- `src/components/AccountView.jsx` — account sections and contact export
- `src/components/MessageList.jsx` — virtualized conversation rendering
- `src/components/MediaViewer.jsx` — full-screen media navigation
