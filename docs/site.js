/* Documentation-only behaviors. Load this before the distribution's Alpine bundle. */
document.addEventListener('alpine:init', () => {
    const entries = window.BackroadsDocsIndex || [];
    async function copyText(node) {
        try {
            await navigator.clipboard.writeText(node.textContent);
            return true;
        } catch {
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(node);
            selection.removeAllRanges();
            selection.addRange(range);
            try { return document.execCommand('copy'); } catch { return false; }
        }
    }
    window.Alpine.data('docsShell', () => ({
        query: '',
        root: './',
        opener: null,
        shortcut: null,
        init() {
            this.root = this.$root.dataset.docsRoot;
            document.documentElement.classList.add('doc-enhanced');
            this.shortcut = event => {
                if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                    event.preventDefault();
                    if (this.$refs.searchDialog.open) this.dismiss();
                    else this.showSearch();
                }
            };
            document.addEventListener('keydown', this.shortcut);
        },
        destroy() { document.removeEventListener('keydown', this.shortcut); },
        get matchingEntries() {
            const key = value => value.toLowerCase().trim().replace(/^\./, '');
            const normalize = value => key(value).replace(/[-_:]+/g, ' ').trim();
            const query = key(this.query);
            const words = normalize(query).split(/\s+/).filter(Boolean);
            if (!words.length) {
                return entries.filter(e => ['Installation','Component index','CSS utilities','Colors','Orca grid','Page examples','Accessibility'].includes(e.title));
            }
            return entries.flatMap(entry => {
                const names = [entry.title, ...(entry.aliases || [])];
                if (names.some(name => key(name) === query)) return [{ entry, rank: 0 }];
                if (names.some(name => words.every(word => normalize(name).includes(word)))) return [{ entry, rank: 1 }];
                const text = normalize([entry.title,entry.section,entry.keywords].join(' '));
                return words.every(word => text.includes(word)) ? [{ entry, rank: 2 }] : [];
            }).sort((a,b) => a.rank - b.rank).map(result => result.entry);
        },
        get matches() { return this.matchingEntries.slice(0,35); },
        get resultStatus() {
            if (!this.query.trim()) return 'Suggested pages';
            const count = this.matchingEntries.length;
            if (!count) return 'No results. Try a component name or utility class.';
            return count > 35 ? 'Showing 35 of ' + count + ' results. Add a word to narrow your search.' : count + (count === 1 ? ' result' : ' results');
        },
        showSearch() {
            this.opener = document.activeElement;
            this.query = '';
            this.$refs.searchDialog.showModal();
            this.$nextTick(() => this.$refs.queryInput.focus());
        },
        moveResult(direction) {
            this.$nextTick(() => {
                if (!this.$refs.searchDialog.open) return;
                const links = [...this.$refs.results.querySelectorAll('a')];
                const index = links.indexOf(document.activeElement);
                const next = index < 0 && direction < 0 ? links.length - 1 : index + direction;
                if (next < 0 && index === 0) this.$refs.queryInput.focus();
                else links[next]?.focus();
            });
        },
        dismiss() { this.$refs.searchDialog.close(); },
        restoreFocus() { if (this.opener?.isConnected) this.opener.focus(); }
    }));
    window.Alpine.data('copyCode', () => ({
        message:'Copy', announcement:'', timer:null,
        async copy() {
            const success = await copyText(this.$refs.code);
            this.message = success ? 'Copied' : 'Selected';
            this.announcement = success ? 'Code copied.' : 'Code selected. Use your keyboard copy command.';
            clearTimeout(this.timer);
            this.timer = setTimeout(() => { this.message = 'Copy'; this.announcement=''; },2400);
        },
        destroy() { clearTimeout(this.timer); }
    }));
    window.Alpine.data('copyValues', () => ({
        copied: null, announcement: '', timer: null,
        async copy(button) {
            const value = button.querySelector('[data-copy-value]');
            const label = button.dataset.copyLabel || value.textContent;
            this.announcement = '';
            const success = await copyText(value);
            this.copied = success ? button : null;
            this.announcement = success ? `${label} copied.` : `${label} selected. Use your keyboard copy command.`;
            clearTimeout(this.timer);
            this.timer = setTimeout(() => { this.copied = null; this.announcement = ''; }, 2400);
        },
        destroy() { clearTimeout(this.timer); }
    }));
    window.Alpine.data('docsExample', () => ({
        narrow:false, resizeListener:null, resetting:false, announcement:'',
        init() {
            this.resizeListener = event => {
                const frame = this.$refs.frame;
                if (event.source !== frame?.contentWindow || event.origin !== window.location.origin || event.data?.type !== 'backroads-preview') return;
                const height = Number(event.data.height);
                if (Number.isFinite(height) && height>0 && height<60000) frame.style.height = Math.ceil(height) + 'px';
            };
            window.addEventListener('message',this.resizeListener);
        },
        reset() {
            this.announcement = '';
            this.resetting = true;
            this.$refs.frame.contentWindow.location.reload();
        },
        previewLoaded() {
            if (this.resetting) this.announcement = 'Preview reset.';
            this.resetting = false;
        },
        destroy() { window.removeEventListener('message',this.resizeListener); }
    }));
});
