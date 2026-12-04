const DAY = 86400000;
const isoDay = value => new Date(value).toISOString().slice(0, 10);
const normalize = value => String(value || '').trim().toLocaleLowerCase();

function currentMontanaDay() {
  const pieces = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const part = type => pieces.find(item => item.type === type).value;
  return [part('year'), part('month'), part('day')].join('-');
}

function presetRange(preset, today) {
  const base = new Date(today + 'T00:00:00Z');
  const day = base.getUTCDay();
  if (preset === 'weekend') {
    const saturday = base.getTime() + (day === 0 ? -1 : 6 - day) * DAY;
    return [isoDay(saturday), isoDay(saturday + DAY)];
  }
  if (preset === 'week') {
    const monday = base.getTime() + (8 - (day || 7)) * DAY;
    return [isoDay(monday), isoDay(monday + 6 * DAY)];
  }
  if (preset === 'month') {
    return [isoDay(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 1)),
      isoDay(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 2, 0))];
  }
  return [];
}

function navigation() {
  return {
    mobileOpen: false,
    observer: null,
    init() {
      this.$el.setAttribute('data-enhanced', '');
      const menu = this.$el.querySelector('.nav-links');
      const search = menu.querySelector('.nav-utility.-search');
      const more = menu.querySelector('.nav-utility.-more');
      const orderMenus = () => {
        const compact = getComputedStyle(this.$refs.menu).display !== 'none';
        if (compact && menu.lastElementChild !== search) menu.append(search);
        if (!compact && menu.lastElementChild !== more) menu.append(more);
      };
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(orderMenus);
        this.observer.observe(this.$el);
      }
    },
    destroy() { this.observer?.disconnect(); },
    toggleMobile() {
      if (this.mobileOpen) this.close(false);
      this.mobileOpen = !this.mobileOpen;
    },
    opened(event) {
      const details = event.target;
      if (!details.matches('details.nav-item') || !details.open) return;
      for (const sibling of this.$el.querySelectorAll('details.nav-item[open]')) {
        if (sibling !== details) sibling.open = false;
      }
    },
    close(restore = true) {
      const panel = this.$el.querySelector('details.nav-item[open]');
      if (panel) {
        panel.open = false;
        if (restore) panel.querySelector('summary').focus();
        return;
      }
      if (restore && this.mobileOpen) {
        this.mobileOpen = false;
        this.$refs.menu.focus();
      }
    },
    dismiss() {
      this.mobileOpen = false;
      this.close(false);
    }
  };
}

