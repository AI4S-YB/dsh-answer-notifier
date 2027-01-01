window.__ModuleLoader__.load({
  id: 'dsh-answer-notifier',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    const NS = 'answerNotifier';
    const NS_FUN = 'answerNotifierFun';
    const NS_SETTINGS = 'answerNotifierSettings';
    const PREFS_KEY = 'dsh-answer-notifier:prefs';
    const MAX_NOTICES = 3;
    const LONG_TASK_MS = 10 * 60 * 1000;
    const CALL_EVERY = 3;
    const RECALL_DELAY_MS = 60 * 1000;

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
  .dsh-answer-notifier-toast { animation: none; }
}

/* ---------- incoming video call ---------- */
.dsh-answer-call-overlay {
  position: fixed;
  inset: 0;
  z-index: 1150;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(5, 10, 22, 0.66);
  backdrop-filter: blur(14px);
  pointer-events: auto;
  animation: dsh-answer-fade-in 200ms ease-out;
}

@keyframes dsh-answer-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.dsh-answer-phone {
  position: relative;
  width: 366px;
  height: min(718px, 92vh);
  border-radius: 46px;
  overflow: hidden;
  padding: 18px 26px 24px;
  display: flex;
  flex-direction: column;
  color: #ffffff;
  background: linear-gradient(168deg, #0a1735 0%, #13234c 46%, #0b3438 100%);
  box-shadow: 0 40px 90px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.09);
}

.dsh-answer-phone::before {
  content: '';
  position: absolute;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  top: -170px;
  right: -140px;
  pointer-events: none;
  background: radial-gradient(circle, rgba(90, 169, 251, 0.30), transparent 65%);
}

.dsh-answer-phone::after {
  content: '';
  position: absolute;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  bottom: -180px;
  left: -160px;
  pointer-events: none;
  background: radial-gradient(circle, rgba(124, 196, 255, 0.14), transparent 65%);
}

.dsh-answer-phone > * { position: relative; z-index: 1; }

.dsh-answer-phone-notch {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  width: 96px;
  height: 26px;
  border-radius: 99px;
  background: rgba(2, 6, 16, 0.85);
}

.dsh-answer-phone-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 0;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.3px;
  opacity: 0.9;
}

.dsh-answer-phone-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
}

.dsh-answer-phone-bars i {
  display: block;
  width: 3px;
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.85);
}

.dsh-answer-phone-bars i:nth-child(1) { height: 4px; }
.dsh-answer-phone-bars i:nth-child(2) { height: 6px; }
.dsh-answer-phone-bars i:nth-child(3) { height: 9px; }
.dsh-answer-phone-bars i:nth-child(4) { height: 12px; }

.dsh-answer-call-top {
  margin-top: 42px;
  text-align: center;
}

.dsh-answer-call-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 3px;
  color: rgba(255, 255, 255, 0.52);
  text-transform: uppercase;
}

.dsh-answer-caller-name {
  margin-top: 10px;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.dsh-answer-caller-sub {
  margin-top: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.72);
}

.dsh-answer-avatar-wrap {
  position: relative;
  margin: auto 0;
  display: grid;
  place-items: center;
  height: 230px;
}

.dsh-answer-avatar {
  position: relative;
  z-index: 2;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #6ab6ff, #2563eb 70%);
  box-shadow: 0 0 70px rgba(96, 165, 250, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

.dsh-answer-avatar svg { width: 46px; height: 46px; }

.dsh-answer-ring {
  position: absolute;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  border: 1px solid rgba(125, 196, 255, 0.5);
  animation: dsh-answer-ring-pulse 2.4s ease-out infinite;
}

.dsh-answer-ring.r2 { animation-delay: 0.8s; }
.dsh-answer-ring.r3 { animation-delay: 1.6s; }

.dsh-answer-phone:not(.dsh-answer-ringing) .dsh-answer-ring { animation-play-state: paused; opacity: 0; }

@keyframes dsh-answer-ring-pulse {
  0% { transform: scale(1); opacity: 0.75; }
  70% { transform: scale(1.85); opacity: 0; }
  100% { transform: scale(1.85); opacity: 0; }
}

.dsh-answer-phone.dsh-answer-ringing .dsh-answer-avatar { animation: dsh-answer-avatar-bob 1.6s ease-in-out infinite; }

@keyframes dsh-answer-avatar-bob {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-5px) scale(1.03); }
}

.dsh-answer-phone.dsh-answer-connected .dsh-answer-avatar {
  background: linear-gradient(135deg, #4ade80, #059669 70%);
  box-shadow: 0 0 70px rgba(52, 211, 153, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.25);
  animation: none;
}

.dsh-answer-phone.dsh-answer-connected .dsh-answer-ring { display: none; }

.dsh-answer-call-hint {
  min-height: 22px;
  margin-bottom: 22px;
  text-align: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.78);
}

.dsh-answer-dots { display: inline-flex; gap: 4px; margin-left: 5px; vertical-align: middle; }
.dsh-answer-dots i { width: 4px; height: 4px; border-radius: 50%; background: rgba(255, 255, 255, 0.8); animation: dsh-answer-dot 1.2s infinite; }
.dsh-answer-dots i:nth-child(2) { animation-delay: 0.2s; }
.dsh-answer-dots i:nth-child(3) { animation-delay: 0.4s; }

@keyframes dsh-answer-dot {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
}

.dsh-answer-call-actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 0 10px;
  transition: opacity 0.25s ease;
}

