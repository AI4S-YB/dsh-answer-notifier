# Answer notifier

A DeepSeek Harness (DSH) plugin that plays a short chime and shows a reminder banner at the top of the DSH Web page when a run finishes in a Session you are not currently viewing. The banner names the finished Session and offers **View** to open it.

## Behavior

- Watches the built-in Session status table. When a Session goes from running to idle, the plugin plays a three-note chime and adds a banner for that Session.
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
- It reads only the Session title, running/idle status, and open-view state that the page already keeps in memory.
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

Install it from the DeepSeek Harness Web UI under **Plugins** → **Add plugin**:

- From GitHub, enter `github:AI4S-YB/dsh-answer-notifier` (or the repository URL `https://github.com/AI4S-YB/dsh-answer-notifier`).
- From a local checkout, choose this directory, or install it with the plugin manager using this directory's absolute path.

There is no build step: the host half is a plain ESM module and the client half is a browser module loaded by DSH's module loader. After installing, enable the `dsh-answer-notifier` bundle if it is not enabled.

## Notes

- Every open browser tab of the Host runs its own copy: when several tabs are open, each can play the chime and show a banner, and each decides independently whether the Session is in view.
- Completion detection is live while the page is open. Reloading or closing the page discards any banner that had not been dismissed; history does not replay reminders.
- The banner is mounted in the page's top layer through the host's document portal, so it stays above dialogs and sidebars.
- In `package.json`, `private: true` prevents accidental `npm publish`. Publishing to npm would require removing it and using a package name under an npm scope you own.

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
