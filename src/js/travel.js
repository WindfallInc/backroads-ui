// State is scoped to each Alpine component. Only saved places share a store.
const storageKey = 'backroads.saved-places.v1';

function readSaved() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    return Array.isArray(stored) ? [...new Set(stored.filter(id => typeof id === 'string'))] : [];
  } catch {
    return [];
  }
}

function registerSavedPlaces(Alpine) {
  Alpine.store('savedPlaces', {
    ids: [],
    init() {
      this.ids = readSaved();
      window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) this.ids = readSaved();
      });
    },
    has(id) { return this.ids.includes(id); },
    toggle(id) {
      if (!id) return;
      this.ids = this.has(id) ? this.ids.filter(saved => saved !== id) : [...this.ids, id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(this.ids));
      } catch {
        // Saving remains available for this visit if the browser disables storage.
      }
    }
  });
}

export function registerTravel(Alpine) {
  registerSavedPlaces(Alpine);

  Alpine.data('gallery', () => ({
    viewerOpen: false,
    photos: [],
    current: 0,
    opener: null,
    init() {
      this.photos = [...this.$root.querySelectorAll('[data-photo]')].map(link => ({
        src: link.href,
        alt: link.dataset.alt || '',
        caption: link.dataset.caption || ''
      }));
    },
    get active() { return this.photos[this.current] || {src: '', alt: '', caption: ''}; },
    get position() { return 'Photo ' + (this.current + 1) + ' of ' + this.photos.length; },
    select(index) {
      if (this.photos.length) this.current = ((index % this.photos.length) + this.photos.length) % this.photos.length;
    },
    show(trigger) {
      this.opener = trigger;
      this.$refs.viewer.showModal();
      this.viewerOpen = true;
      this.$nextTick(() => this.$refs.close.focus());
    },
    restore() {
      this.viewerOpen = false;
      if (this.opener?.isConnected) this.opener.focus();
      this.opener = null;
    }
  }));

  Alpine.data('markerList', () => ({
    selected: '',
    expanded: true,
    init() { this.selected = this.$root.dataset.initial || ''; },
    choose(place) { this.selected = place; }
  }));

  Alpine.data('directoryFeedback', () => ({
    state: 'results',
    messages: {
      results: '12 places near Fort Benton.',
      loading: 'Loading places near Fort Benton.',
      empty: 'No places match these filters.',
      error: 'The directory could not load.'
    }
  }));
}
