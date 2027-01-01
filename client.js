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
  padding: 0 12px;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

.dsh-answer-avatar-img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.dsh-answer-avatar-initial {
  font-size: 44px;
  font-weight: 800;
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
}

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

/* ---------- BP pager theme ---------- */
.dsh-answer-pager {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 336px;
  max-width: calc(100vw - 36px);
  padding: 20px 22px 22px;
  border-radius: 34px;
  color: #d7e3d4;
  background: linear-gradient(160deg, #2a2f36, #101318 55%, #1b2028);
  box-shadow: 0 40px 90px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  animation: dsh-answer-vibrate 0.55s ease-in-out infinite;
}

.dsh-answer-pager.dsh-answer-pager-connected { animation: none; }

@keyframes dsh-answer-vibrate {
  0%, 100% { transform: translate(0, 0) rotate(0); }
  20% { transform: translate(-2px, 1px) rotate(-0.5deg); }
  40% { transform: translate(2px, -1px) rotate(0.5deg); }
  60% { transform: translate(-1px, -1px) rotate(-0.3deg); }
  80% { transform: translate(1px, 1px) rotate(0.3deg); }
}

.dsh-answer-pager-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  color: rgba(215, 227, 212, 0.55);
  text-transform: uppercase;
}

.dsh-answer-pager-signal { display: flex; align-items: flex-end; gap: 2px; height: 10px; }
.dsh-answer-pager-signal i { display: block; width: 3px; border-radius: 1px; background: rgba(215, 227, 212, 0.55); }
.dsh-answer-pager-signal i:nth-child(1) { height: 4px; }
.dsh-answer-pager-signal i:nth-child(2) { height: 6px; }
.dsh-answer-pager-signal i:nth-child(3) { height: 8px; }
.dsh-answer-pager-signal i:nth-child(4) { height: 10px; }

.dsh-answer-pager-screen {
  position: relative;
  min-height: 186px;
  overflow: hidden;
  padding: 16px 18px 14px;
  border-radius: 14px;
  color: #12361f;
  background: linear-gradient(160deg, #c3e8b0, #9ed389);
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(0, 0, 0, 0.12);
  font-family: 'Courier New', ui-monospace, 'PingFang SC', 'Hiragino Sans GB', monospace;
}

.dsh-answer-pager-screen::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(18, 54, 31, 0.06) 0 1px, transparent 1px 3px);
}

.dsh-answer-pager-meta {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  opacity: 0.75;
}

