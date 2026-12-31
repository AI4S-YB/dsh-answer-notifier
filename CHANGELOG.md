# Changelog

All notable changes to this project are documented in this file.

## 1.1.0 — 2027-01-01

- Added the playful **DeepSeek video-call** overlay: long background runs (10+ minutes) or every third background completion (when you are not viewing that Session) ring like an incoming video call. **Accept** opens the Session, **Decline** shows “已老实”, and **Later** calls back after one minute. Ordinary completions keep the lightweight banner and chime.
- Added **帮我装一下 / Help me flex**: every reminder offers a locally generated share poster (1080×1440 PNG) and copyable captions for Moments / Rednote / group chat. Nothing leaves the browser.
- Added synthesized ringtone, accept and decline tones; no audio files and no network requests.
- The lightweight banner gained a **装一下 / Flex** action alongside **View**.
- Added the clickable concept demo under `docs/demo-interactive.html` and preview screenshots.
- English and Chinese UI copy for the new overlay; other locales fall back to English.

## 1.0.0 — 2026-12-31

First public release.

- Plays a chime and shows a top-page reminder when a Session finishes outside the visible, focused main view; **View** opens the Session.
- Synthesizes the chime with the Web Audio API; no audio assets, network requests, telemetry, or persistent storage.
- Skips subagent Sessions and keeps at most three reminders.
- Supports DeepSeek Harness `^0.4.0-rc.1` (`engines.dsh`); updated the client Cordis injection key to `uiSession:sessionStatus` for the 0.4 line.
- Published as `dsh-answer-notifier` under the MIT License.