function catalog() {
  return {
    entries: [], matches: [], visibleCount: 0, unit: 'result', limit: 6, pageSize: 6,
    keyword: '', category: '', region: '', city: '', from: '', until: '', preset: '',
    view: 'grid', panel: true, announcement: '', error: '', today: '',
    init() {
      this.unit = this.$el.dataset.unit || 'result';
      this.today = this.$el.dataset.today || currentMontanaDay();
      this.pageSize = Math.max(1, Number(this.$el.dataset.pageSize) || 6);
      this.entries = [...this.$el.querySelectorAll('.catalog-results > .module-grid > li')];
      this.$el.setAttribute('data-enhanced', '');
      this.panel = this.$el.getBoundingClientRect().width >= 720;
      this.apply(false);
    },
    setPreset(value) {
      this.preset = this.preset === value ? '' : value;
      this.from = this.until = '';
      this.apply(true);
    },
    setDates() { this.preset = ''; },
    apply(announce = true) {
      this.error = this.from && this.until && this.from > this.until ? 'Choose an end date on or after the start date.' : '';
      if (this.error) {
        this.$nextTick(() => this.$refs.until?.focus());
        return;
      }
      const [presetStart, presetEnd] = presetRange(this.preset, this.today);
      const from = presetStart || this.from, until = presetEnd || this.until;
      const keyword = normalize(this.keyword);
      this.matches = this.entries.filter(item => {
        const data = item.dataset;
        if (keyword && !normalize(data.search || item.textContent).includes(keyword)) return false;
        if (this.category && !(data.categories || data.category || '').split('|').includes(this.category)) return false;
        if (this.region && data.region !== this.region) return false;
        if (this.city && data.city !== this.city) return false;
        if (this.preset === 'featured' && data.featured !== 'true') return false;
        return !(from && (data.end || data.start) < from || until && data.start > until);
      });
      this.limit = this.pageSize;
      this.renderRows();
      if (announce) this.announcement = this.countText();
    },
    renderRows() {
      const shown = new Set(this.matches.slice(0, this.limit));
      this.entries.forEach(item => { item.hidden = !shown.has(item); });
      this.visibleCount = shown.size;
    },
    countText() {
      const n = this.matches.length;
      return n + ' ' + this.unit + (n === 1 ? '' : 's') +
        (this.visibleCount < n ? ', showing ' + this.visibleCount + '.' : '.');
    },
    clear() {
      this.keyword = this.category = this.region = this.city = this.from = this.until = this.preset = '';
      this.apply(true);
    },
    setView(view) {
      if (this.view === view) return;
      this.view = view;
      this.announcement = (view === 'map' ? 'Map view. ' : 'Grid view. ') + this.countText();
    },
    toggleFilters() {
      this.panel = !this.panel;
      if (!this.panel) this.$nextTick(() => this.$refs.filtersToggle?.focus());
    },
    loadMore() {
      const first = this.visibleCount;
      this.limit += this.pageSize;
      this.renderRows();
      const added = this.visibleCount - first;
      this.announcement = added + ' more ' + this.unit + (added === 1 ? '' : 's') + '. ' + this.countText();
      this.$nextTick(() => this.matches[first]?.querySelector('a[href],button')?.focus());
    }
  };
}

function newsletter() {
  return {
    status: '', busy: false, errors: {name:'', email:''},
    init() { this.$el.querySelector('form').noValidate = true; },
    validate(field) {
      const missing = !field.value.trim();
      this.errors[field.name] = field.name === 'name'
        ? (missing ? 'Enter your name.' : '')
        : (missing ? 'Enter your email address.' : field.validity.typeMismatch ? 'Enter an email address such as name@example.com.' : '');
      return !this.errors[field.name];
    },
    async submit(event) {
      const form = event.currentTarget;
      if (this.busy) return;
      const fields = [form.elements.namedItem('name'), form.elements.namedItem('email')];
      const invalid = fields.filter(field => !this.validate(field));
      if (invalid.length) {
        this.status = 'Check the highlighted fields.';
        this.$nextTick(() => invalid[0].focus());
        return;
      }
      if (form.hasAttribute('data-demo')) {
        this.status = 'Your form is valid. This example does not subscribe you.';
        return;
      }
      this.busy = true;
      this.status = 'Sending your signup.';
      try {
        const response = await fetch(form.action, {
          method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
          credentials: 'same-origin'
        });
        if (response.status === 422) {
          const { errors = {} } = await response.json();
          const invalid = fields.filter(field => {
            const message = errors[field.name];
            this.errors[field.name] = Array.isArray(message) ? message[0] || '' :
              typeof message === 'string' ? message : '';
            return this.errors[field.name];
          });
          if (invalid.length) {
            this.status = 'Check the highlighted fields.';
            this.$nextTick(() => invalid[0].focus());
            return;
          }
        }
        if (!response.ok) throw new Error('Signup did not complete.');
        this.status = 'You are signed up for the Montana newsletter.';
        form.reset();
      } catch {
        this.status = 'We could not complete your signup. Your information is still in the form. Please try again.';
      } finally { this.busy = false; }
    }
  };
}

export function registerPilot(Alpine) {
  Alpine.data('navigation', navigation);
  Alpine.data('catalog', catalog);
  Alpine.data('newsletter', newsletter);
}
