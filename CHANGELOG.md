# Changelog

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

- **MAJOR** (x.0.0) – incompatible changes, e.g. a data structure change that makes old notes unusable
- **MINOR** (0.x.0) – new features
- **PATCH** (0.0.x) – bug fixes and small tweaks

Add every user-visible change under `## [Unreleased]`. Reference the issue when there is one, e.g. `(#12)`.

## [Unreleased]

## [0.6.1] - 2027-01-01

### Fixed
- Sync sign-in no longer fails when the configured Supabase URL or key has stray whitespace, and a failed sign-in now says why in Thai (connection, too many requests, setup problem, invalid email). Opening an expired or already-used sign-in link now shows "ลิงก์หมดอายุหรือถูกใช้ไปแล้ว ขอลิงก์ใหม่" and cleans the link out of the address bar (#5)

## [0.6.0] - 2026-11-27

### Added
- Optional cross-device sync with Supabase: sign in with an email link from "ซิงค์ข้ามอุปกรณ์" at the bottom of the note list and notes sync between devices. The app still works offline and fully local without signing in (#3)

### Changed
- Deleting a note now keeps an empty record (no title or text) so the deletion can sync to other devices. Existing notes upgrade automatically (#3)

## [0.5.0] - 2026-11-11

### Added
- Import `.md` / `.txt` files: the "นำเข้า" button creates one note per file (multiple files allowed). The title comes from the first `# heading` or the file name, and the metadata block written by our own export is dropped so export → import round-trips cleanly

## [0.4.0] - 2026-11-11

### Added
- Markdown tables: the preview renders `| a | b |` tables with column alignment (`:---`, `:---:`, `---:`), scrolling sideways on narrow screens, and the editor highlights table pipes and the separator row

## [0.3.0] - 2026-11-08

### Added
- The editor highlights Markdown syntax while you type (`##`, `**`, `>`, `-` in the accent color; headings and `**bold**` text shown bold) so you can tell Markdown is active

## [0.2.0] - 2026-11-08

### Added
- Notes support Markdown (headings `#`, **bold**, *italic*, ~~strikethrough~~, `code`, links, lists, checklists, quotes, horizontal rules). Tap "ดูตัวอย่าง" (Preview) in the editor to see the result

## [0.1.0] - 2026-11-05

### Added
- Write notes (title + content) with autosave to IndexedDB on the device
- Each note records "created" and "last edited" dates; the list is grouped by created day
- Search notes by title and content
- Export one note or all notes as `.md` / `.txt`
- Mobile-friendly (responsive) + installable PWA that works offline
- App version shown at the bottom of the app
- Automatic deploy to GitHub Pages via GitHub Actions
