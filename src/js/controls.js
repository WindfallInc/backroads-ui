import { multiselectCombobox } from './multiselect.js';

export const tripToastMessages = {
  saved: 'Added to your trip',
  removed: 'Stop removed',
  error: 'Couldn’t save this stop'
};

// Register before Alpine.start(). Every instance owns its own interaction state.
export function registerControls(Alpine) {
  Alpine.data('multiselectCombobox', multiselectCombobox);
  Alpine.data('tripToast', (initialTone, copy = {}) => ({
    tone: initialTone,
    saved: initialTone === 'saved',
    announcement: '',
    get message() {
      if (this.tone === initialTone && copy.message != null) return copy.message;
      return tripToastMessages[this.tone] || '';
    },
    get actionLabel() {
      if (this.tone === initialTone && copy.action != null) return copy.action;
      return this.tone === 'error' ? 'Retry' : 'Undo';
    },
    show(tone) {
      this.tone = tone;
      this.saved = tone === 'saved';
      this.announcement = this.message;
    },
    act() {
      if (this.tone === 'error') {
        this.show('saved');
      } else {
        this.saved = !this.saved;
        this.tone = '';
        this.announcement = 'Last change undone.';
      }
      this.$refs.trigger.focus();
    }
  }));

  Alpine.data('dialog', () => ({
    opener: null,
    open(trigger) {
      this.opener = trigger;
      if (!this.$refs.dialog.open) this.$refs.dialog.showModal();
    },
    close(value = '') {
      if (this.$refs.dialog.open) this.$refs.dialog.close(value);
    },
    restore() {
      if (this.opener?.isConnected) this.opener.focus();
    }
  }));

  Alpine.data('tabs', (initial = 0) => ({
    active: initial,
    get triggers() { return [...this.$refs.list.querySelectorAll('[role="tab"]')]; },
    move(event) {
      const last = this.triggers.length - 1;
      if (last < 0) return;
      const index = this.triggers.indexOf(event.target);
      if (index < 0) return;
      const positions = {
        Home: 0, End: last,
        ArrowRight: (index + 1) % (last + 1),
        ArrowLeft: (index + last) % (last + 1)
      };
      if (!(event.key in positions)) return;
      event.preventDefault();
      this.active = positions[event.key];
      this.triggers[this.active].focus();
    }
  }));

  Alpine.data('stepper', (initial = 1, min = 1, max = 14, step = 1) => ({
    value: initial, min, max, step,
    change(direction) {
      this.value = Math.max(this.min, Math.min(this.max, this.value + direction * this.step));
      this.$dispatch('step-change', { value: this.value });
    }
  }));

  Alpine.data('tooltip', () => ({
    hovered: false, focused: false, dismissed: false,
    get shown() { return !this.dismissed && (this.hovered || this.focused); },
    enter() { this.hovered = true; this.dismissed = false; },
    focus() { this.focused = true; this.dismissed = false; }
  }));

  Alpine.data('suggestions', (items = []) => ({
    query: '', open: false, active: -1, items,
    get matches() {
      const term = this.query.toLocaleLowerCase().trim();
      if (!term) return [];
      return this.items.filter(item => item.label.toLocaleLowerCase().includes(term)).slice(0, 12);
    },
    update() { this.active = -1; this.open = this.query.trim().length > 0; },
    close() { this.open = false; this.active = -1; },
    escape(event) {
      if (!this.open) return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
    },
    move(direction) {
      if (!this.matches.length) return;
      this.open = true;
      if (this.active < 0) this.active = direction > 0 ? 0 : this.matches.length - 1;
      else this.active = (this.active + direction + this.matches.length) % this.matches.length;
      this.$nextTick(() => this.$root.querySelector('[role="option"][aria-selected="true"]')
        ?.scrollIntoView({ block: 'nearest' }));
    },
    choose(index) {
      const item = this.matches[index];
      if (!item) return;
      this.query = item.label;
      this.close();
      this.$dispatch('suggestion', { item });
      if (item.href) {
        const target = new URL(item.href, window.location.href);
        if (target.protocol === 'http:' || target.protocol === 'https:') window.location.assign(target.href);
      }
    },
    accept(event) {
      if (this.open && this.active >= 0) {
        event.preventDefault();
        this.choose(this.active);
      }
    }
  }));
}