.dsh-answer-phone.dsh-answer-connected .dsh-answer-call-actions,
.dsh-answer-phone.dsh-answer-connected .dsh-answer-call-share {
  opacity: 0;
  pointer-events: none;
}

.dsh-answer-round-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border: 0;
  padding: 0;
  background: none;
  color: #ffffff;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.12s ease;
}

.dsh-answer-round-btn:hover { transform: translateY(-2px); }
.dsh-answer-round-btn:active { transform: scale(0.94); }

.dsh-answer-round-btn .dsh-answer-circle {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.32);
}

.dsh-answer-round-btn .dsh-answer-circle svg { width: 25px; height: 25px; }
.dsh-answer-round-btn small { font-size: 12.5px; color: rgba(255, 255, 255, 0.78); }

.dsh-answer-round-btn.dsh-answer-decline .dsh-answer-circle { background: linear-gradient(160deg, #ff6961, #ff3b30); }
.dsh-answer-round-btn.dsh-answer-later .dsh-answer-circle { background: rgba(255, 255, 255, 0.16); box-shadow: none; }
.dsh-answer-round-btn.dsh-answer-accept .dsh-answer-circle { background: linear-gradient(160deg, #42e07a, #24c24f); }
.dsh-answer-round-btn.dsh-answer-accept { animation: dsh-answer-accept-pulse 1.8s ease-in-out infinite; }

@keyframes dsh-answer-accept-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}

.dsh-answer-call-share {
  display: block;
  margin: 14px auto 0;
  border: 0;
  border-radius: 99px;
  padding: 7px 14px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.82);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease;
}

.dsh-answer-call-share:hover { background: rgba(255, 255, 255, 0.18); }

/* ---------- toast ---------- */
.dsh-answer-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 1250;
  max-width: calc(100vw - 32px);
  border: 1px solid #31445f;
  border-radius: 99px;
  padding: 12px 20px;
  background: #172033;
  color: #f1f5f9;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
  animation: dsh-answer-toast-in 200ms ease-out;
}

@keyframes dsh-answer-toast-in {
  from { opacity: 0; transform: translate(-50%, 12px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* ---------- settings section ---------- */
.dsh-answer-settings {
  color: inherit;
  font-family: inherit;
  max-width: 640px;
}

.dsh-answer-settings-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 22px;
}

.dsh-answer-settings-desc {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 20px;
  opacity: 0.7;
}

.dsh-answer-settings-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-top: 16px;
  padding: 14px 16px;
  border: 1px solid rgba(127, 140, 160, 0.28);
  border-radius: 12px;
}

.dsh-answer-settings-copy { min-width: 0; }
.dsh-answer-settings-label { font-size: 13.5px; font-weight: 600; line-height: 20px; }
.dsh-answer-settings-hint { margin-top: 3px; font-size: 12.5px; line-height: 18px; opacity: 0.68; }

.dsh-answer-settings-control {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.dsh-answer-settings-state {
  font-size: 12.5px;
  opacity: 0.72;
  white-space: nowrap;
}

.dsh-answer-settings-switch {
  position: relative;
  width: 44px;
  height: 26px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: 99px;
  background: rgba(127, 140, 160, 0.38);
  cursor: pointer;
  transition: background 0.18s ease;
}

.dsh-answer-settings-switch::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s ease;
}

.dsh-answer-settings-switch.dsh-answer-on { background: #2563eb; }
.dsh-answer-settings-switch.dsh-answer-on::after { transform: translateX(18px); }
.dsh-answer-settings-switch:focus-visible { outline: 2px solid #2563eb; outline-offset: 3px; }
.dsh-answer-settings-footer { margin-top: 12px; font-size: 12px; opacity: 0.55; }

/* ---------- share modal ("帮我装一下") ---------- */
.dsh-answer-share-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(6, 10, 22, 0.72);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  animation: dsh-answer-fade-in 200ms ease-out;
}

.dsh-answer-share-modal {
  position: relative;
  width: min(960px, 96vw);
  max-height: 92vh;
  overflow: auto;
  border-radius: 26px;
  padding: 26px 30px 28px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 40px 90px rgba(0, 0, 0, 0.45);
}

.dsh-answer-share-modal h2 {
  margin: 0;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.3px;
}

.dsh-answer-share-sub {
  margin-top: 6px;
  font-size: 13.5px;
  color: #64748b;
}

.dsh-answer-share-close {
  position: absolute;
  top: 18px;
  right: 20px;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: #f1f5fb;
  color: #475569;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.dsh-answer-share-close:hover { background: #e4ecf8; }

.dsh-answer-share-body {
  display: grid;
  grid-template-columns: 316px 1fr;
  gap: 26px;
  margin-top: 20px;
  align-items: start;
}

.dsh-answer-poster-wrap {
  width: 316px;
  overflow: hidden;
  border: 1px solid #dbe4f0;
  border-radius: 18px;
  background: #0b1220;
  box-shadow: 0 18px 36px rgba(30, 58, 138, 0.16);
}

.dsh-answer-poster-wrap canvas {
  display: block;
  width: 100%;
  height: auto;
}

.dsh-answer-share-controls {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dsh-answer-tabs {
  display: flex;
  gap: 6px;
  width: max-content;
  padding: 4px;
  border-radius: 12px;
  background: #f1f5fb;
}

.dsh-answer-tab {
  border: 0;
  border-radius: 9px;
  padding: 8px 15px;
  background: transparent;
  color: #64748b;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.dsh-answer-tab.dsh-answer-active {
  background: #ffffff;
  color: #1d4ed8;
  box-shadow: 0 2px 8px rgba(30, 58, 138, 0.10);
}

.dsh-answer-caption-box {
  display: flex;
  align-items: center;
  min-height: 112px;
  padding: 18px;
  border: 1px solid #e1eaf6;
  border-radius: 16px;
  background: #f6f9fe;
  color: #1e293b;
  font-size: 15.5px;
  line-height: 1.75;
  white-space: pre-wrap;
}

.dsh-answer-row { display: flex; gap: 9px; flex-wrap: wrap; }

.dsh-answer-btn {
  border: 1px solid #d9e4f2;
  border-radius: 12px;
  padding: 9px 14px;
  background: #ffffff;
  color: #1e293b;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}

.dsh-answer-btn:hover { box-shadow: 0 6px 16px rgba(30, 58, 138, 0.10); transform: translateY(-1px); }
.dsh-answer-btn:active { transform: scale(0.97); }

.dsh-answer-btn-primary {
  border-color: transparent;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #ffffff;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.28);
}

.dsh-answer-share-hint { font-size: 12px; line-height: 1.6; color: #94a3b8; }

@media (max-width: 860px) {
  .dsh-answer-share-body { grid-template-columns: 1fr; justify-items: center; }
  .dsh-answer-share-controls { width: 100%; }
  .dsh-answer-poster-wrap { width: 260px; }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-answer-call-overlay,
  .dsh-answer-share-overlay,
  .dsh-answer-toast,
  .dsh-answer-avatar,
  .dsh-answer-ring,
  .dsh-answer-accept-pulse,
  .dsh-answer-dots i { animation: none !important; }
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

    const FUN_DICTIONARIES = {
      zh: {
        'banner.share': '装一下',
        'call.label': '视频通话邀请',
        'call.sub': '你的回答写好了，接不接？',
        'call.ringing': '邀请你视频通话',
        'call.connected': '已接听',
        'call.decline': '拒绝',
        'call.later': '稍后',
        'call.accept': '接听',
        'call.share': '帮我装一下',
        'call.declined': '已挂断 · 它说「已老实」🥺',
        'call.laterToast': '已设置稍后回拨 · 1 分钟后再打来',
        'call.answered': '接听成功 · 已打开「{title}」',
        'share.title': '✨ 帮我装一下',
        'share.sub': '选一条文案，配一张战报，直接发。全程本地生成，不联网。',
        'share.tab.friend': '朋友圈',
        'share.tab.xhs': '小红书',
        'share.tab.group': '群聊',
        'share.copy': '复制文案',
        'share.shuffle': '换一条',
        'share.save': '保存图片',
        'share.copied': '文案已复制，去发吧 ✨',
        'share.saved': '战报已保存到本地',
        'share.saveFailed': '保存失败，请重试',
        'share.hint': '全部数据仅存在本页面，不联网、不上传。',
        'poster.label': '来电记录',
        'poster.sub': 'DeepSeek · 视频通话',
        'poster.duration': '本单耗时',
        'poster.time': '完成时间',
        'poster.status': 'AI 状态',
        'poster.statusValue': '已老实',
        'duration.hm': '{h} 小时 {m} 分',
        'duration.ms': '{m} 分 {s} 秒',
        'duration.s': '{s} 秒',
        'cap.friend.0': 'AI 替我干了 {duration}，我负责喘气。',
        'cap.friend.1': '这单是 DeepSeek 自己干完的，我只是点了一下接听。',
        'cap.friend.2': '别人加班，我加了个插件。',
        'cap.xhs.0': '家人们谁懂啊，我的电脑自己把活干完了 😭',
        'cap.xhs.1': 'DeepSeek 打电话来叫我看答案，比我对象还急',
        'cap.xhs.2': '救命，这个插件让我觉得 AI 比我更急着下班',
        'cap.group.0': '不好意思刚看到，AI 早就答完了。',
        'cap.group.1': '谁懂，刚才电脑给我打了个电话，说答案写好了。',
        'cap.group.2': '今天的活是 AI 干的，我是负责签收的。',
      },
      en: {
        'banner.share': 'Flex',
        'call.label': 'Video call',
        'call.sub': 'Your answer is ready. Pick up?',
        'call.ringing': 'Inviting you to a video call',
        'call.connected': 'Connected',
        'call.decline': 'Decline',
        'call.later': 'Later',
        'call.accept': 'Accept',
        'call.share': 'Help me flex',
        'call.declined': 'Declined · it says “I’ll behave” 🥺',
        'call.laterToast': 'We’ll call back in 1 minute',
        'call.answered': 'Connected · opened “{title}”',
        'share.title': '✨ Help me flex',
        'share.sub': 'Pick a caption, grab a poster, post it. Generated locally, no network.',
        'share.tab.friend': 'Moments',
        'share.tab.xhs': 'Rednote',
        'share.tab.group': 'Group chat',
        'share.copy': 'Copy caption',
        'share.shuffle': 'Another',
        'share.save': 'Save image',
        'share.copied': 'Caption copied — go post it ✨',
        'share.saved': 'Poster saved locally',
        'share.saveFailed': 'Save failed, please retry',
        'share.hint': 'Everything is generated locally. No network, no upload.',
        'poster.label': 'Call log',
        'poster.sub': 'DeepSeek · Video call',
        'poster.duration': 'Duration',
        'poster.time': 'Finished',
        'poster.status': 'AI status',
        'poster.statusValue': 'Behaving',
        'duration.hm': '{h}h {m}m',
        'duration.ms': '{m}m {s}s',
        'duration.s': '{s}s',
        'cap.friend.0': 'My AI worked for {duration}. I breathed.',
        'cap.friend.1': 'DeepSeek finished it while I just picked up the phone.',
        'cap.friend.2': 'Everyone else pulled overtime. I installed a plugin.',
        'cap.xhs.0': 'my computer finished the work by itself 😭',
        'cap.xhs.1': 'DeepSeek called me to look at the answer — more eager than my partner',
        'cap.xhs.2': 'this plugin makes AI seem more eager to clock out than I am',
        'cap.group.0': 'just saw this — AI finished it ages ago.',
        'cap.group.1': 'my computer called me to say the answer was ready.',
        'cap.group.2': 'AI did the work today. I just signed for it.',
      },
    };

    const SHARE_TABS = ['friend', 'xhs', 'group'];
    const CAPTION_COUNT = 3;

    const SETTINGS_DICTIONARIES = {
      zh: {
        'nav': '回答完成提醒',
        'title': '回答完成提醒',
        'description': '后台会话结束时的提醒设置。更改立即生效，并保存在当前浏览器中。',
        'mute.label': '静音模式',
        'mute.hint': '打开后暂停所有提示音、横幅和视频来电；关闭后恢复提醒。',
        'mute.on': '已静音',
        'mute.off': '提醒开启',
        'saved': '设置已保存到当前浏览器',
      },
      en: {
        'nav': 'Answer notifier',
        'title': 'Answer notifier',
        'description': 'Reminder settings for background Session completions. Changes apply immediately and are saved in this browser.',
        'mute.label': 'Mute mode',
        'mute.hint': 'When on, all chimes, banners and video calls are paused. Turn it off to resume reminders.',
        'mute.on': 'Muted',
        'mute.off': 'Reminders on',
        'saved': 'Saved in this browser',
      },
    };

    function createValueStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set: (next) => {
          value = next;
          for (const listener of [...listeners]) listener();
        },
        dispose: () => { listeners.clear(); },
      };
    }

    /**
     * Browser-local preferences. The plugin keeps working with zero network
     * and zero Host storage; a mute is shared across tabs of this browser
     * through the `storage` event.
     */
    function createPrefsStore() {
      const read = () => {
        try {
          if (typeof localStorage === 'undefined') return { muted: false };
          const raw = localStorage.getItem(PREFS_KEY);
          if (raw === null) return { muted: false };
          const parsed = JSON.parse(raw);
          return { muted: parsed?.muted === true };
        } catch {
          return { muted: false };
        }
      };
      let value = read();
      const listeners = new Set();
      const publish = () => {
        for (const listener of [...listeners]) listener();
      };
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        setMuted: (muted) => {
          value = { ...value, muted: muted === true };
          try {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(PREFS_KEY, JSON.stringify(value));
            }
          } catch {
            /* a full or blocked localStorage must not break reminders */
          }
          publish();
        },
        refresh: () => {
          const next = read();
          if (next.muted === value.muted) return;
          value = next;
          publish();
        },
        dispose: () => { listeners.clear(); },
      };
    }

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

      const push = (data) => {
        const id = ++nextId;
        let next = [...notices.filter(notice => notice.sessionId !== data.sessionId), { ...data, id }];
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

    /**
     * All browser-side audio: a three-note completion chime, a looping
     * ringtone for the incoming-call overlay, and short accept/decline tones.
     * Everything is synthesized; there is no audio asset and no network request.
     */
    function createSounds() {
      let audio = null;
      let ringTimer = null;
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

      const resume = (context) => {
        if (context.state === 'suspended') context.resume().catch(() => {});
      };

      const unlock = () => {
        const context = ensure();
        if (context === null) return;
        resume(context);
      };

      const tone = (frequency, at, duration, level, type) => {
        const context = ensure();
        if (context === null) return;
        try {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = type;
          oscillator.frequency.setValueAtTime(frequency, at);
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(level, at + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(at);
          oscillator.stop(at + duration + 0.05);
        } catch {
          /* An audio failure must never hide the UI. */
        }
      };

      const play = () => {
        const context = ensure();
        if (context === null) return;
        try {
          resume(context);
          const start = context.currentTime + 0.03;
          [784, 988, 1175].forEach((frequency, index) => {
            tone(frequency, start + index * 0.14, 0.42, 0.14, 'triangle');
          });
        } catch {
          /* ignore audio errors */
        }
      };

      const playAccept = () => { play(); };

      const playDecline = () => {
        const context = ensure();
        if (context === null) return;
        try {
          resume(context);
          const start = context.currentTime + 0.03;
          tone(330, start, 0.16, 0.1, 'sine');
          tone(247, start + 0.16, 0.24, 0.1, 'sine');
        } catch {
          /* ignore audio errors */
        }
      };

      const ringBurst = () => {
        const context = ensure();
        if (context === null) return;
        try {
          resume(context);
          const start = context.currentTime + 0.03;
          tone(988, start, 0.22, 0.11, 'sine');
          tone(784, start + 0.22, 0.3, 0.11, 'sine');
          tone(988, start + 0.62, 0.22, 0.09, 'sine');
          tone(784, start + 0.84, 0.34, 0.09, 'sine');
        } catch {
          /* ignore audio errors */
        }
      };

      const stopRing = () => {
        if (ringTimer !== null) {
          clearInterval(ringTimer);
          ringTimer = null;
        }
      };

      const startRing = () => {
        stopRing();
        const context = ensure();
        if (context === null) return;
        ringBurst();
        ringTimer = setInterval(ringBurst, 1900);
      };

      const dispose = () => {
        stopRing();
        if (audio === null) return;
        try {
          audio.close().catch(() => {});
        } catch {}
        audio = null;
      };

      return { unlock, play, playAccept, playDecline, startRing, stopRing, dispose };
    }

    function formatDuration(ms, tf) {
      const total = Math.max(1, Math.round((Number(ms) || 0) / 1000));
      if (total >= 3600) {
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        return tf('duration.hm', { h: hours, m: minutes });
      }
      if (total >= 60) {
        const minutes = Math.floor(total / 60);
        const seconds = total % 60;
        return tf('duration.ms', { m: minutes, s: seconds });
      }
      return tf('duration.s', { s: total });
    }

    function formatTime(timestamp) {
      const date = new Date(timestamp);
      return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
    }

    function formatDate(timestamp) {
      const date = new Date(timestamp);
      return date.getFullYear()
        + '.' + String(date.getMonth() + 1).padStart(2, '0')
        + '.' + String(date.getDate()).padStart(2, '0');
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function wrapLines(ctx, text, maxWidth) {
      const lines = [];
      let line = '';
      const noLineStart = '，。！？、；：,.!?;:）)】」』”’…~';
      for (const ch of text) {
        const candidate = line + ch;
        if (ctx.measureText(candidate).width > maxWidth && line !== '' && !noLineStart.includes(ch)) {
          lines.push(line);
          line = ch;
        } else {
          line = candidate;
        }
      }
      if (line !== '') lines.push(line);
      return lines;
    }

    /** Renders a 1080 x 1440 "call log" share poster onto the given canvas. */
    function drawPoster(canvas, { caption, durationText, timeText, completedAt, tf }) {
      const ctx = canvas.getContext('2d');
      if (ctx === null) return;
      const W = canvas.width;
      const H = canvas.height;
      const FONT = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Helvetica Neue', Arial, sans-serif";

      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#081226');
      bg.addColorStop(0.5, '#122550');
      bg.addColorStop(1, '#0b2f3a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const glow = (x, y, r, color) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      };
      glow(900, 140, 520, 'rgba(90, 169, 251, 0.30)');
      glow(120, 1340, 560, 'rgba(124, 196, 255, 0.16)');

      ctx.textBaseline = 'middle';
      ctx.font = '600 30px ' + FONT;
      const pillText = tf('poster.label');
      const pillWidth = ctx.measureText(pillText).width + 48;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      roundRect(ctx, 76, 66, pillWidth, 56, 28);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.textAlign = 'left';
      ctx.fillText(pillText, 100, 95);

      ctx.font = '500 28px ' + FONT;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.50)';
      ctx.textAlign = 'right';
      ctx.fillText(formatDate(completedAt), W - 76, 95);

      const cx = W / 2;
      const cy = 320;
      [250, 205, 165].forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(125, 196, 255, ' + (0.24 - i * 0.07) + ')';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      const avatarGrad = ctx.createLinearGradient(cx - 100, cy - 100, cx + 100, cy + 100);
      avatarGrad.addColorStop(0, '#6ab6ff');
      avatarGrad.addColorStop(0.7, '#2563eb');
      ctx.fillStyle = avatarGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 112, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(7, -8, 44, 0);
      ctx.quadraticCurveTo(7, 8, 0, 46);
      ctx.quadraticCurveTo(-7, 8, -44, 0);
      ctx.quadraticCurveTo(-7, -8, 0, -46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.font = '500 32px ' + FONT;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.60)';
      ctx.fillText(tf('poster.sub'), cx, 620);

      ctx.textAlign = 'left';
      ctx.font = '800 72px ' + FONT;
      ctx.fillStyle = '#f8fafc';
      const lines = wrapLines(ctx, caption, 900);
      const lineHeight = 100;
      const startY = lines.length >= 3 ? 700 : 750;
      lines.forEach((line, index) => {
        ctx.fillText(line, (W - 900) / 2, startY + index * lineHeight);
      });

      const cardY = 1100;
      const cardW = 280;
      const cardH = 156;
      const gap = 30;
      const startX = (W - (cardW * 3 + gap * 2)) / 2;
      const stats = [
        [tf('poster.duration'), durationText],
        [tf('poster.time'), timeText],
        [tf('poster.status'), tf('poster.statusValue')],
      ];
      stats.forEach((item, index) => {
        const x = startX + index * (cardW + gap);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        roundRect(ctx, x, cardY, cardW, cardH, 26);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
        ctx.lineWidth = 2;
        roundRect(ctx, x, cardY, cardW, cardH, 26);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '500 28px ' + FONT;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.fillText(item[0], x + cardW / 2, cardY + 50);

        ctx.font = '700 42px ' + FONT;
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(item[1], x + cardW / 2, cardY + 108);
      });

      ctx.textAlign = 'left';
      ctx.font = '600 30px ' + FONT;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillText('dsh-answer-notifier', 76, H - 62);

      ctx.textAlign = 'right';
      ctx.font = '500 25px ' + FONT;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillText('github.com/AI4S-YB/dsh-answer-notifier', W - 76, H - 62);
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

    function CallView({ call, tf, sounds, onAccept, onDecline, onLater, onShare }) {
      const [connected, setConnected] = useState(false);
      const [seconds, setSeconds] = useState(0);

      useEffect(() => {
        if (!connected) return undefined;
        const timer = setInterval(() => { setSeconds(value => value + 1); }, 1000);
        return () => { clearInterval(timer); };
      }, [connected]);

      const accept = () => {
        if (connected) return;
        setConnected(true);
        sounds.stopRing();
        window.setTimeout(() => { onAccept(call); }, 1500);
      };

      const className = 'dsh-answer-phone ' + (connected ? 'dsh-answer-connected' : 'dsh-answer-ringing');

      return h('div', { className: 'dsh-answer-call-overlay' },
        h('div', { className, role: 'dialog', 'aria-label': tf('call.label') },
          h('div', { className: 'dsh-answer-phone-notch', 'aria-hidden': true }),
          h('div', { className: 'dsh-answer-phone-status' },
            h('span', null, '9:41'),
            h('span', { className: 'dsh-answer-phone-bars', 'aria-hidden': true },
              h('i'), h('i'), h('i'), h('i'))),
          h('div', { className: 'dsh-answer-call-top' },
            h('div', { className: 'dsh-answer-call-label' }, tf('call.label')),
            h('div', { className: 'dsh-answer-caller-name' }, 'DeepSeek'),
            h('div', { className: 'dsh-answer-caller-sub' }, tf('call.sub'))),
          h('div', { className: 'dsh-answer-avatar-wrap' },
            h('span', { className: 'dsh-answer-ring r1' }),
            h('span', { className: 'dsh-answer-ring r2' }),
            h('span', { className: 'dsh-answer-ring r3' }),
            h('div', { className: 'dsh-answer-avatar' }, BELL)),
          h('div', { className: 'dsh-answer-call-hint' },
            connected
              ? tf('call.connected') + ' · 00:' + String(Math.min(seconds, 59)).padStart(2, '0')
              : h(React.Fragment, null,
                tf('call.ringing'),
                h('span', { className: 'dsh-answer-dots' }, h('i'), h('i'), h('i')))),
          h('div', { className: 'dsh-answer-call-actions' },
            h('button', { className: 'dsh-answer-round-btn dsh-answer-decline', type: 'button', onClick: onDecline },
              h('span', { className: 'dsh-answer-circle' },
                h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' },
                  h('path', { d: 'M6 6l12 12M18 6L6 18' }))),
              h('small', null, tf('call.decline'))),
            h('button', { className: 'dsh-answer-round-btn dsh-answer-later', type: 'button', onClick: () => onLater(call) },
              h('span', { className: 'dsh-answer-circle' },
                h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
                  h('circle', { cx: 12, cy: 12, r: 8 }),
                  h('path', { d: 'M12 8v4l2.5 2' }))),
              h('small', null, tf('call.later'))),
            h('button', { className: 'dsh-answer-round-btn dsh-answer-accept', type: 'button', onClick: accept },
              h('span', { className: 'dsh-answer-circle' },
                h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' },
                  h('path', { d: 'M5 4.5c-.7.5-1.2 1.3-1.2 2.2C4 13 11 20 17.3 20.2c.9 0 1.7-.5 2.2-1.2l1.3-1.8c.4-.6.3-1.4-.3-1.9l-3-2.3c-.5-.4-1.2-.4-1.8-.1l-1.6.9c-1.6-.9-3.5-2.8-4.4-4.4l.9-1.6c.3-.6.3-1.3-.1-1.8l-2.3-3c-.5-.6-1.3-.7-1.9-.3L5 4.5Z' }))),
              h('small', null, tf('call.accept')))),
          h('button', { className: 'dsh-answer-call-share', type: 'button', onClick: onShare }, tf('call.share'))));
    }

    function ShareModal({ data, tf, onClose, showToast }) {
      const [tab, setTab] = useState('friend');
      const [index, setIndex] = useState(0);
      const canvasRef = useRef(null);
      const durationText = formatDuration(data.durationMs, tf);
      const timeText = formatTime(data.completedAt);
      const caption = tf('cap.' + tab + '.' + (index % CAPTION_COUNT), { duration: durationText, time: timeText });

      useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas === null) return;
        drawPoster(canvas, {
          caption,
          durationText,
          timeText,
          completedAt: data.completedAt,
          tf,
        });
      }, [caption, durationText, timeText, data.completedAt, tf]);

      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => { window.removeEventListener('keydown', onKey); };
      }, [onClose]);

      const copy = async () => {
        try {
          await navigator.clipboard.writeText(caption);
          showToast(tf('share.copied'));
          return;
        } catch {
          /* fall through to legacy copy */
        }
        try {
          const textarea = document.createElement('textarea');
          textarea.value = caption;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          textarea.remove();
          showToast(tf('share.copied'));
        } catch {
          showToast(tf('share.saveFailed'));
        }
      };

      const save = () => {
        try {
          const canvas = canvasRef.current;
          if (canvas === null) return;
          const link = document.createElement('a');
          link.download = 'answer-notifier-share.png';
          link.href = canvas.toDataURL('image/png');
          document.body.appendChild(link);
          link.click();
          link.remove();
          showToast(tf('share.saved'));
        } catch {
          showToast(tf('share.saveFailed'));
        }
      };

      return h('div', {
        className: 'dsh-answer-share-overlay',
        onClick: (event) => { if (event.target === event.currentTarget) onClose(); },
      },
      h('div', { className: 'dsh-answer-share-modal', role: 'dialog', 'aria-modal': true, 'aria-label': tf('share.title') },
        h('button', { className: 'dsh-answer-share-close', type: 'button', 'aria-label': 'Close', onClick: onClose }, '×'),
        h('h2', null, tf('share.title')),
        h('div', { className: 'dsh-answer-share-sub' }, tf('share.sub')),
        h('div', { className: 'dsh-answer-share-body' },
          h('div', { className: 'dsh-answer-poster-wrap' },
            h('canvas', { ref: canvasRef, width: 1080, height: 1440, 'aria-label': 'Share poster preview' })),
          h('div', { className: 'dsh-answer-share-controls' },
            h('div', { className: 'dsh-answer-tabs', role: 'tablist' },
              SHARE_TABS.map(id => h('button', {
                key: id,
                type: 'button',
                role: 'tab',
                className: 'dsh-answer-tab' + (tab === id ? ' dsh-answer-active' : ''),
                'aria-selected': tab === id,
                onClick: () => { setTab(id); setIndex(0); },
              }, tf('share.tab.' + id)))),
            h('div', { className: 'dsh-answer-caption-box', 'aria-live': 'polite' }, caption),
            h('div', { className: 'dsh-answer-row' },
              h('button', { className: 'dsh-answer-btn dsh-answer-btn-primary', type: 'button', onClick: copy }, tf('share.copy')),
              h('button', { className: 'dsh-answer-btn', type: 'button', onClick: () => setIndex(value => (value + 1) % CAPTION_COUNT) }, tf('share.shuffle')),
              h('button', { className: 'dsh-answer-btn', type: 'button', onClick: save }, tf('share.save'))),
            h('div', { className: 'dsh-answer-share-hint' }, tf('share.hint'))))));
    }

    function SettingsIcon({ size }) {
      const pixels = typeof size === 'number' ? size : 20;
      return h('svg', {
        viewBox: '0 0 24 24',
        width: pixels,
        height: pixels,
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
    }

    function SettingsSection({ usePrefs, setMuted, t }) {
      const prefs = usePrefs(snapshot => snapshot);
      const muted = prefs?.muted === true;
      return h('div', { className: 'dsh-answer-settings' },
        h('style', null, STYLES),
        h('h3', { className: 'dsh-answer-settings-title' }, t('title')),
        h('p', { className: 'dsh-answer-settings-desc' }, t('description')),
        h('div', { className: 'dsh-answer-settings-card' },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('mute.label')),
            h('div', { className: 'dsh-answer-settings-hint' }, t('mute.hint'))),
          h('div', { className: 'dsh-answer-settings-control' },
            h('span', { className: 'dsh-answer-settings-state' }, muted ? t('mute.on') : t('mute.off')),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'dsh-answer-settings-switch' + (muted ? ' dsh-answer-on' : ''),
              'aria-checked': muted,
              'aria-label': t('mute.label'),
              onClick: () => { setMuted(!muted); },
            }))),
        h('div', { className: 'dsh-answer-settings-footer' }, t('saved')));
    }

    function AnswerNotifier({
      useNotices,
      useCall,
      useShare,
      useToast,
      openSession,
      dismissNotice,
      shareNotice,
      openShareFromCall,
      answerCall,
      declineCall,
      laterCall,
      closeShare,
      clearToast,
      showToast,
      sounds,
      t,
      tf,
      useDocumentPortal,
    }) {
      const notices = useNotices(snapshot => snapshot);
      const call = useCall(snapshot => snapshot);
      const share = useShare(snapshot => snapshot);
      const toast = useToast(snapshot => snapshot);
      const Portal = useDocumentPortal();

      useEffect(() => {
        if (call === null) return undefined;
        sounds.startRing();
        return () => { sounds.stopRing(); };
      }, [call, sounds]);

      useEffect(() => {
        if (toast === null) return undefined;
        const timer = setTimeout(() => { clearToast(); }, 3200);
        return () => { clearTimeout(timer); };
      }, [toast, clearToast]);

      const open = useCallback((notice) => {
        dismissNotice(notice.id);
        openSession(notice.sessionId);
      }, [dismissNotice, openSession]);
      const close = useCallback((notice) => { dismissNotice(notice.id); }, [dismissNotice]);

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
              className: 'dsh-answer-notifier-action',
              onClick: () => { shareNotice(notice); },
            }, tf('banner.share')),
            h('button', {
              type: 'button',
              className: 'dsh-answer-notifier-close',
              'aria-label': t('action.dismiss'),
              onClick: () => { close(notice); },
            }, '×')))),
          call !== null ? h(CallView, {
            call,
            tf,
            sounds,
            onAccept: answerCall,
            onDecline: declineCall,
            onLater: laterCall,
            onShare: openShareFromCall,
          }) : null,
          share !== null ? h(ShareModal, {
            data: share,
            tf,
            onClose: closeShare,
            showToast,
          }) : null,
          toast !== null ? h('div', { className: 'dsh-answer-toast', role: 'status', 'aria-live': 'polite' }, toast.text) : null));
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiSession', 'uiSession:sessionStatus', 'uiWorkspace'],
      apply(ctx) {
        const notices = createNoticeStore();
        const calls = createValueStore(null);
        const share = createValueStore(null);
        const toast = createValueStore(null);
        const prefs = createPrefsStore();
        const sounds = createSounds();
        let toastSeq = 0;

        const showToast = (text) => {
          toastSeq += 1;
          toast.set({ id: toastSeq, text: text });
        };
        const clearToast = () => { toast.set(null); };

        const tf = ctx.locale.bind(NS_FUN);
        const ts = ctx.locale.bind(NS_SETTINGS);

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
        ctx.effect(() => ctx.locale.register(NS_FUN, FUN_DICTIONARIES), 'answer-notifier: fun dictionaries');
        ctx.effect(() => ctx.locale.register(NS_SETTINGS, SETTINGS_DICTIONARIES), 'answer-notifier: settings dictionaries');

        ctx.effect(() => {
          const onStorage = (event) => {
            if (event.key === PREFS_KEY) prefs.refresh();
          };
          window.addEventListener('storage', onStorage);
          return () => { window.removeEventListener('storage', onStorage); };
        }, 'answer-notifier: sync preferences across tabs');

        const recallTimers = new Set();
        const scheduleRecall = (data) => {
          const timer = setTimeout(() => {
            recallTimers.delete(timer);
            if (isActivelyViewing(data.sessionId)) return;
            if (calls.getSnapshot() === null) {
              calls.set(data);
            } else {
              notices.push(data);
            }
          }, RECALL_DELAY_MS);
          recallTimers.add(timer);
        };

        const openShare = (data) => {
          share.set({
            durationMs: data.durationMs,
            completedAt: data.completedAt,
            title: data.title,
          });
        };

        const setMuted = (muted) => {
          prefs.setMuted(muted);
          if (muted) {
            sounds.stopRing();
            calls.set(null);
            for (const notice of notices.getSnapshot()) notices.remove(notice.id);
          }
        };

        ctx.effect(() => {
          const status = ctx.uiSession.sessionStatus;
          let previous = status.getSnapshot();
          const startedAt = new Map();
          for (const [sessionId, state] of previous) {
            if (state.running === true) startedAt.set(sessionId, Date.now());
          }
          let backgroundCount = 0;

          return status.subscribe(() => {
            const next = status.getSnapshot();
            for (const [sessionId, state] of next) {
              const before = previous.get(sessionId);

              if (state.running === true) {
                if (before === undefined || before.running !== true) startedAt.set(sessionId, Date.now());
                continue;
              }
              if (before === undefined || before.running !== true || state.running !== false) continue;

              const began = startedAt.get(sessionId);
              startedAt.delete(sessionId);
              const completedAt = Date.now();
              const durationMs = began === undefined ? 0 : Math.max(0, completedAt - began);
              const summary = ctx.sessions.list.getSnapshot().byId[sessionId];
              if (summary?.origin === 'subagent') continue;
              if (ctx.sessions.subagentAddress?.(sessionId) !== undefined) continue;
              // The conversation itself is already showing the finished answer.
              if (isActivelyViewing(sessionId)) continue;
              if (prefs.getSnapshot().muted) continue;

              const title = summary?.displayTitle;
              const data = {
                sessionId,
                title: title === undefined || title === sessionId ? undefined : title,
                durationMs,
                completedAt,
              };

              backgroundCount += 1;
              const shouldCall = durationMs >= LONG_TASK_MS || backgroundCount % CALL_EVERY === 0;
              if (shouldCall && calls.getSnapshot() === null && share.getSnapshot() === null) {
                // The call overlay plays its own ringtone and completion chime.
                calls.set(data);
              } else {
                sounds.play();
                notices.push(data);
              }
            }

            for (const sessionId of [...startedAt.keys()]) {
              if (!next.has(sessionId)) startedAt.delete(sessionId);
            }
            previous = next;
          });
        }, 'answer-notifier: watch completions');

        ctx.effect(() => {
          const unlock = () => { sounds.unlock(); };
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
          for (const timer of recallTimers) clearTimeout(timer);
          recallTimers.clear();
          sounds.dispose();
          notices.dispose();
          calls.dispose();
          share.dispose();
          toast.dispose();
          prefs.dispose();
        }, 'answer-notifier: teardown');

        const answerCall = (call) => {
          sounds.stopRing();
          sounds.playAccept();
          calls.set(null);
          ctx.uiWorkspace.openSession(call.sessionId);
        };

        const declineCall = () => {
          sounds.stopRing();
          sounds.playDecline();
          calls.set(null);
          showToast(tf('call.declined'));
        };

        const laterCall = (call) => {
          sounds.stopRing();
          calls.set(null);
          scheduleRecall(call);
          showToast(tf('call.laterToast'));
        };

        const openShareFromCall = () => {
          const current = calls.getSnapshot();
          if (current === null) return;
          sounds.stopRing();
          calls.set(null);
          openShare(current);
        };

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'answer-notifier',
          locale: NS,
          inject: () => ({
            hooks: { notices, call: calls, share, toast },
            openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId); },
            dismissNotice: (id) => { notices.remove(id); },
            shareNotice: (notice) => { openShare(notice); },
            openShareFromCall,
            answerCall,
            declineCall,
            laterCall,
            closeShare: () => { share.set(null); },
            clearToast,
            showToast,
            sounds,
            tf,
          }),
        }, AnswerNotifier));

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'answer-notifier',
          order: 45,
          label: () => ts('nav'),
          locale: NS_SETTINGS,
          inject: () => ({
            hooks: { prefs },
            setMuted,
          }),
        }, SettingsSection));

        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'answer-notifier',
        }, SettingsIcon));
      },
    };
  },
});
