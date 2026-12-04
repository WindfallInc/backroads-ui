export function multiselectCombobox(items = [], initial = []) {
  return {
    query: '',
    open: false,
    active: -1,
    announcement: '',
    selected: items.filter(item => initial.includes(item.value)),
    form: null,
    onReset: null,
    init() {
      this.form = this.$root.closest('form');
      this.onReset = event => queueMicrotask(() => {
        if (event.defaultPrevented) return;
        this.selected = items.filter(item => initial.includes(item.value));
        this.query = '';
        this.announcement = '';
        this.close();
      });
      this.form?.addEventListener('reset', this.onReset);
    },
    destroy() { this.form?.removeEventListener('reset', this.onReset); },
    get matches() {
      const term = this.query.trim().toLocaleLowerCase();
      return items.filter(item => item.label.toLocaleLowerCase().includes(term));
    },
    isSelected(value) { return this.selected.some(item => item.value === value); },
    update(query) {
      this.query = query;
      this.active = -1;
      this.open = true;
      this.announcement = this.matches.length === 0 ? 'No matching options.' : '';
    },
    close() {
      this.open = false;
      this.active = -1;
    },
    escape(event) {
      if (!this.open) return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
    },
    toggleList() {
      if (this.open) this.close();
      else this.open = true;
      this.$refs.input.focus();
    },
    move(direction) {
      this.open = true;
      const length = this.matches.length;
      if (!length) return;
      if (this.active < 0) this.active = direction > 0 ? 0 : length - 1;
      else this.active = Math.max(0, Math.min(this.active + direction, length - 1));
      this.$nextTick(() => this.$refs.list.querySelector('[role="option"].-active')?.scrollIntoView({ block: 'nearest' }));
    },
    choose(item) {
      if (this.isSelected(item.value)) {
        this.remove(item);
        return;
      }
      this.selected = [...this.selected, item];
      this.announcement = item.label + ' selected.';
    },
    accept(event) {
      if (event.isComposing || !this.open || this.active < 0) return;
      const item = this.matches[this.active];
      if (!item) return;
      event.preventDefault();
      this.choose(item);
    },
    remove(item) {
      this.selected = this.selected.filter(selected => selected.value !== item.value);
      this.announcement = item.label + ' removed.';
      this.$refs.input.focus();
    }
  };
}
