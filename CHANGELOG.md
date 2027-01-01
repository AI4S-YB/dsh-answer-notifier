# Changelog

All notable changes to this project are documented in this file.

## 1.1.1 — 2027-01-01

Small follow-up to 1.1.0; kept as a patch release.

- **Settings moved** to the plugin's own page: **Plugins → dsh-answer-notifier → Settings**. The entry is removed from the global Settings navigation.
- **Mute by task type**: Mute everything, Regular task reminders, and an Automation task reminder policy (never / only once when the task ends / every completion). Automation turns are detected from DSH schedule deliveries and active goal continuations; the “end” policy waits for an active goal to finish. Preferences stay browser-local and sync across tabs.
- **Caller ID list**: default names `DeepSeek`, `老板`, `导师`, `10086`; shown at random by default, or in order / always the first. Each caller can have a custom avatar uploaded from the device (center-cropped to 128×128 and stored locally); names and avatars appear in the call or pager screen and the share poster.
- Built-in avatars for `DeepSeek` (the old whale mark) and a new `鲸鱼娘` caller, with original artwork in `assets/callers/`; existing preferences gain these two once on upgrade. The caller list can also be exported to and imported from a local JSON file, so personal avatars stay out of the repository.
- **Reminder theme selector**: DeepSeek video call (default) or a new retro **BP pager** overlay styled after classic 90s beepers (original design, no brand marks): textured charcoal casing, recessed green LCD, beige keys, belt clip, speaker grille, blinking LED, vibration, synthesized pager beeps, and 回电 / 稍后 / 帮一下 actions.
- Added a **Preview** button in settings to try the current theme and caller name immediately.
- English and Chinese settings copy; all preferences remain browser-local.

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
