window.__ModuleLoader__.load({
  id: 'dsh-answer-notifier',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback } = React;

    const NS = 'answerNotifier';
    const MAX_NOTICES = 3;

    const STYLES = `
.dsh-answer-notifier-stack {
  position: fixed;
  top: 40px;
  left: 0;
  right: 0;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0 24px;
  pointer-events: none;
}

.dsh-answer-notifier-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  width: max-content;
  max-width: min(640px, calc(100vw - 48px));
  padding: 10px 12px 10px 16px;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-toast-bg);
  color: var(--dsw-alias-toast-label);
  font-size: 14px;
  line-height: 22px;
  box-shadow: var(--dsw-shadow-lv3);
  pointer-events: none;
  animation: dsh-answer-notifier-in 160ms ease-out;
}

.dsh-answer-notifier-icon {
  display: grid;
  place-items: center;
  flex: none;
  color: var(--dsw-alias-state-success-primary);
}

.dsh-answer-notifier-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.dsh-answer-notifier-action,
.dsh-answer-notifier-close {
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
}

.dsh-answer-notifier-action {
  margin-inline: 3px;
  padding: 1px 4px;
  border-radius: 6px;
  color: var(--dsw-alias-toast-action);
}

.dsh-answer-notifier-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--dsw-radius-lg);
  color: var(--dsw-alias-toast-label);
  font-size: 18px;
  line-height: 1;
  opacity: 0.7;
}

@media (hover: hover) {
  .dsh-answer-notifier-action:hover { opacity: 0.8; }
  .dsh-answer-notifier-close:hover { opacity: 1; }
}

@keyframes dsh-answer-notifier-in {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-answer-notifier-toast {
    animation: none;
  }
}
`;

    const DICTIONARIES = {
      zh: {
        'notice.done': '回答已结束，快回来查看结果',
        'notice.doneNamed': '「{title}」回答已结束，快回来查看结果',
        'action.view': '查看',
        'action.dismiss': '关闭提醒',
      },
      en: {
        'notice.done': 'The answer has finished. Come back and check the result.',
        'notice.doneNamed': '“{title}” has finished. Come back and check the result.',
        'action.view': 'View',
        'action.dismiss': 'Dismiss reminder',
      },
      ja: {
        'notice.done': '回答が終わりました。戻って結果を確認してください。',
        'notice.doneNamed': '「{title}」の回答が終わりました。結果を確認してください。',
        'action.view': '表示',
        'action.dismiss': '通知を閉じる',
      },
      es: {
        'notice.done': 'La respuesta ha terminado. Vuelve para ver el resultado.',
        'notice.doneNamed': '«{title}» ha terminado. Vuelve para ver el resultado.',
        'action.view': 'Ver',
        'action.dismiss': 'Cerrar aviso',
      },
      fr: {
        'notice.done': 'La réponse est terminée. Revenez voir le résultat.',
        'notice.doneNamed': '« {title} » est terminée. Revenez voir le résultat.',
        'action.view': 'Voir',
        'action.dismiss': 'Fermer la notification',
      },
      de: {
        'notice.done': 'Die Antwort ist fertig. Kommen Sie zurück und sehen Sie sich das Ergebnis an.',
        'notice.doneNamed': '„{title}“ ist fertig. Kommen Sie zurück und sehen Sie sich das Ergebnis an.',
        'action.view': 'Anzeigen',
        'action.dismiss': 'Hinweis schließen',
      },
      ru: {
        'notice.done': 'Ответ готов. Вернитесь и посмотрите результат.',
        'notice.doneNamed': '«{title}»: ответ готов. Вернитесь и посмотрите результат.',
        'action.view': 'Просмотр',
        'action.dismiss': 'Закрыть уведомление',
      },
      pt: {
        'notice.done': 'A resposta terminou. Volte para ver o resultado.',
        'notice.doneNamed': '«{title}» terminou. Volte para ver o resultado.',
        'action.view': 'Ver',
        'action.dismiss': 'Fechar aviso',
      },
    };

    /** Notices shown by the overlay; retained until opened or closed. */
    function createNoticeStore() {
      let notices = [];
      let nextId = 0;
      const listeners = new Set();

      const publish = () => {
        for (const listener of [...listeners]) listener();
      };

      const remove = (id) => {
        const next = notices.filter(notice => notice.id !== id);
        if (next.length === notices.length) return;
        notices = next;
        publish();
      };

      const push = ({ sessionId, title }) => {
        const id = ++nextId;
        let next = [...notices.filter(notice => notice.sessionId !== sessionId), { id, sessionId, title }];
        while (next.length > MAX_NOTICES) {
          next = next.slice(1);
        }
        notices = next;
        publish();
      };

      return {
        getSnapshot: () => notices,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        push,
        remove,
        dispose: () => {
          notices = [];
          listeners.clear();
        },
      };
    }

    /** A short three-note chime synthesized in the browser; no audio asset or network request. */
    function createChime() {
      let audio = null;
      const AudioCtor = typeof window === 'undefined'
        ? undefined
        : window.AudioContext || window.webkitAudioContext;

      const ensure = () => {
        if (audio !== null) return audio;
        if (typeof AudioCtor !== 'function') return null;
        try {
          audio = new AudioCtor();
        } catch {
          audio = null;
        }
        return audio;
      };

      const unlock = () => {
        const context = ensure();
        if (context === null) return;
        if (context.state === 'suspended') context.resume().catch(() => {});
      };

      const play = () => {
        const context = ensure();
        if (context === null) return;
        try {
          if (context.state === 'suspended') context.resume().catch(() => {});
          const start = context.currentTime + 0.03;
          [784, 988, 1175].forEach((frequency, index) => {
            const at = start + index * 0.14;
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(frequency, at);
            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(0.22, at + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.38);
            oscillator.connect(gain);
            gain.connect(context.destination);
            oscillator.start(at);
            oscillator.stop(at + 0.42);
          });
        } catch {
          // An audio failure must never hide the reminder banner.
        }
      };

      const dispose = () => {
        if (audio === null) return;
        try {
          audio.close().catch(() => {});
        } catch {}
        audio = null;
      };

      return { unlock, play, dispose };
    }

    const BELL = h('svg', {
      viewBox: '0 0 24 24',
      width: 18,
      height: 18,
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      focusable: false,
    },
    h('path', { d: 'M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z' }),
    h('path', { d: 'M10 19a2 2 0 0 0 4 0' }));

    function AnswerNotifier({ useNotices, openSession, dismiss, t, useDocumentPortal }) {
      const notices = useNotices(snapshot => snapshot);
      const Portal = useDocumentPortal();
      const open = useCallback((notice) => {
        dismiss(notice.id);
        openSession(notice.sessionId);
      }, [dismiss, openSession]);
      const close = useCallback((notice) => { dismiss(notice.id); }, [dismiss]);

      return h(React.Fragment, null,
        h('style', null, STYLES),
        h(Portal, null,
          h('div', { className: 'dsh-answer-notifier-stack' },
            notices.map(notice => h('div', {
              key: notice.id,
              className: 'dsh-answer-notifier-toast',
              role: 'alert',
            },
            h('span', { className: 'dsh-answer-notifier-icon' }, BELL),
            h('span', { className: 'dsh-answer-notifier-text' },
              notice.title === undefined
                ? t('notice.done')
                : t('notice.doneNamed', { title: notice.title })),
            h('button', {
              type: 'button',
              className: 'dsh-answer-notifier-action',
              onClick: () => { open(notice); },
            }, t('action.view')),
            h('button', {
              type: 'button',
              className: 'dsh-answer-notifier-close',
              'aria-label': t('action.dismiss'),
              onClick: () => { close(notice); },
            }, '×'))))));
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiSession', 'uiSession:sessionStatus', 'uiWorkspace'],
      apply(ctx) {
        const notices = createNoticeStore();
        const chime = createChime();
        const viewVisible = () => typeof document !== 'undefined'
          && document.visibilityState === 'visible'
          && document.hasFocus();
        const isActivelyViewing = (sessionId) => {
          if (!viewVisible()) return false;
          const row = ctx.sessions.list.getSnapshot().byId[sessionId];
          if (row === undefined || (row.retainedBy?.mainView ?? 0) <= 0) return false;
          return ctx.sessions.binding(sessionId)?.session.getSnapshot().openState === 'open';
        };

        ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'answer-notifier: dictionaries');

        ctx.effect(() => {
          const status = ctx.uiSession.sessionStatus;
          let previous = status.getSnapshot();
          return status.subscribe(() => {
            const next = status.getSnapshot();
            for (const [sessionId, state] of next) {
              const before = previous.get(sessionId);
              if (before === undefined || before.running !== true || state.running !== false) continue;
              const summary = ctx.sessions.list.getSnapshot().byId[sessionId];
              if (summary?.origin === 'subagent') continue;
              if (ctx.sessions.subagentAddress?.(sessionId) !== undefined) continue;
              // The conversation itself is already showing the finished answer.
              if (isActivelyViewing(sessionId)) continue;
              const title = summary?.displayTitle;
              chime.play();
              notices.push({
                sessionId,
                title: title === undefined || title === sessionId ? undefined : title,
              });
            }
            previous = next;
          });
        }, 'answer-notifier: watch completions');

        ctx.effect(() => {
          const unlock = () => { chime.unlock(); };
          window.addEventListener('pointerdown', unlock, true);
          window.addEventListener('keydown', unlock, true);
          return () => {
            window.removeEventListener('pointerdown', unlock, true);
            window.removeEventListener('keydown', unlock, true);
          };
        }, 'answer-notifier: unlock audio');

        ctx.effect(() => {
          // A reminder disappears by itself once its Session is back in view.
          const clearViewed = () => {
            if (!viewVisible()) return;
            for (const notice of notices.getSnapshot()) {
              if (isActivelyViewing(notice.sessionId)) notices.remove(notice.id);
            }
          };
          const offList = ctx.sessions.list.subscribe(clearViewed);
          document.addEventListener('visibilitychange', clearViewed);
          window.addEventListener('focus', clearViewed);
          return () => {
            offList();
            document.removeEventListener('visibilitychange', clearViewed);
            window.removeEventListener('focus', clearViewed);
          };
        }, 'answer-notifier: clear viewed reminders');

        ctx.effect(() => () => {
          chime.dispose();
          notices.dispose();
        }, 'answer-notifier: teardown');

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'answer-notifier',
          locale: NS,
          inject: () => ({
            hooks: { notices },
            openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId); },
            dismiss: (id) => { notices.remove(id); },
          }),
        }, AnswerNotifier));
      },
    };
  },
});
