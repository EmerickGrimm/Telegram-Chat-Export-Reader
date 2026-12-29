# Parser overview

Location: `src/utils/parser.js`

The app supports HTML chat exports, chat JSON exports, and Telegram account JSON exports.

## JSON chat parsing

`parseJsonExport(data, files, onProgress)` converts the export’s `messages` array into the normalized message objects consumed by `MessageItem` and `MessageList`. It parses messages in batches and can report batch progress. A malformed message becomes a visible placeholder so one bad record does not discard the rest of the conversation.

The normalized message model includes:

- `id`, `type`, `from`, `time`, `text`, and `formattedHTML`
- `replyTo`, with `quotedMessage` linked after parsing when the referenced message is present
- `media`, including file-unavailable placeholders when an exported path cannot be resolved
- `reactions`, `notices`, `forwardedFrom`, and `editedTime`

## Account parsing

`parseAccountExport(data, files)` builds the account index and resolves local profile picture and profile music paths. Chat message objects remain in their exported form until a user opens a chat. The selected chat is then passed to `parseJsonExport`, followed by the shared `MessageList` viewer.

Account data is read from the Telegram sections that are present. Partial account exports are supported. The account UI has dedicated views for profile pictures, profile music, contacts, frequent contacts, active and web sessions, other data, chats, and left chats.

## HTML chat parsing

`parseHTML` creates a document for a Telegram HTML export. `parseMessage` extracts text, formatted HTML, replies, service messages, and media references from each `.message` element. `src/utils/fileHandler.js` resolves those references against the selected folder.

## Extending support

When adding an export field:

1. Normalize the field in the relevant parser without changing the original export object.
2. Render it in the appropriate message or account component.
3. If the field cannot be fully rendered, expose an explanatory placeholder rather than dropping its message silently.
4. Preserve local media paths and provide a clear unavailable state if a referenced file is missing.
