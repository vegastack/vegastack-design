---
"@vegastack/ui": minor
---

🔧 File viewer: a file opens where the words are, and Find matches by words

- `FileViewerItem.page`: a PDF, or a Word file's copy, opens at this page (from 1), already in place on its first frame; past the end, at the last. While it loads, a file opening past page 1 shows the spinner, not page 1's thumbnail.
- `FileViewerItem.sheet`: a workbook opens on this sheet, by name in any case; a name it doesn't have opens as before.
- `FileViewerItem.find`: Find opens with these words on their first match at or after the opening page, slide or sheet (PDFs, Word and PowerPoint copies, sheets, text and code). A page or slide that doesn't hold them stays where it is and Find says "No matches on this page"; the arrows still reach the matches elsewhere. With no page or slide, the file opens on the first match. On a touch screen the words don't open the keyboard. New words or a new place for the open file find again; another file opens without them.
- Find matches by words, as the app's search does: a word matches words that start with it, several words match where they stand together over a line end or a hyphen that splits a word between lines, both sides in NFC with no accent folding. Where they never stand together it shows the words typed inside other words ("1234" in "INV-001234"), then each word on its own, so nothing a typed find found before is lost.
- The current match is the stronger tint over an underline, so it reads apart from the others without its colour, on a PDF's white page in dark mode too.
- `DocumentLayoutFindBar`: ↓ and ↑ in the field go to the next and previous match, as Enter and Shift+Enter do.
