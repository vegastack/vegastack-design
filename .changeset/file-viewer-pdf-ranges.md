---
"@vegastack/ui": patch
---

🐛 File viewer: a PDF opens on its page without downloading the whole file first

- pdf.js reads a PDF in ranges only when the answer gives the file's length in `Content-Length`, which a server may drop (Next.js does from a route handler). A large PDF then downloaded whole before its first page showed. `openPdf` now asks for the first piece itself and takes the length from its `Content-Range`, so pdf.js reads only the pieces the page shown needs.
- A server that ignores `Range` sends the whole file, which opens from its bytes. An answer that isn't the file is left to pdf.js, which says why it couldn't open, as before.
