---
"@vegastack/ui": minor
---

🧩 `JobPanel`: every job that takes a while (an import, an export, a change to many rows, an upload) in one card at the bottom right, with the same layout in every state. Closing a row hides it and the work goes on; Cancel stops it; an upload's files unfold in place. It replaces `UploadPanel` and the toast's `ProgressToast`, and publishes `--job-panel-inset` in place of `--upload-panel-inset`. A toast stands on the panel or on the app's `--toaster-offset-bottom`, whichever is higher.
