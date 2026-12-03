// url=https://www.figma.com/design/LO0OKk3wyADhBLi4y05B2K/Backroads-UI?node-id=3-953
// source=src/js/controls.js
// component=Toast
import figma from 'figma';
import { escapeHtml } from './html';

const instance = figma.selectedInstance;
const tones = {
  saved: { message: 'Added to your trip', action: 'Undo', trigger: 'Save this stop' },
  removed: { message: 'Stop removed', action: 'Undo', trigger: 'Remove this stop' },
  error: { message: 'Couldn’t save this stop', action: 'Retry', trigger: 'Save this stop' },
} as const;
const tone = (instance.getEnum('Tone', {
  Saved: 'saved', Removed: 'removed', Error: 'error',
}) ?? 'saved') as keyof typeof tones;
const fallback = tones[tone];
const message = instance.findText('Message')?.textContent ?? fallback.message;
const action = instance.findText('Action')?.textContent ?? fallback.action;
const showAction = instance.getBoolean('Show action') ?? true;
const overrides = escapeHtml(JSON.stringify({ message, action }));
const actionMarkup = showAction ? figma.code`
    <button type="button" class="plain-button" @click="act()" x-text="actionLabel">${escapeHtml(action)}</button>` : null;

export default {
  id: 'toast',
  example: figma.code`<div class="stack" x-data="tripToast('${tone}', ${overrides})">
  <button type="button" class="button -secondary" x-ref="trigger" :aria-pressed="saved" @click="show('${tone}')">${fallback.trigger}</button>
  <div class="-sr-only" role="status" x-text="announcement"></div>
  <div class="toast -${tone}" :class="{ '-saved': tone === 'saved', '-removed': tone === 'removed', '-error': tone === 'error' }" x-show="tone" x-cloak>
    <img class="control-icon" x-show="tone !== 'error'" src="assets/controls/check.svg" alt="">
    <img class="control-icon" x-show="tone === 'error'" src="assets/controls/toast-error.svg" alt="">
    <span x-text="message">${escapeHtml(message)}</span>${actionMarkup}
  </div>
</div>`,
};
