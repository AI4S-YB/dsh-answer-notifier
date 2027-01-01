# Answer notifier

A DeepSeek Harness (DSH) plugin that plays a short chime and shows a reminder banner at the top of the DSH Web page when a run finishes in a Session you are not currently viewing. The banner names the finished Session and offers **View** to open it.

![Answer notifier preview: a reminder banner at the top of the page](https://raw.githubusercontent.com/AI4S-YB/dsh-answer-notifier/main/docs/preview.png)

*Preview illustration: the reminder banner shown at the top of the page when a background Session finishes.*

![Answer notifier preview: an incoming video call from DeepSeek](https://raw.githubusercontent.com/AI4S-YB/dsh-answer-notifier/main/docs/demo-call.png)

*Preview illustration: the playful DeepSeek video-call reminder for long or milestone background completions.*

**Category:** Session & messages → Notifications and reminders (会话与消息 → 通知与提醒)

## Behavior

- Watches the built-in Session status table. When a Session goes from running to idle, the plugin plays a three-note chime and adds a banner for that Session.
- **Playful video-call reminder**: a long background run (10 minutes or more) or every third background completion (when you are not viewing that Session) arrives as an incoming **DeepSeek video call** overlay instead of the plain banner. **Accept** opens the Session, **Decline** shows "已老实", and **Later** calls back after one minute. Ordinary completions stay lightweight.
- **Theme and Caller ID**: choose between the DeepSeek video-call overlay and a retro **BP pager** styled after classic 90s beepers, and set caller names (a list shown at random by default / in order / fixed). Each caller can also have a custom avatar uploaded from your device; names and avatars appear in the overlay and in the share poster.
- **Mute by task type**: mute everything, mute regular tasks, or set automation tasks to stay silent, remind once when they end, or remind on every completion. Scheduled deliveries and goal auto-continuations count as automation.
- **帮我装一下 / Help me flex**: every reminder has a **装一下 / Flex** action. It opens a locally generated 1080×1440 share poster plus copyable captions for Moments, Rednote and group chat — with **copy caption**, **another**, and **save image** buttons. It is rendered entirely in the browser.
- A completion in the Session that is the visible, focused main view is left to the conversation itself; it does not add a banner or play the chime. A completion in any other Session adds a banner, even when the page is visible and focused.
- Banners stay until **View**, the close button, or the Session becoming the visible main view.
- The trigger observes the run going idle rather than success, so failed, cancelled, and user-stopped runs also produce a reminder. The copy says the answer has ended and does not claim success.
- The chime is synthesized with the Web Audio API, so there is no audio file and no network request. Browsers may keep it silent until you interact with the page once; the banner still appears.
- **View** opens the notified Session and removes its banner.
- Subagent Sessions are skipped, so their completions are not announced separately; the parent Session announces when its run ends.
- A newer completion in the same Session replaces that Session's older banner, and at most three banners are kept.
- The plugin adds no tools, Session events, or persistent storage, and sends nothing to a model.
- Turning the plugin off removes the sound and banner. The built-in unread dot on the Session row is independent and remains.

## Privacy

- No telemetry, analytics, remote requests, or persistent storage. The plugin never reads or uploads message bodies.
- It reads only the Session title, running/idle status, completion duration and open-view state that the page already keeps in memory. The share poster and captions use only generic timing data, not message content.
- Nothing is sent to a model or to any third party.

## Requirements

- The DeepSeek Harness Web profile with the built-in Session status package (`@deepseek-ai/dsh-client-ui-session-status`), which the Web bundle includes. A profile without the Session status package keeps this plugin inactive.
- DeepSeek Harness `0.4.0-rc.1` or newer within the `0.4.x` line, as declared by `engines.dsh` in `package.json` (`^0.4.0-rc.1`).

### Compatibility

| DSH version | Status |
| --- | --- |
| `0.4.0-rc.1` | Tested on a running Web profile |
| `0.4.0-rc.2` | Client APIs verified; latest published release at the time of writing |
| `0.3.x` and older | Not supported |

The repository's **CI** workflow checks that the latest published `@deepseek-ai/dsh` satisfies `engines.dsh` on every push and once a week. When a new DSH release falls outside the range, update the plugin against its published client APIs, test it, and widen the range.

## Install

### From npm (recommended)

```sh
dsh plugin --profile web add dsh-answer-notifier
```

### From the GitHub repository (source install)

```sh
dsh plugin --profile web add github:AI4S-YB/dsh-answer-notifier
```

You can also open **Plugins** → **Add plugin** in the DeepSeek Harness Web UI and enter `github:AI4S-YB/dsh-answer-notifier`, or choose this directory for a local checkout install.

There is no build step: the host half is a plain ESM module and the client half is a browser module loaded by DSH's module loader. After installing, enable the `dsh-answer-notifier` bundle if it is not enabled.

Try the clickable concept demo locally by opening [`docs/demo-interactive.html`](docs/demo-interactive.html) in a browser.

## Configuration

Open **Plugins** → **Installed plugins** → **dsh-answer-notifier** → the **Settings** tab. The plugin does not add an entry to the global Settings navigation. The page contains:

- **Mute mode**
  - **Mute everything** — pauses all reminders and dismisses anything visible; disables the two reminder rows while on.
  - **Regular task reminders** — on by default for Sessions you start manually.
  - **Automation task reminders** — scheduled tasks and goal auto-continuations: *Never remind* / *Only once when the task ends* (default) / *Remind on every completion*. The *end* option keeps an active goal quiet until its final round.
- **Reminder theme** — DeepSeek video call (default) or BP pager (classic 90s pager shell with green LCD).
- **Caller ID** — a list of names and optional avatars, shown at random by default, or in order / always the first. Upload an avatar image for each caller (center-cropped to 128×128 locally). Defaults: `DeepSeek` (old whale logo), `鲸鱼娘` (whale-girl avatar), `老板`, `导师`, `10086`. Use **Export list / Import list** to move your own caller pack between browsers as a local JSON file — personal avatars do not need to live in the repository.
- **Preview** — try the current theme and caller name right away.

Changes apply immediately and are stored in this browser's `localStorage` (`dsh-answer-notifier:prefs`), synced across tabs of the same browser. Preferences do not roam to other browsers or Hosts and never touch the network.

## Notes

- Every open browser tab of the Host runs its own copy: when several tabs are open, each can play the chime and show a banner, and each decides independently whether the Session is in view.
- Completion detection is live while the page is open. Reloading or closing the page discards any banner that had not been dismissed; history does not replay reminders.
- The banner is mounted in the page's top layer through the host's document portal, so it stays above dialogs and sidebars.
- The package name `dsh-answer-notifier` is reserved for this project on npm. Maintainers publish a new release with `npm publish` after bumping `version` and updating `CHANGELOG.md`.

## Development

```sh
node --check index.js
node --check client.js
node scripts/validate.mjs
npm pack --dry-run
```

The GitHub Actions workflow in `.github/workflows/ci.yml` runs these checks and validates the `engines.dsh` range against the latest published DSH release.

## License

[MIT](LICENSE) © 2026 YI Zheng

## Listing authorization

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display the plugin information on that site.
