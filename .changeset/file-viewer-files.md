---
"@vegastack/ui": minor
---

🔧 `FileViewer` reads PDFs, code and CSVs properly. A PDF's words select, copy and are found (⌘/Ctrl+F), its links work, it rotates, pages of mixed sizes keep their own, and a locked one asks for its password. Code and text show line numbers, syntax colours, Wrap, Find and Copy; JSON saved on one line opens formatted, with a button for the original. Text files read in the encoding they were saved in (UTF-8, UTF-16, Windows-1252), and `parseCsv` takes Excel's `sep=;` line and finds `|`. A file that can't open says why with one main button: Try again when it can work, Download when only another app can help. Serve pdf.js's own files at `/vendor/pdfjs/<version>/` so scans and Chinese, Japanese and Korean text draw; an app that opens PDFs itself uses the new `openPdf`.
