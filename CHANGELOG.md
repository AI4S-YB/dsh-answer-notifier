# Changelog

All notable changes to this project are documented in this file.

## 1.0.0 — 2026-12-31

First public release.

- Plays a chime and shows a top-page reminder when a Session finishes outside the visible, focused main view; **View** opens the Session.
- Synthesizes the chime with the Web Audio API; no audio assets, network requests, telemetry, or persistent storage.
- Skips subagent Sessions and keeps at most three reminders.
- Supports DeepSeek Harness `^0.4.0-rc.1` (`engines.dsh`); updated the client Cordis injection key to `uiSession:sessionStatus` for the 0.4 line.
- Published as `dsh-answer-notifier` under the MIT License.