.dsh-answer-pager-big {
  margin-top: 13px;
  font-size: 21px;
  font-weight: 800;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.dsh-answer-pager-body {
  margin-top: 7px;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.dsh-answer-pager-actions { display: flex; gap: 8px; }

.dsh-answer-pager-btn {
  flex: 1;
  padding: 11px 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}

.dsh-answer-pager-btn:hover { background: rgba(255, 255, 255, 0.12); }
.dsh-answer-pager-btn:active { transform: scale(0.96); }

.dsh-answer-pager-btn.dsh-answer-pager-call {
  border-color: transparent;
  background: linear-gradient(160deg, #42e07a, #24c24f);
  color: #04210f;
  box-shadow: 0 8px 18px rgba(36, 194, 79, 0.3);
}

.dsh-answer-pager-btn.dsh-answer-pager-call:hover { background: linear-gradient(160deg, #5bea8f, #2fd35c); }

.dsh-answer-pager-share {
  padding: 0;
  border: 0;
  background: transparent;
  color: rgba(215, 227, 212, 0.55);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  align-self: center;
}

.dsh-answer-pager-share:hover { color: rgba(215, 227, 212, 0.85); }

/* ---------- classic 90s pager shell (original design, no brand marks) ---------- */
.dsh-answer-pager-shell {
  position: relative;
  width: 420px;
  max-width: calc(100vw - 28px);
  padding-bottom: 16px;
  animation: dsh-answer-pager-vibrate 0.55s ease-in-out infinite;
}

.dsh-answer-pager-shell.dsh-answer-pager-connected { animation: none; }

@keyframes dsh-answer-pager-vibrate {
  0%, 100% { transform: translate(0, 0) rotate(0); }
  20% { transform: translate(-2px, 1px) rotate(-0.4deg); }
  40% { transform: translate(2px, -1px) rotate(0.4deg); }
  60% { transform: translate(-1px, -1px) rotate(-0.25deg); }
  80% { transform: translate(1px, 1px) rotate(0.25deg); }
}

.dsh-answer-pager-clip {
  position: absolute;
  left: 50%;
  bottom: 0;
  z-index: 0;
  width: 168px;
  height: 46px;
  border-radius: 0 0 16px 16px;
  background: linear-gradient(180deg, #1c1f23, #090a0c);
  box-shadow: 0 10px 18px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transform: translateX(-50%);
}

.dsh-answer-pager-casing {
  position: relative;
  z-index: 1;
  padding: 20px 24px 18px;
  border-radius: 28px 28px 36px 36px;
  background:
    radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 4px 4px,
    linear-gradient(155deg, #3a3f46 0%, #1b1e23 34%, #0c0e11 68%, #20242a 100%);
  box-shadow:
    0 36px 80px rgba(0, 0, 0, 0.6),
    0 2px 0 rgba(255, 255, 255, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    inset 0 -4px 10px rgba(0, 0, 0, 0.65);
}

.dsh-answer-pager-chrome {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px;
  color: #8b949f;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.7), 0 1px 0 rgba(255, 255, 255, 0.08);
}

.dsh-answer-pager-led {
  width: 7px;
  height: 7px;
  margin-right: 2px;
  border-radius: 50%;
  background: #ff3b30;
  box-shadow: 0 0 8px rgba(255, 59, 48, 0.9);
  animation: dsh-answer-led-blink 1s steps(2, end) infinite;
}

.dsh-answer-pager-connected .dsh-answer-pager-led {
  background: #30d158;
  box-shadow: 0 0 8px rgba(48, 209, 88, 0.8);
  animation: none;
}

@keyframes dsh-answer-led-blink {
  0%, 45% { opacity: 1; }
  50%, 100% { opacity: 0.25; }
}

.dsh-answer-pager-model { margin-left: auto; font-weight: 600; letter-spacing: 1px; color: #6f7882; }

.dsh-answer-pager-bezel {
  margin-top: 14px;
  padding: 11px;
  border-radius: 16px;
  background: linear-gradient(160deg, #30353b, #0f1114);
  box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.09);
}

.dsh-answer-pager-lcd {
  position: relative;
  min-height: 190px;
  overflow: hidden;
  padding: 14px 16px 12px;
  border-radius: 9px;
  color: #1d2b18;
  background: linear-gradient(160deg, #b9c8a6 0%, #9eaf89 48%, #8b9e76 100%);
  box-shadow: inset 0 3px 12px rgba(0, 0, 0, 0.52), inset 0 0 0 1px rgba(0, 0, 0, 0.35);
  font-family: 'Courier New', ui-monospace, 'PingFang SC', 'Hiragino Sans GB', monospace;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.22);
}

.dsh-answer-pager-lcd::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(20, 36, 16, 0.07) 0 1px, transparent 1px 3px);
}

.dsh-answer-pager-lcd > * { position: relative; z-index: 1; }

.dsh-answer-pager-lcd-meta {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;
  opacity: 0.78;
}

.dsh-answer-pager-caller-row { display: flex; align-items: center; gap: 12px; margin-top: 12px; }

.dsh-answer-pager-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  overflow: hidden;
  border: 2px solid rgba(29, 43, 24, 0.55);
  border-radius: 9px;
  background: #7f946c;
  color: rgba(29, 43, 24, 0.82);
  font-size: 22px;
  font-weight: 800;
  object-fit: cover;
}

img.dsh-answer-pager-avatar {
  background: #b9c8a6;
  filter: grayscale(1) contrast(1.25) brightness(0.92);
  mix-blend-mode: multiply;
}

.dsh-answer-pager-caller-name {
  font-size: 22px;
  font-weight: 800;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.dsh-answer-pager-text {
  margin-top: 8px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.dsh-answer-pager-keys {
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr;
  gap: 9px;
  margin-top: 13px;
  padding: 0 2px;
}

.dsh-answer-pager-key {
  border: 0;
  border-radius: 11px;
  padding: 11px 6px;
  background: linear-gradient(180deg, #cfc7ab 0%, #aba287 55%, #92896f 100%);
  color: #1d1c17;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.3px;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 3px 0 #5c5644, 0 6px 10px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.dsh-answer-pager-key:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #5c5644, 0 3px 6px rgba(0, 0, 0, 0.35);
}

.dsh-answer-pager-key.dsh-answer-pager-key-green {
  background: linear-gradient(180deg, #b9de9f 0%, #8dbb78 55%, #6f9a5d 100%);
  box-shadow: 0 3px 0 #3f5d35, 0 6px 10px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.dsh-answer-pager-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding: 0 4px;
}

.dsh-answer-pager-bottom .dsh-answer-pager-share { color: rgba(215, 227, 212, 0.55); }

.dsh-answer-pager-speaker { display: flex; align-items: center; gap: 3px; }

.dsh-answer-pager-speaker i {
  display: block;
  width: 3px;
  height: 13px;
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.5);
  transform: skewX(-18deg);
}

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
  margin-top: 10px;
  padding: 14px 16px;
  border: 1px solid rgba(127, 140, 160, 0.28);
  border-radius: 12px;
}

.dsh-answer-settings-card:first-of-type { margin-top: 0; }
.dsh-answer-settings-card.dsh-answer-column { flex-direction: column; align-items: stretch; gap: 4px; }
.dsh-answer-settings-card.dsh-answer-disabled { opacity: 0.45; pointer-events: none; }
.dsh-answer-settings-section-title {
  margin: 22px 0 8px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  opacity: 0.55;
}
.dsh-answer-settings-section-title:first-of-type { margin-top: 18px; }
.dsh-answer-settings-radios { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.dsh-answer-settings-radio { display: flex; align-items: center; gap: 8px; font-size: 13px; line-height: 20px; cursor: pointer; }
.dsh-answer-settings-radio input { margin: 0; accent-color: #2563eb; }
.dsh-answer-settings-select,
.dsh-answer-settings-input {
  font-family: inherit;
  font-size: 13px;
  padding: 7px 10px;
  border: 1px solid rgba(127, 140, 160, 0.35);
  border-radius: 9px;
  background: transparent;
  color: inherit;
}
.dsh-answer-settings-select:focus,
.dsh-answer-settings-input:focus { outline: 2px solid #2563eb; outline-offset: 1px; }
.dsh-answer-settings-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.dsh-answer-settings-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 10px;
  border-radius: 99px;
  background: rgba(37, 99, 235, 0.10);
  font-size: 12.5px;
  line-height: 18px;
}
.dsh-answer-settings-chip button {
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 14px;
  line-height: 1;
  opacity: 0.6;
  cursor: pointer;
}
.dsh-answer-settings-chip button:hover { opacity: 1; }
.dsh-answer-settings-add { display: flex; gap: 6px; margin-top: 8px; }
.dsh-answer-settings-add .dsh-answer-settings-input { flex: 1; min-width: 0; }
.dsh-answer-settings-callers { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.dsh-answer-settings-caller-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 8px;
  border-radius: 10px;
  background: rgba(127, 140, 160, 0.08);
}
.dsh-answer-caller-thumb {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  overflow: hidden;
  border-radius: 50%;
  background: #64748b;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
}
.dsh-answer-caller-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.dsh-answer-caller-row-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-answer-mini-btn {
  padding: 4px 8px;
  border: 1px solid rgba(127, 140, 160, 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.85;
}
.dsh-answer-mini-btn:hover { opacity: 1; background: rgba(127, 140, 160, 0.12); }
.dsh-answer-caller-add { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.dsh-answer-caller-add .dsh-answer-settings-input { flex: 1; min-width: 120px; }
.dsh-answer-caller-add-thumb {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  overflow: hidden;
  border-radius: 50%;
  background: rgba(127, 140, 160, 0.2);
  color: inherit;
  font-size: 16px;
}
.dsh-answer-caller-add-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.dsh-answer-settings-error { margin-top: 6px; color: #dc2626; font-size: 12px; }
.dsh-answer-settings-preview { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 20px; }
.dsh-answer-settings-preview-note { font-size: 12px; opacity: 0.55; }
.dsh-answer-settings-footer { margin-top: 12px; font-size: 12px; opacity: 0.5; }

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
        'pager.label': 'BP 机 · 寻呼',
        'pager.ringing': '嘀嘀嘀…',
        'pager.connected': '已回电',
        'pager.caller': '【{caller}】呼叫你',
        'pager.body': '回答写好了，收到请回电!',
        'pager.meta': 'DSH · {time}',
        'pager.call': '回电',
        'pager.later': '稍后',
        'pager.share': '帮我装一下',
        'share.title': '✨ 帮我装一下',
        'share.sub': '选一条文案，配一张战报，直接发。全程本地生成，不联网。',
        'preview.title': '测试会话',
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
        'poster.label.call': '来电记录',
        'poster.sub.call': '{caller} · 视频通话',
        'poster.label.pager': '寻呼记录',
        'poster.sub.pager': '{caller} · BP 机寻呼',
        'poster.duration': '本单耗时',
        'poster.time': '完成时间',
        'poster.status': 'AI 状态',
        'poster.statusValue': '已老实',
        'duration.hm': '{h} 小时 {m} 分',
        'duration.ms': '{m} 分 {s} 秒',
        'duration.s': '{s} 秒',
        'cap.friend.0': 'AI 替我干了 {duration}，我负责喘气。',
        'cap.friend.1': '这单是 {caller} 自己干完的，我只是点了一下接听。',
        'cap.friend.2': '别人加班，我加了个插件。',
        'cap.xhs.0': '家人们谁懂啊，我的电脑自己把活干完了 😭',
        'cap.xhs.1': '{caller} 打电话来叫我看答案，比我对象还急',
        'cap.xhs.2': '救命，这个插件让我觉得 AI 比我更急着下班',
        'cap.group.0': '不好意思刚看到，AI 早就答完了。',
        'cap.group.1': '谁懂，刚才 {caller} 给我打了个电话，说答案写好了。',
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
        'pager.label': 'BP pager',
        'pager.ringing': 'Beep beep beep…',
        'pager.connected': 'Called back',
        'pager.caller': '【{caller}】 is paging you',
        'pager.body': 'The answer is ready. Please call back!',
        'pager.meta': 'DSH · {time}',
        'pager.call': 'Call back',
        'pager.later': 'Later',
        'pager.share': 'Help me flex',
        'share.title': '✨ Help me flex',
        'share.sub': 'Pick a caption, grab a poster, post it. Generated locally, no network.',
        'preview.title': 'Test session',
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
        'poster.label.call': 'Call log',
        'poster.sub.call': '{caller} · Video call',
        'poster.label.pager': 'Pager log',
        'poster.sub.pager': '{caller} · BP pager',
        'poster.duration': 'Duration',
        'poster.time': 'Finished',
        'poster.status': 'AI status',
        'poster.statusValue': 'Behaving',
        'duration.hm': '{h}h {m}m',
        'duration.ms': '{m}m {s}s',
        'duration.s': '{s}s',
        'cap.friend.0': 'My AI worked for {duration}. I breathed.',
        'cap.friend.1': '{caller} finished it while I just picked up the phone.',
        'cap.friend.2': 'Everyone else pulled overtime. I installed a plugin.',
        'cap.xhs.0': 'my computer finished the work by itself 😭',
        'cap.xhs.1': '{caller} called me to look at the answer — more eager than my partner',
        'cap.xhs.2': 'this plugin makes AI seem more eager to clock out than I am',
        'cap.group.0': 'just saw this — AI finished it ages ago.',
        'cap.group.1': '{caller} called me to say the answer was ready.',
        'cap.group.2': 'AI did the work today. I just signed for it.',
      },
    };

    const SHARE_TABS = ['friend', 'xhs', 'group'];
    const CAPTION_COUNT = 3;

    const SETTINGS_DICTIONARIES = {
      zh: {
        'title': '回答完成提醒',
        'description': '后台会话结束时的提醒设置。更改立即生效，并保存在当前浏览器中。',
        'section.mute': '静音模式',
        'mute.all.label': '全部静音',
        'mute.all.hint': '打开后暂停所有提醒（含常规任务与自动化任务）',
        'mute.regular.label': '常规任务提醒',
        'mute.regular.hint': '你手动发起的会话，答完时提醒',
        'mute.auto.label': '自动化任务提醒',
        'mute.auto.hint': '定时任务与目标自动续跑',
        'auto.off': '不提醒',
        'auto.end': '仅在任务结束时提醒一次（推荐）',
        'auto.normal': '每次完成都提醒',
        'section.theme': '提醒主题',
        'theme.label': '提醒主题',
        'theme.call': 'DeepSeek 视频来电（默认）',
        'theme.pager': 'BP 机 · 寻呼机',
        'section.caller': '来电显示',
        'caller.label': '呼叫者名称',
        'caller.hint': '每个呼叫者都可以设置名字和头像；默认随机显示，也可以固定或轮流。',
        'caller.placeholder': '输入名字，例如 老板',
        'caller.add': '添加',
        'caller.remove': '移除 {name}',
        'caller.chooseAvatar': '选择头像',
        'caller.changeAvatar': '换头像',
        'caller.avatarError': '图片读取失败，请换一张图片',
        'caller.avatarLimit': '图片不能超过 4 MB',
        'caller.mode.label': '显示方式',
        'caller.mode.random': '随机（默认）',
        'caller.mode.round': '按顺序轮换',
        'caller.mode.fixed': '固定显示第一个',
        'preview.button': '试一下当前效果',
        'preview.hint': '只预览提醒，不会打开真实会话。',
        'preview.done': '预览结束',
        'saved': '设置已保存到当前浏览器',
      },
      en: {
        'title': 'Answer notifier',
        'description': 'Reminder settings for background Session completions. Changes apply immediately and are saved in this browser.',
        'section.mute': 'Mute mode',
        'mute.all.label': 'Mute everything',
        'mute.all.hint': 'Pause all reminders, including regular and automation tasks',
        'mute.regular.label': 'Regular task reminders',
        'mute.regular.hint': 'Remind when a Session you started manually finishes',
        'mute.auto.label': 'Automation task reminders',
        'mute.auto.hint': 'Scheduled tasks and automatic goal continuations',
        'auto.off': 'Never remind',
        'auto.end': 'Only once when the task ends (recommended)',
        'auto.normal': 'Remind on every completion',
        'section.theme': 'Reminder theme',
        'theme.label': 'Theme',
        'theme.call': 'DeepSeek video call (default)',
        'theme.pager': 'BP pager',
        'section.caller': 'Caller ID',
        'caller.label': 'Caller names',
        'caller.hint': 'Give each caller a name and an avatar; shown at random by default, or fixed / in order.',
        'caller.placeholder': 'A name, e.g. Boss',
        'caller.add': 'Add',
        'caller.remove': 'Remove {name}',
        'caller.chooseAvatar': 'Choose avatar',
        'caller.changeAvatar': 'Change avatar',
        'caller.avatarError': 'Could not read that image — try another one',
        'caller.avatarLimit': 'Image must be under 4 MB',
        'caller.mode.label': 'Show as',
        'caller.mode.random': 'Random (default)',
        'caller.mode.round': 'In order',
        'caller.mode.fixed': 'Always the first',
        'preview.button': 'Preview',
        'preview.hint': 'Just a preview — no real Session is opened.',
        'preview.done': 'Preview closed',
        'saved': 'Saved in this browser',
      },
    };

    const DEFAULT_CALLER_NAMES = ['DeepSeek', '老板', '导师', '10086'];
    const AUTOMATION_MODES = ['off', 'end', 'normal'];
    const THEMES = ['call', 'pager'];
    const CALLER_MODES = ['random', 'round', 'fixed'];

    function initialOf(name) {
      const chars = Array.from(String(name || 'DeepSeek').trim());
      return (chars[0] || 'D').toUpperCase();
    }

    function callerGradient(name) {
      if (name === 'DeepSeek') return 'linear-gradient(140deg, #6ab6ff, #2563eb)';
      let hue = 0;
      for (const ch of String(name || 'DeepSeek')) hue = (hue * 31 + ch.codePointAt(0)) % 360;
      return 'linear-gradient(140deg, hsl(' + hue + ', 82%, 64%), hsl(' + ((hue + 32) % 360) + ', 70%, 44%))';
    }

    function normalizeCallers(parsed) {
      let raw = null;
      if (Array.isArray(parsed?.callers)) {
        raw = parsed.callers;
      } else if (Array.isArray(parsed?.callerNames)) {
        raw = parsed.callerNames.map(name => ({ name }));
      }
      if (raw === null) raw = DEFAULT_CALLER_NAMES.map(name => ({ name }));

      const out = [];
      for (const item of raw) {
        const rawName = typeof item === 'string' ? item : item?.name;
        if (typeof rawName !== 'string') continue;
        const name = rawName.trim().slice(0, 24);
        if (name === '' || out.some(caller => caller.name === name)) continue;
        let avatar = null;
        if (typeof item?.avatar === 'string'
          && /^data:image\//.test(item.avatar)
          && item.avatar.length <= 350000) {
          avatar = item.avatar;
        }
        out.push({ name, avatar });
        if (out.length >= 12) break;
      }
      return out.length > 0 ? out : [{ name: 'DeepSeek', avatar: null }];
    }

    function normalizePrefs(parsed) {
      const p = parsed !== null && typeof parsed === 'object' ? parsed : {};
      return {
        muted: p.muted === true,
        regularEnabled: p.regularEnabled !== false,
        automationMode: AUTOMATION_MODES.includes(p.automationMode) ? p.automationMode : 'end',
        theme: THEMES.includes(p.theme) ? p.theme : 'call',
        callers: normalizeCallers(p),
        callerMode: CALLER_MODES.includes(p.callerMode) ? p.callerMode : 'random',
      };
    }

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
     * and zero Host storage; settings are shared across tabs of this browser
     * through the `storage` event.
     */
    function createPrefsStore() {
      const read = () => {
        try {
          if (typeof localStorage === 'undefined') return normalizePrefs(null);
          const raw = localStorage.getItem(PREFS_KEY);
          if (raw === null) return normalizePrefs(null);
          return normalizePrefs(JSON.parse(raw));
        } catch {
          return normalizePrefs(null);
        }
      };
      let value = read();
      const listeners = new Set();
      const publish = () => {
        for (const listener of [...listeners]) listener();
      };
      const persist = () => {
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(PREFS_KEY, JSON.stringify(value));
          }
        } catch {
          /* a full or blocked localStorage must not break reminders */
        }
      };
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        update: (patch) => {
          const next = normalizePrefs({ ...value, ...patch });
          if (JSON.stringify(next) === JSON.stringify(value)) return;
          value = next;
          persist();
          publish();
        },
        refresh: () => {
          const next = read();
          if (JSON.stringify(next) === JSON.stringify(value)) return;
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
      let ringKind = 'call';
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
          if (ringKind === 'pager') {
            tone(2093, start, 0.09, 0.07, 'square');
            tone(2093, start + 0.14, 0.09, 0.07, 'square');
            tone(2093, start + 0.28, 0.09, 0.07, 'square');
            tone(2093, start + 0.62, 0.09, 0.07, 'square');
            tone(2093, start + 0.76, 0.09, 0.07, 'square');
            tone(2093, start + 0.9, 0.09, 0.07, 'square');
          } else {
            tone(988, start, 0.22, 0.11, 'sine');
            tone(784, start + 0.22, 0.3, 0.11, 'sine');
            tone(988, start + 0.62, 0.22, 0.09, 'sine');
            tone(784, start + 0.84, 0.34, 0.09, 'sine');
          }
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

      const startRing = (kind) => {
        stopRing();
        ringKind = kind === 'pager' ? 'pager' : 'call';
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

    /** Renders a 1080 x 1440 share poster onto the given canvas. */
    function drawPoster(canvas, { caption, durationText, timeText, completedAt, caller, theme, avatarImage, tf }) {
      const ctx = canvas.getContext('2d');
      if (ctx === null) return;
      const W = canvas.width;
      const H = canvas.height;
      const FONT = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Helvetica Neue', Arial, sans-serif";
      const pagerTheme = theme === 'pager';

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
      glow(900, 140, 520, pagerTheme ? 'rgba(74, 222, 128, 0.26)' : 'rgba(90, 169, 251, 0.30)');
      glow(120, 1340, 560, pagerTheme ? 'rgba(134, 239, 172, 0.12)' : 'rgba(124, 196, 255, 0.16)');

      ctx.textBaseline = 'middle';
      ctx.font = '600 30px ' + FONT;
      const pillText = tf(pagerTheme ? 'poster.label.pager' : 'poster.label.call');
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
        ctx.strokeStyle = (pagerTheme ? 'rgba(134, 239, 172, ' : 'rgba(125, 196, 255, ') + (0.24 - i * 0.07) + ')';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      const radius = 112;
      if (avatarImage && avatarImage.width > 0 && avatarImage.height > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const min = Math.min(avatarImage.width, avatarImage.height);
        const sx = (avatarImage.width - min) / 2;
        const sy = (avatarImage.height - min) / 2;
        ctx.drawImage(avatarImage, sx, sy, min, min, cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        const avatarGrad = ctx.createLinearGradient(cx - 100, cy - 100, cx + 100, cy + 100);
        avatarGrad.addColorStop(0, pagerTheme ? '#86efac' : '#6ab6ff');
        avatarGrad.addColorStop(0.7, pagerTheme ? '#16a34a' : '#2563eb');
        ctx.fillStyle = avatarGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 104px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initialOf(caller), cx, cy + 4);
      }

      ctx.textAlign = 'center';
      ctx.font = '500 32px ' + FONT;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.60)';
      ctx.fillText(tf(pagerTheme ? 'poster.sub.pager' : 'poster.sub.call', { caller }), cx, 620);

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
      const caller = call.caller || 'DeepSeek';
      const callerAvatar = typeof call.callerAvatar === 'string' && call.callerAvatar !== '' ? call.callerAvatar : null;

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
            h('div', { className: 'dsh-answer-caller-name' }, caller),
            h('div', { className: 'dsh-answer-caller-sub' }, tf('call.sub'))),
          h('div', { className: 'dsh-answer-avatar-wrap' },
            h('span', { className: 'dsh-answer-ring r1' }),
            h('span', { className: 'dsh-answer-ring r2' }),
            h('span', { className: 'dsh-answer-ring r3' }),
            h('div', {
              className: 'dsh-answer-avatar' + (callerAvatar ? ' dsh-answer-avatar-has-image' : ''),
              style: callerAvatar ? undefined : { background: callerGradient(caller) },
            },
            callerAvatar
              ? h('img', { className: 'dsh-answer-avatar-img', src: callerAvatar, alt: '' })
              : h('span', { className: 'dsh-answer-avatar-initial' }, initialOf(caller)))),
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

    function PagerView({ call, tf, sounds, onAccept, onDecline, onLater, onShare }) {
      const [connected, setConnected] = useState(false);
      const caller = call.caller || 'DeepSeek';
      const callerAvatar = typeof call.callerAvatar === 'string' && call.callerAvatar !== '' ? call.callerAvatar : null;
      const timeText = formatTime(call.completedAt);
      const title = typeof call.title === 'string' && call.title !== '' ? call.title : undefined;

      const accept = () => {
        if (connected) return;
        setConnected(true);
        sounds.stopRing();
        window.setTimeout(() => { onAccept(call); }, 1500);
      };

      return h('div', { className: 'dsh-answer-call-overlay' },
        h('div', {
          className: 'dsh-answer-pager-shell' + (connected ? ' dsh-answer-pager-connected' : ''),
          role: 'dialog',
          'aria-label': tf('pager.label'),
        },
          h('div', { className: 'dsh-answer-pager-clip', 'aria-hidden': true }),
          h('div', { className: 'dsh-answer-pager-casing' },
            h('div', { className: 'dsh-answer-pager-chrome' },
              h('span', { className: 'dsh-answer-pager-led', 'aria-hidden': true }),
              h('span', { className: 'dsh-answer-pager-brand' }, 'DSH PAGER'),
              h('span', { className: 'dsh-answer-pager-model' }, 'ANSWER · 96')),
            h('div', { className: 'dsh-answer-pager-bezel' },
              h('div', { className: 'dsh-answer-pager-lcd' },
                h('div', { className: 'dsh-answer-pager-lcd-meta' },
                  h('span', null, tf('pager.ringing')),
                  h('span', null, timeText)),
                h('div', { className: 'dsh-answer-pager-caller-row' },
                  callerAvatar
                    ? h('img', { className: 'dsh-answer-pager-avatar', src: callerAvatar, alt: '' })
                    : h('span', { className: 'dsh-answer-pager-avatar dsh-answer-pager-initial' }, initialOf(caller)),
                  h('div', { className: 'dsh-answer-pager-caller-name' }, tf('pager.caller', { caller }))),
                h('div', { className: 'dsh-answer-pager-text' },
                  title === undefined ? tf('pager.body') : '「' + title + '」' + tf('pager.body')),
                h('div', { className: 'dsh-answer-pager-lcd-meta' },
                  h('span', null, tf('pager.meta', { time: timeText })),
                  h('span', null, connected ? '✓' : '1/1')))),
            h('div', { className: 'dsh-answer-pager-keys' },
              h('button', { type: 'button', className: 'dsh-answer-pager-key dsh-answer-pager-key-green', onClick: accept },
                connected ? tf('pager.connected') : tf('pager.call')),
              h('button', { type: 'button', className: 'dsh-answer-pager-key', onClick: onDecline }, tf('call.decline')),
              h('button', { type: 'button', className: 'dsh-answer-pager-key', onClick: () => onLater(call) }, tf('pager.later'))),
            h('div', { className: 'dsh-answer-pager-bottom' },
              h('button', { type: 'button', className: 'dsh-answer-pager-share', onClick: onShare }, tf('pager.share')),
              h('span', { className: 'dsh-answer-pager-speaker', 'aria-hidden': true }, h('i'), h('i'), h('i'))))));
    }

    function ShareModal({ data, tf, onClose, showToast }) {
      const [tab, setTab] = useState('friend');
      const [index, setIndex] = useState(0);
      const canvasRef = useRef(null);
      const durationText = formatDuration(data.durationMs, tf);
      const timeText = formatTime(data.completedAt);
      const caller = data.caller || 'DeepSeek';
      const callerAvatar = typeof data.callerAvatar === 'string' && data.callerAvatar !== '' ? data.callerAvatar : null;
      const theme = data.theme === 'pager' ? 'pager' : 'call';
      const caption = tf('cap.' + tab + '.' + (index % CAPTION_COUNT), { duration: durationText, time: timeText, caller });

      useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas === null) return undefined;
        let cancelled = false;
        const render = (avatarImage) => {
          if (cancelled) return;
          drawPoster(canvas, {
            caption,
            durationText,
            timeText,
            completedAt: data.completedAt,
            caller,
            theme,
            avatarImage,
            tf,
          });
        };
        if (callerAvatar !== null) {
          const image = new Image();
          image.onload = () => render(image);
          image.onerror = () => render(null);
          image.src = callerAvatar;
          return () => { cancelled = true; };
        }
        render(null);
        return () => { cancelled = true; };
      }, [caption, durationText, timeText, data.completedAt, caller, callerAvatar, theme, tf]);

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

    function SettingsSwitch({ checked, label, onChange }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        className: 'dsh-answer-settings-switch' + (checked ? ' dsh-answer-on' : ''),
        'aria-checked': checked,
        'aria-label': label,
        onClick: () => { onChange(!checked); },
      });
    }

    function BundleSettings({ subject, usePrefs, updatePrefs, preview, t }) {
      const prefs = usePrefs(snapshot => snapshot);
      const [draftName, setDraftName] = useState('');
      const [draftAvatar, setDraftAvatar] = useState(null);
      const [avatarError, setAvatarError] = useState('');

      if (subject === undefined || subject.kind !== 'bundle' || subject.pkg?.name !== 'dsh-answer-notifier') {
        return null;
      }

      const muted = prefs?.muted === true;
      const regularEnabled = prefs?.regularEnabled !== false;
      const automationMode = prefs?.automationMode || 'end';
      const theme = prefs?.theme === 'pager' ? 'pager' : 'call';
      const callers = Array.isArray(prefs?.callers) && prefs.callers.length > 0
        ? prefs.callers
        : [{ name: 'DeepSeek', avatar: null }];
      const callerMode = prefs?.callerMode || 'random';

      const loadAvatar = (file, done) => {
        if (!file) return;
        if (typeof file.type === 'string' && file.type !== '' && !file.type.startsWith('image/')) {
          setAvatarError(t('caller.avatarError'));
          return;
        }
        if (file.size > 4 * 1024 * 1024) {
          setAvatarError(t('caller.avatarLimit'));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const image = new Image();
          image.onload = () => {
            try {
              const size = 128;
              const canvas = document.createElement('canvas');
              canvas.width = size;
              canvas.height = size;
              const context = canvas.getContext('2d');
              if (context === null) throw new Error('canvas');
              const width = image.width || size;
              const height = image.height || size;
              const min = Math.min(width, height);
              const sx = (width - min) / 2;
              const sy = (height - min) / 2;
              context.fillStyle = '#0f172a';
              context.fillRect(0, 0, size, size);
              context.drawImage(image, sx, sy, min, min, 0, 0, size, size);
              let dataUrl;
              try {
                dataUrl = canvas.toDataURL('image/png');
              } catch {
                dataUrl = canvas.toDataURL('image/jpeg', 0.85);
              }
              setAvatarError('');
              done(dataUrl);
            } catch {
              setAvatarError(t('caller.avatarError'));
            }
          };
          image.onerror = () => setAvatarError(t('caller.avatarError'));
          image.src = String(reader.result);
        };
        reader.onerror = () => setAvatarError(t('caller.avatarError'));
        reader.readAsDataURL(file);
      };

      const addCaller = () => {
        const name = draftName.trim().slice(0, 24);
        if (name === '') return;
        if (!callers.some(caller => caller.name === name) && callers.length < 12) {
          updatePrefs({ callers: [...callers, { name, avatar: draftAvatar || null }] });
          setDraftName('');
          setDraftAvatar(null);
          setAvatarError('');
        }
      };
      const removeCaller = (name) => {
        if (callers.length <= 1) return;
        updatePrefs({ callers: callers.filter(item => item.name !== name) });
      };
      const setCallerAvatar = (name, avatar) => {
        updatePrefs({
          callers: callers.map(item => (item.name === name ? { name: item.name, avatar } : item)),
        });
      };

      return h('div', { className: 'dsh-answer-settings' },
        h('style', null, STYLES),
        h('h3', { className: 'dsh-answer-settings-title' }, t('title')),
        h('p', { className: 'dsh-answer-settings-desc' }, t('description')),

        h('div', { className: 'dsh-answer-settings-section-title' }, t('section.mute')),
        h('div', { className: 'dsh-answer-settings-card' },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('mute.all.label')),
            h('div', { className: 'dsh-answer-settings-hint' }, t('mute.all.hint'))),
          h('div', { className: 'dsh-answer-settings-control' },
            h(SettingsSwitch, {
              checked: muted,
              label: t('mute.all.label'),
              onChange: (value) => updatePrefs({ muted: value }),
            }))),
        h('div', { className: 'dsh-answer-settings-card' + (muted ? ' dsh-answer-disabled' : '') },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('mute.regular.label')),
            h('div', { className: 'dsh-answer-settings-hint' }, t('mute.regular.hint'))),
          h('div', { className: 'dsh-answer-settings-control' },
            h(SettingsSwitch, {
              checked: regularEnabled,
              label: t('mute.regular.label'),
              onChange: (value) => updatePrefs({ regularEnabled: value }),
            }))),
        h('div', { className: 'dsh-answer-settings-card dsh-answer-column' + (muted ? ' dsh-answer-disabled' : '') },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('mute.auto.label')),
            h('div', { className: 'dsh-answer-settings-hint' }, t('mute.auto.hint'))),
          h('div', { className: 'dsh-answer-settings-radios' },
            ['off', 'end', 'normal'].map(value => h('label', { key: value, className: 'dsh-answer-settings-radio' },
              h('input', {
                type: 'radio',
                name: 'answerNotifierAutoMode',
                checked: automationMode === value,
                onChange: () => updatePrefs({ automationMode: value }),
              }),
              h('span', null, t('auto.' + value)))))),

        h('div', { className: 'dsh-answer-settings-section-title' }, t('section.theme')),
        h('div', { className: 'dsh-answer-settings-card' },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('theme.label'))),
          h('select', {
            className: 'dsh-answer-settings-select',
            value: theme,
            'aria-label': t('theme.label'),
            onChange: (event) => updatePrefs({ theme: event.target.value }),
          },
          h('option', { value: 'call' }, t('theme.call')),
          h('option', { value: 'pager' }, t('theme.pager')))),

        h('div', { className: 'dsh-answer-settings-section-title' }, t('section.caller')),
        h('div', { className: 'dsh-answer-settings-card dsh-answer-column' },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('caller.label')),
            h('div', { className: 'dsh-answer-settings-hint' }, t('caller.hint'))),
          h('div', { className: 'dsh-answer-settings-callers' },
            callers.map(caller => h('div', { key: caller.name, className: 'dsh-answer-settings-caller-row' },
              h('span', {
                className: 'dsh-answer-caller-thumb',
                style: caller.avatar ? undefined : { background: callerGradient(caller.name) },
              },
              caller.avatar
                ? h('img', { src: caller.avatar, alt: '' })
                : initialOf(caller.name)),
              h('span', { className: 'dsh-answer-caller-row-name' }, caller.name),
              h('label', { className: 'dsh-answer-mini-btn' },
                t('caller.changeAvatar'),
                h('input', {
                  type: 'file',
                  accept: 'image/*',
                  style: { display: 'none' },
                  onChange: (event) => {
                    const file = event.target.files && event.target.files[0];
                    loadAvatar(file, avatar => setCallerAvatar(caller.name, avatar));
                    event.target.value = '';
                  },
                })),
              callers.length > 1
                ? h('button', {
                  type: 'button',
                  className: 'dsh-answer-mini-btn',
                  'aria-label': t('caller.remove', { name: caller.name }),
                  onClick: () => removeCaller(caller.name),
                }, '×')
                : null))),
          h('div', { className: 'dsh-answer-caller-add' },
            h('span', { className: 'dsh-answer-caller-add-thumb' },
              draftAvatar ? h('img', { src: draftAvatar, alt: '' }) : '+'),
            h('input', {
              className: 'dsh-answer-settings-input',
              type: 'text',
              value: draftName,
              placeholder: t('caller.placeholder'),
              maxLength: 24,
              onChange: (event) => setDraftName(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addCaller();
                }
              },
            }),
            h('label', { className: 'dsh-answer-mini-btn' },
              draftAvatar ? t('caller.changeAvatar') : t('caller.chooseAvatar'),
              h('input', {
                type: 'file',
                accept: 'image/*',
                style: { display: 'none' },
                onChange: (event) => {
                  const file = event.target.files && event.target.files[0];
                  loadAvatar(file, avatar => setDraftAvatar(avatar));
                  event.target.value = '';
                },
              })),
            h('button', {
              className: 'dsh-answer-btn dsh-answer-btn-primary',
              type: 'button',
              disabled: draftName.trim() === '',
              onClick: addCaller,
            }, t('caller.add'))),
          avatarError !== ''
            ? h('div', { className: 'dsh-answer-settings-error', role: 'alert' }, avatarError)
            : null),
        h('div', { className: 'dsh-answer-settings-card' },
          h('div', { className: 'dsh-answer-settings-copy' },
            h('div', { className: 'dsh-answer-settings-label' }, t('caller.mode.label'))),
          h('select', {
            className: 'dsh-answer-settings-select',
            value: callerMode,
            'aria-label': t('caller.mode.label'),
            onChange: (event) => updatePrefs({ callerMode: event.target.value }),
          },
          h('option', { value: 'random' }, t('caller.mode.random')),
          h('option', { value: 'round' }, t('caller.mode.round')),
          h('option', { value: 'fixed' }, t('caller.mode.fixed')))),

        h('div', { className: 'dsh-answer-settings-preview' },
          h('button', { className: 'dsh-answer-btn dsh-answer-btn-primary', type: 'button', onClick: preview }, t('preview.button')),
          h('span', { className: 'dsh-answer-settings-preview-note' }, t('preview.hint'))),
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
        sounds.startRing(call.theme === 'pager' ? 'pager' : 'call');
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
          call !== null ? h(call.theme === 'pager' ? PagerView : CallView, {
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
      inject: ['slots', 'locale', 'sessions', 'uiSession', 'uiSession:sessionStatus', 'uiWorkspace', 'remote', 'remote:schedule'],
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
        let callerRound = 0;

        const chooseCaller = () => {
          const p = prefs.getSnapshot();
          const callers = Array.isArray(p.callers) && p.callers.length > 0
            ? p.callers
            : [{ name: 'DeepSeek', avatar: null }];
          if (p.callerMode === 'fixed') return callers[0];
          if (p.callerMode === 'round') {
            const caller = callers[callerRound % callers.length];
            callerRound += 1;
            return caller;
          }
          return callers[Math.floor(Math.random() * callers.length)];
        };

        const goalActiveOf = (summary) => summary?.projectionValues?.goal?.goal?.phase === 'active';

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
            caller: data.caller,
            callerAvatar: data.callerAvatar,
            theme: data.theme,
          });
        };

        const updatePrefs = (patch) => {
          prefs.update(patch);
          if (prefs.getSnapshot().muted) {
            sounds.stopRing();
            calls.set(null);
            for (const notice of notices.getSnapshot()) notices.remove(notice.id);
          }
        };

        const previewReminder = () => {
          sounds.stopRing();
          calls.set(null);
          const callerInfo = chooseCaller();
          calls.set({
            preview: true,
            title: tf('preview.title'),
            durationMs: 2 * 60 * 60 * 1000 + 13 * 60 * 1000,
            completedAt: Date.now(),
            caller: callerInfo.name,
            callerAvatar: callerInfo.avatar || null,
            theme: prefs.getSnapshot().theme,
          });
        };

        const scheduleDeliveries = new Map();
        const syncScheduleTargets = () => {
          try {
            const schedule = ctx.remote && ctx.remote.schedule;
            if (!schedule || typeof schedule.list !== 'function') return;
            Promise.resolve(schedule.list({ limit: 500 })).then((result) => {
              if (!result || result.ok !== true) return;
              const items = result.value && Array.isArray(result.value.items) ? result.value.items : [];
              const next = new Map();
              for (const task of items) {
                const delivery = task && task.lastDelivery;
                if (!delivery || typeof delivery.targetSessionId !== 'string') continue;
                const at = Date.parse(delivery.deliveredAt || delivery.scheduledAt || '');
                next.set(delivery.targetSessionId, Number.isFinite(at) ? at : Date.now());
              }
              scheduleDeliveries.clear();
              for (const entry of next) scheduleDeliveries.set(entry[0], entry[1]);
            }).catch(() => {});
          } catch {
            /* Schedule detection is best-effort; reminder behaviour still works without it. */
          }
        };
        syncScheduleTargets();
        ctx.effect(() => {
          const timer = setInterval(syncScheduleTargets, 30000);
          return () => clearInterval(timer);
        }, 'answer-notifier: refresh schedule targets');

        ctx.effect(() => {
          const status = ctx.uiSession.sessionStatus;
          let previous = status.getSnapshot();
          const startedAt = new Map();
          const initialRows = ctx.sessions.list.getSnapshot().byId;
          for (const [sessionId, state] of previous) {
            if (state.running === true) {
              startedAt.set(sessionId, { at: Date.now(), goalActive: goalActiveOf(initialRows[sessionId]) });
            }
          }
          let backgroundCount = 0;

          return status.subscribe(() => {
            const next = status.getSnapshot();
            const rows = ctx.sessions.list.getSnapshot().byId;
            for (const [sessionId, state] of next) {
              const before = previous.get(sessionId);

              if (state.running === true) {
                if (before === undefined || before.running !== true || !startedAt.has(sessionId)) {
                  startedAt.set(sessionId, { at: Date.now(), goalActive: goalActiveOf(rows[sessionId]) });
                  syncScheduleTargets();
                }
                continue;
              }
              if (before === undefined || before.running !== true || state.running !== false) continue;

              const run = startedAt.get(sessionId);
              startedAt.delete(sessionId);
              const completedAt = Date.now();
              const beganAt = run === undefined ? completedAt : run.at;
              const durationMs = run === undefined ? 0 : Math.max(0, completedAt - beganAt);
              const summary = rows[sessionId];
              if (summary?.origin === 'subagent') continue;
              if (ctx.sessions.subagentAddress?.(sessionId) !== undefined) continue;
              // The conversation itself is already showing the finished answer.
              if (isActivelyViewing(sessionId)) continue;

              const goalNow = summary?.projectionValues?.goal;
              const goalAtStart = run !== undefined && run.goalActive === true;
              const deliveredAt = scheduleDeliveries.get(sessionId);
              const scheduleTriggered = deliveredAt !== undefined
                && deliveredAt >= beganAt - 5 * 60 * 1000
                && deliveredAt <= completedAt + 5000;
              const isAutomation = goalAtStart || scheduleTriggered;

              const p = prefs.getSnapshot();
              let suppressed = false;
              if (p.muted) {
                suppressed = true;
              } else if (!isAutomation) {
                if (!p.regularEnabled) suppressed = true;
              } else if (p.automationMode === 'off') {
                suppressed = true;
              } else if (p.automationMode === 'end' && goalAtStart && goalNow?.goal?.phase === 'active') {
                // An active goal keeps auto-continuing; wait for the final round.
                suppressed = true;
              }
              if (suppressed) continue;

              const title = summary?.displayTitle;
              const callerInfo = chooseCaller();
              const data = {
                sessionId,
                title: title === undefined || title === sessionId ? undefined : title,
                durationMs,
                completedAt,
                caller: callerInfo.name,
                callerAvatar: callerInfo.avatar || null,
                theme: p.theme,
              };

              backgroundCount += 1;
              const shouldCall = durationMs >= LONG_TASK_MS || backgroundCount % CALL_EVERY === 0;
              if (shouldCall && calls.getSnapshot() === null && share.getSnapshot() === null) {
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
          if (call && call.preview === true) {
            showToast(tf('preview.done'));
            return;
          }
          if (call && typeof call.sessionId === 'string') {
            ctx.uiWorkspace.openSession(call.sessionId);
          }
        };

        const declineCall = () => {
          const current = calls.getSnapshot();
          sounds.stopRing();
          sounds.playDecline();
          calls.set(null);
          if (current && current.preview === true) return;
          showToast(tf('call.declined'));
        };

        const laterCall = (call) => {
          sounds.stopRing();
          calls.set(null);
          if (call && call.preview === true) return;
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

        ctx.slots.inject('plugins.bundle.settings', () => ctx.slots.register({
          name: 'plugins.bundle.settings',
          id: 'answer-notifier-settings',
          locale: NS_SETTINGS,
          inject: () => ({
            hooks: { prefs },
            updatePrefs,
            preview: previewReminder,
          }),
        }, BundleSettings));
      },
    };
  },
});
