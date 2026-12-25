# Hardware

## NFC card specs

| Item | Specification |
|------|--------------|
| Card type | Inkjet PVC with NTAG213 chip |
| Backup | Printed QR code |
| Printer | Epson L805 |
| Finish | Laminating film |
| Encoding | ESP32 + PN532 or ACR122U |

## Card record model

Each physical card gets a record in the `cards` table:

| Field | Example | Purpose |
|-------|---------|---------|
| `card_id` | `NL-0001-01` | Unique card identifier |
| `page_id` | UUID | Links to the published page |
| `finish` | — | Laminating film finish type |
| `printed` | false | Printed checkbox |
| `laminated` | false | Laminated checkbox |
| `encoded` | false | NFC chip encoded checkbox |
| `tap_tested` | false | Tap test passed checkbox |
| `delivered` | false | Card delivered to client checkbox |
| `qr_code_url` | — | URL to downloadable QR code image |

## Card lifecycle

1. Admin publishes a page → a `pages` record is created with a `username`.
2. Admin creates a card record → `cards.page_id` references the page, `card_id` is assigned (e.g., `NL-0001-01`).
3. Card is printed → `printed = true`.
4. Card is laminated → `laminated = true`.
5. NFC chip is encoded with the card link (`/c/{code}`) → `encoded = true`.
6. Card is tap-tested → `tap_tested = true`.
7. Card is delivered to the client → `delivered = true`.

## Card link

Each card has a permanent link `/c/{code}` that redirects to the page's public URL (`/{username}`) and increments the scan count. Changing the page's `username` never breaks card links.

## QR code backup

Each card includes a printed QR code as a backup to the NFC tap. The QR code points to the same `/c/{code}` link.

## Encoding tools

- **ESP32 + PN532** — low-cost NFC encoding option.
- **ACR122U** — USB NFC reader/writer option.

No automatic NFC writing is built into the app (not in version 1). Encoding status is tracked manually via the `encoded` checkbox in the Cards tab.
