function pilotPanels(initial) {
  return {
    active: initial,
    announcement: '',
    show(key) {
      if (key === this.active) return;
      const panel = Array.from(this.$root.querySelectorAll('[data-panel]'))
        .find(element => element.dataset.panel === key);
      if (!panel) return;
      this.active = key;
      this.announcement = panel.dataset.announcement;
    }
  };
}

function pilotFilm() {
  return {
    open() { this.$refs.film.showModal(); },
    restore() {
      this.$refs.film.querySelector('video')?.pause();
      this.$refs.trigger.focus();
    }
  };
}

function pilotTrack() {
  return {
    atStart: true,
    atEnd: true,
    observer: null,
    init() {
      this.$nextTick(() => {
        const track = this.$refs.track;
        this.observer = new ResizeObserver(() => this.measure());
        this.observer.observe(track);
        track.querySelectorAll(':scope > li').forEach(item => this.observer.observe(item));
        this.measure();
      });
    },
    destroy() { this.observer?.disconnect(); },
    measure() {
      const track = this.$refs.track;
      const offset = Math.abs(track.scrollLeft);
      this.atStart = offset <= 1;
      this.atEnd = offset >= track.scrollWidth - track.clientWidth - 1;
    },
    move(direction) {
      if ((direction < 0 && this.atStart) || (direction > 0 && this.atEnd)) return;
      const track = this.$refs.track;
      const rtl = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
      track.scrollBy({ left: rtl * direction * track.clientWidth, behavior: 'auto' });
    }
  };
}

function pilotOutfitters() {
  return {
    category: '',
    query: '',
    announcement: '',
    matches(item) {
      return (!this.category || item.dataset.category === this.category)
        && item.dataset.title.includes(this.query.trim().toLowerCase());
    },
    update() {
      const count = Array.from(this.$refs.results.children).filter(item => this.matches(item)).length;
      this.announcement = count === 0
        ? 'No guides match your search.'
        : `${count} ${count === 1 ? 'guide matches' : 'guides match'} your search.`;
    }
  };
}

export function registerPilotExamples(Alpine) {
  Alpine.data('pilotPanels', pilotPanels);
  Alpine.data('pilotFilm', pilotFilm);
  Alpine.data('pilotTrack', pilotTrack);
  Alpine.data('pilotOutfitters', pilotOutfitters);
  Alpine.data('pilotAddress', () => ({
    country: 'US',
    announcement: '',
    errors: { city: '', state: '', zip: '' },
    init() {
      this.$root.noValidate = true;
      this.$watch('country', () => {
        this.errors.state = '';
        this.errors.zip = '';
        this.announcement = '';
      });
    },
    fieldError(field) {
      if (!field.value.trim()) return field.dataset.requiredMessage;
      if (field.validity.patternMismatch) return field.dataset.patternMessage;
      return '';
    },
    updateAddress(field) {
      this.announcement = '';
      if (this.errors[field.name]) this.errors[field.name] = this.fieldError(field);
    },
    validateAddress() {
      const fields = Array.from(this.$root.elements).filter(field => field.required && field.willValidate);
      const invalid = fields.filter(field => {
        this.errors[field.name] = this.fieldError(field);
        return this.errors[field.name];
      });
      this.announcement = invalid.length ? 'Check the highlighted address fields.' :
        'The address fields are complete for this preview.';
      if (invalid.length) this.$nextTick(() => invalid[0].focus());
    }
  }));
  Alpine.data('pilotSeason', () => ({ winter: false }));
  Alpine.data('pilotVote', () => ({
    choice: '',
    vote: '',
    previewVote() { this.vote = this.choice; }
  }));
}
